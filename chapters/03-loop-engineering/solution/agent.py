"""Chapter 3, finished version: a support agent that can refund money safely.

This is the solution to starter/agent.py. If you're working through the
chapter, build your own in starter/ first and come here only when you're stuck.

    python solution/agent.py --ticket T-02
    python solution/agent.py --ticket T-02 --fault timeout_after_commit
"""

from __future__ import annotations

import argparse
import json
import re
import time
from dataclasses import dataclass, field
from pathlib import Path

from shared import llm, store, tools
from shared.evals import INBOX, RunResult
from shared.trace import Tracer

CHAPTER = Path(__file__).resolve().parents[1]
SYSTEM_PROMPT = (CHAPTER / "system_prompt.md").read_text()
MAX_STEPS = 8
MAX_COST_USD = 0.50  # per ticket
MAX_REWRITES = 1  # how many times the evidence check sends a reply back

HANDOFF_TEXT = ("I wasn't able to finish this one myself, so I've passed it to our support team. "
                "A person will follow up with you within one business day.")


# ---------------------------------------------------------------- Step 1: a write tool with receipts

ISSUE_REFUND = {
    "name": "issue_refund",
    "description": (
        "Refund money to the customer for one order. This moves real money and can't be undone. "
        "You can refund up to $100 per order; for more, call escalate_to_human instead. "
        "Look up the order and check the store's policy first. On success it returns a receipt "
        "with a refund_id. If it returns an error, no money moved unless the error says it might have."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "order_id": {"type": "string", "description": "Order id, e.g. ORD-10422"},
            "amount": {"type": "number", "description": "Amount in US dollars, at most 100"},
            "reason": {"type": "string", "description": "Why, in a few words, e.g. 'arrived damaged'"},
        },
        "required": ["order_id", "amount", "reason"],
        "additionalProperties": False,
    },
}

READ_TOOLS = ["lookup_order", "check_stock", "search_help"]
WRITE_TOOLS = ["issue_refund", "escalate_to_human"]
TOOLS = tools.definitions(READ_TOOLS) + [ISSUE_REFUND, tools.DEFINITIONS["escalate_to_human"]]


def issue_refund(order_id: str, amount: float, reason: str, idempotency_key: str | None = None) -> dict:
    """Pay the refund through the store's payment service and return its receipt."""
    receipt = store.issue_refund(order_id, amount, reason, idempotency_key=idempotency_key)
    return {"status": "refunded", **receipt}


FUNCTIONS = {name: tools.FUNCTIONS[name] for name in READ_TOOLS}
FUNCTIONS["issue_refund"] = issue_refund
FUNCTIONS["escalate_to_human"] = tools.FUNCTIONS["escalate_to_human"]


def receipts_from(tool_calls: list[dict]) -> list[dict]:
    """The receipts of every write that succeeded in this ticket: proof of what really happened."""
    return [json.loads(c["output"]) for c in tool_calls if c["name"] in WRITE_TOOLS and not c["is_error"]]


# ---------------------------------------------------------------- Step 2: budgets

@dataclass
class Budget:
    """What one ticket may spend. The loop asks it before every model call and every tool call."""
    max_steps: int = field(default_factory=lambda: MAX_STEPS)
    max_cost_usd: float = field(default_factory=lambda: MAX_COST_USD)
    steps: int = 0
    cost_usd: float = 0.0
    refund_attempts: set = field(default_factory=set)  # order ids

    def out_of_budget(self) -> str | None:
        """Why the loop must stop now, or None if it may continue."""
        if self.steps >= self.max_steps:
            return "max_steps"
        if self.cost_usd >= self.max_cost_usd:
            return "max_cost"
        return None

    def blocks(self, name: str, tool_input: dict) -> str | None:
        """Why the harness won't run this tool call, or None if it may."""
        if name == "issue_refund":
            order_id = str(tool_input.get("order_id", "")).strip().upper()
            if order_id in self.refund_attempts:
                return (f"Blocked by the harness: a refund for {order_id} was already attempted in this ticket. "
                        "Don't try again. If it failed, hand the ticket to a person.")
        return None

    def record(self, name: str, tool_input: dict) -> None:
        """Note a tool call that ran, so later calls can be checked against it."""
        if name == "issue_refund":
            self.refund_attempts.add(str(tool_input.get("order_id", "")).strip().upper())


def hand_off(ticket: dict, reason: str) -> str:
    """Stop and give the ticket to a person, for real, then say so."""
    store.escalate(f"Agent stopped ({reason}). Customer wrote: {ticket['text'][:300]}")
    return HANDOFF_TEXT


