"""Chapter 3 starter: your Chapter 2 agent, ready for its first tool that moves money.

The loop at the bottom is already wired up. You fill in the pieces it calls,
one build step at a time, and run that step's tests as you go:

    pytest -k step1     (3.3 a write tool with receipts)
    pytest -k step2     (3.4 budgets)
    pytest -k step3     (3.5 the evidence check)
    pytest -k step4     (3.6 safe retries)

Stuck? The finished version is in ../solution/agent.py.

    python starter/agent.py --ticket T-02
    python starter/agent.py --ticket T-02 --fault timeout_after_commit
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
    "description": "TODO",
    "input_schema": {
        "type": "object",
        "properties": {},
        "required": [],
        "additionalProperties": False,
    },
}

# TODO (step 1a): describe the tool for a reader who knows nothing about your store.
#   Say what it does, that it moves real money and can't be undone, the $100 limit,
#   and what comes back on success (a receipt with a refund_id).
#   Then declare three required inputs: order_id (string), amount (number), reason (string).

READ_TOOLS = ["lookup_order", "check_stock", "search_help"]
WRITE_TOOLS = ["issue_refund", "escalate_to_human"]
TOOLS = tools.definitions(READ_TOOLS) + [ISSUE_REFUND, tools.DEFINITIONS["escalate_to_human"]]


def issue_refund(order_id: str, amount: float, reason: str, idempotency_key: str | None = None) -> dict:
    """Pay the refund through the store's payment service and return its receipt."""
    # TODO (step 1b): call store.issue_refund(...), passing idempotency_key through,
    #   and return {"status": "refunded", **receipt}. Let its errors propagate:
    #   run_tool turns them into messages for the model.
    return {}


FUNCTIONS = {name: tools.FUNCTIONS[name] for name in READ_TOOLS}
FUNCTIONS["issue_refund"] = issue_refund
FUNCTIONS["escalate_to_human"] = tools.FUNCTIONS["escalate_to_human"]


def receipts_from(tool_calls: list[dict]) -> list[dict]:
    """The receipts of every write that succeeded in this ticket: proof of what really happened."""
    # TODO (step 1c): return json.loads(output) for every call to a WRITE_TOOLS tool that wasn't an error.
    return []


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
        # TODO (step 2a): also stop with "max_cost" once cost_usd reaches max_cost_usd.
        return None

    def blocks(self, name: str, tool_input: dict) -> str | None:
        """Why the harness won't run this tool call, or None if it may."""
        # TODO (step 2b): block a second issue_refund for an order already in refund_attempts.
        #   Compare order ids in one form (strip spaces, upper case). Return a message that
        #   starts with "Blocked by the harness" and tells the model what to do instead.
        return None

    def record(self, name: str, tool_input: dict) -> None:
        """Note a tool call that ran, so later calls can be checked against it."""
        # TODO (step 2c): for issue_refund, add the order id (same form as in blocks) to refund_attempts.
        pass


def hand_off(ticket: dict, reason: str) -> str:
    """Stop and give the ticket to a person, for real, then say so."""
    # TODO (step 2d): the text below promises a follow-up. Make it true first:
    #   call store.escalate(...) with a short summary (the reason, and what the customer wrote).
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
    # TODO (step 3): use claims_in(reply) and the receipts to list every problem:
    #   - "refund_done" in the claims, but no receipt of type "refund"
    #   - "refund_failed" in the claims, but there IS a refund receipt
    #   - "follow_up" in the claims, but no receipt of type "escalation"
    #   - a refund amount stated in the reply (REFUND_AMOUNT.findall) that no refund receipt shows
    #   Write each problem as a sentence the model can act on.
    return []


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


def refund_key(ticket_id: str, tool_input: dict) -> str | None:
    """The same refund in the same ticket always gets the same key, so the payment service pays it once."""
    # TODO (step 4a): build a key from the ticket id, the order id (stripped, upper case)
    #   and the amount (two decimals), e.g. "T-02:ORD-10422:89.00".
    return None


def with_retries(call, safe_to_retry: bool):
    """Run call(); if it fails with a passing problem and a retry can't do harm, wait and try again."""
    # TODO (step 4b): try call(). If it raises one of TRANSIENT and safe_to_retry is True,
    #   sleep for the next delay in RETRY_DELAYS and try again. Re-raise when it isn't
    #   safe to retry, or when the delays run out. Don't catch any other error.
    return call()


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