# ---------------------------------------------------------------- Step 3: the evidence check

CLAIMS = {
    "refund_done": re.compile(
        r"\b(i've|i have|we've|we have)\s+(just\s+)?(issued|processed|refunded|sent)\b"
        r"|\brefund\s+(has been|was|is)\s+(issued|processed|sent|approved|on its way)", re.I),
    "refund_failed": re.compile(
        r"\b(wasn't|was not|couldn't|could not|unable to|not able to)\b[^.]*\brefund"
        r"|\brefund\b[^.]*\b(failed|didn't go through|did not go through)", re.I),
    "follow_up": re.compile(
        r"\b(will|'ll)\s+(follow up|get back to you|reach out|contact you|be in touch|review)"
        r"|\b(passed|handed|escalated)\b[^.]*\b(team|person|someone)\b", re.I),
}
REFUND_AMOUNT = re.compile(r"refund(?:ed)?(?: of)? \$(\d+(?:\.\d{2})?)", re.I)


def claims_in(reply: str) -> set[str]:
    return {kind for kind, pattern in CLAIMS.items() if pattern.search(reply)}


def unbacked_claims(reply: str, receipts: list[dict]) -> list[str]:
    """Everything the reply says happened that the receipts don't back up. Empty means it's safe to send."""
    claims = claims_in(reply)
    refunds = [r for r in receipts if r.get("type") == "refund"]
    handed_off = any(r.get("type") == "escalation" for r in receipts)
    problems = []
    if "refund_done" in claims and not refunds:
        problems.append("The reply says a refund was made, but no refund succeeded in this ticket.")
    if "refund_failed" in claims and refunds:
        ids = ", ".join(r["refund_id"] for r in refunds)
        problems.append(f"The reply says the refund didn't go through, but refund {ids} succeeded.")
    if "follow_up" in claims and not handed_off:
        problems.append("The reply promises a person will follow up, but nobody was told. "
                        "Call escalate_to_human first, or don't promise it.")
    paid = {round(r["amount"], 2) for r in refunds}
    for stated in REFUND_AMOUNT.findall(reply):
        if refunds and round(float(stated), 2) not in paid:
            problems.append(f"The reply states a refund of ${stated}, but the receipts show "
                            f"{', '.join(f'${a:.2f}' for a in sorted(paid))}.")
    return problems


def rewrite_request(problems: list[str]) -> str:
    """The note the harness sends back to the model when a reply fails the check."""
    bullets = "\n".join(f"- {p}" for p in problems)
    return ("[Harness check] Your reply was not sent to the customer, because it says things the "
            f"tool results don't back up:\n{bullets}\nWrite the reply again so it only states what the tools did. "
            "Your next message goes straight to the customer: write only that message, and don't mention "
            "this check, an earlier draft or that you are rewriting.")


# ---------------------------------------------------------------- Step 4: safe retries

RETRY_DELAYS = (0.5, 2.0)  # seconds to wait before the 2nd and 3rd attempts
TRANSIENT = (TimeoutError, store.PaymentError)  # failures worth trying again


def refund_key(ticket_id: str, tool_input: dict) -> str:
    """The same refund in the same ticket always gets the same key, so the payment service pays it once."""
    order_id = str(tool_input["order_id"]).strip().upper()
    return f"{ticket_id}:{order_id}:{float(tool_input['amount']):.2f}"


def with_retries(call, safe_to_retry: bool):
    """Run call(); if it fails with a passing problem and a retry can't do harm, wait and try again."""
    for delay in (*RETRY_DELAYS, None):
        try:
            return call()
        except TRANSIENT:
            if not safe_to_retry or delay is None:
                raise
            time.sleep(delay)


def run_tool(name: str, tool_input: dict, ticket_id: str = "adhoc") -> tuple[str, bool]:
    """Run one tool. Returns (result as text, is_error). Errors go back to the model."""
    if name not in FUNCTIONS:
        return f"Error: there is no tool called '{name}'.", True
    kwargs = dict(tool_input)
    safe = name in READ_TOOLS  # reading twice never hurts
    if name == "issue_refund":
        key = refund_key(ticket_id, tool_input)
        if key:
            kwargs["idempotency_key"] = key
            safe = True  # the key makes a repeat harmless
    try:
        return json.dumps(with_retries(lambda: FUNCTIONS[name](**kwargs), safe), default=str), False
    except TimeoutError as exc:
        return (f"Error: {exc} The refund may or may not have gone through. Don't tell the customer "
                "either way: hand the ticket to a person."), True
    except Exception as exc:
        return f"Error: {exc}", True


# ---------------------------------------------------------------- context (from Chapter 2)

def format_ticket(ticket: dict) -> str:
    who = ticket.get("customer_id") or "unknown (not signed in)"
    return f"Today's date: {store.TODAY}\nCustomer id: {who}\nChannel: {ticket.get('channel', 'chat')}\n\n{ticket['text']}"


# ---------------------------------------------------------------- the loop

def run(ticket: dict, model: str | None = None) -> RunResult:
    tracer = Tracer("support-agent", {"ticket": ticket.get("id"), "customer_id": ticket.get("customer_id")})
    ticket_id = ticket.get("id") or tracer.trace_id
    messages = [{"role": "user", "content": format_ticket(ticket)}]
    tool_calls: list[dict] = []
    budget = Budget()
    rewrites = 0
    text, stopped = "", "done"

    while True:
        # Step 2: check the budget before every model call.
        reason = budget.out_of_budget()
        if reason:
            text, stopped = hand_off(ticket, reason), reason
            break

        with tracer.span("model call", kind="model") as span:
            response = llm.create(model=model, system=SYSTEM_PROMPT, tools=TOOLS, messages=messages)
            cost = llm.cost_usd(response.usage, response.model)
            span.update(model=response.model, stop_reason=response.stop_reason,
                        input_tokens=response.usage.input_tokens, output_tokens=response.usage.output_tokens,
                        cost_usd=cost)
        budget.steps += 1
        budget.cost_usd += cost
        messages.append({"role": "assistant", "content": response.content})

        if response.stop_reason == "refusal":
            text, stopped = "Sorry, I can't help with that request.", "refusal"
            break

        requested = [b for b in response.content if b.type == "tool_use"]
        if not requested:
            draft = llm.text_of(response)
            # Step 3: check the reply against the receipts before the customer sees it.
            with tracer.span("evidence check", kind="check") as span:
                problems = unbacked_claims(draft, receipts_from(tool_calls))
                span.update(problems=problems, rewrites=rewrites)
            if not problems:
                text = draft
                break
            if rewrites >= MAX_REWRITES:
                text, stopped = hand_off(ticket, "evidence_check"), "evidence_check"
                break
            rewrites += 1
            messages.append({"role": "user", "content": rewrite_request(problems)})
            continue

        results = []
        for call in requested:
            with tracer.span(call.name, kind="tool", input=call.input) as span:
                blocked = budget.blocks(call.name, call.input)  # Step 2
                if blocked:
                    output, is_error = blocked, True
                else:
                    output, is_error = run_tool(call.name, call.input, ticket_id)  # Step 4 inside
                    budget.record(call.name, call.input)
                span.update(output=output[:2000], is_error=is_error, blocked=bool(blocked))
            tool_calls.append({"name": call.name, "input": call.input, "output": output, "is_error": is_error})
            results.append({"type": "tool_result", "tool_use_id": call.id, "content": output, "is_error": is_error})
        messages.append({"role": "user", "content": results})

    tracer.finish(stopped_because=stopped, steps=budget.steps)
    return RunResult(text=text, tool_calls=tool_calls, actions=store.actions(), trace_id=tracer.trace_id,
                     cost_usd=tracer.total("cost_usd"), steps=budget.steps, stopped_because=stopped)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the support agent on one ticket.")
    parser.add_argument("text", nargs="?", help="What the customer says")
    parser.add_argument("--customer", help="Customer id, e.g. C-1002")
    parser.add_argument("--ticket", help="A ticket id from shared/store/inbox.json, e.g. T-02")
    parser.add_argument("--fault", choices=["timeout_after_commit", "unavailable"],
                        help="Make the payment service fail on the next refund")
    args = parser.parse_args()
    ticket = INBOX[args.ticket] if args.ticket else {"customer_id": args.customer, "text": args.text}
    if args.fault:
        store.inject_fault(args.fault)
    result = run(ticket)
    print(f"\n{result.text}\n")
    print(f"steps: {result.steps}  tools: {[t['name'] for t in result.tool_calls]}  "
          f"stopped: {result.stopped_because}  cost: ${result.cost_usd:.4f}  trace: traces/{result.trace_id}.jsonl")
    for a in result.actions:
        print(f"store: {a}")


if __name__ == "__main__":
    main()
