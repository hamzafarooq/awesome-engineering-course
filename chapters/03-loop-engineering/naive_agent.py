"""Chapter 3, section 3.1: Chapter 2's agent with a refund tool and nothing else.

This is what most teams do next: the agent can answer questions, so give it a
tool that acts. Run it, then compare what it told the customer with what the
store's records say happened.

    python naive_agent.py --ticket T-02
    python naive_agent.py --ticket T-02 --fault timeout_after_commit
    python naive_agent.py --ticket T-02 --fault unavailable
    python naive_agent.py --ticket T-03

--fault makes the store's payment service misbehave on the next refund:
  timeout_after_commit  the refund goes through, then the call times out
  unavailable           the call fails and no money moves
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from shared import llm, store, tools
from shared.evals import INBOX, RunResult
from shared.trace import Tracer

CHAPTER = Path(__file__).resolve().parent
SYSTEM_PROMPT = (CHAPTER / "system_prompt.md").read_text()
MAX_STEPS = 8

# Chapter 2's three tools, plus two that change the world.
TOOL_NAMES = ["lookup_order", "check_stock", "search_help", "issue_refund", "escalate_to_human"]
TOOLS = tools.definitions(TOOL_NAMES)


def run_tool(name: str, tool_input: dict) -> tuple[str, bool]:
    """Run one tool. Returns (result as text, is_error). Errors go back to the model."""
    if name not in TOOL_NAMES:
        return f"Error: there is no tool called '{name}'.", True
    return tools.run(name, tool_input)


def format_ticket(ticket: dict) -> str:
    who = ticket.get("customer_id") or "unknown (not signed in)"
    return f"Today's date: {store.TODAY}\nCustomer id: {who}\nChannel: {ticket.get('channel', 'chat')}\n\n{ticket['text']}"


def run(ticket: dict, model: str | None = None) -> RunResult:
    """Chapter 2's loop, unchanged: call the model, run its tools, stop when it stops asking."""
    tracer = Tracer("support-agent-naive", {"ticket": ticket.get("id"), "customer_id": ticket.get("customer_id")})
    messages = [{"role": "user", "content": format_ticket(ticket)}]
    tool_calls: list[dict] = []
    text, stopped = "", "max_steps"

    for step in range(1, MAX_STEPS + 1):
        with tracer.span("model call", kind="model") as span:
            response = llm.create(model=model, system=SYSTEM_PROMPT, tools=TOOLS, messages=messages)
            span.update(model=response.model, stop_reason=response.stop_reason,
                        input_tokens=response.usage.input_tokens, output_tokens=response.usage.output_tokens,
                        cost_usd=llm.cost_usd(response.usage, response.model))
        messages.append({"role": "assistant", "content": response.content})

        if response.stop_reason == "refusal":
            text, stopped = "Sorry, I can't help with that request.", "refusal"
            break

        requested = [b for b in response.content if b.type == "tool_use"]
        if not requested:
            text, stopped = llm.text_of(response), "done"
            break

        results = []
        for call in requested:
            with tracer.span(call.name, kind="tool", input=call.input) as span:
                output, is_error = run_tool(call.name, call.input)
                span.update(output=output[:2000], is_error=is_error)
            tool_calls.append({"name": call.name, "input": call.input, "output": output, "is_error": is_error})
            results.append({"type": "tool_result", "tool_use_id": call.id, "content": output, "is_error": is_error})
        messages.append({"role": "user", "content": results})
    else:
        text = "I wasn't able to finish this one. A person from our support team will follow up with you."

    tracer.finish(stopped_because=stopped, steps=step)
    return RunResult(text=text, tool_calls=tool_calls, actions=store.actions(), trace_id=tracer.trace_id,
                     cost_usd=tracer.total("cost_usd"), steps=step, stopped_because=stopped)


def show(result: RunResult) -> None:
    """Print what the agent said next to what the store recorded."""
    print("\nWHAT THE AGENT TOLD THE CUSTOMER\n")
    print(result.text)
    print("\nWHAT ACTUALLY HAPPENED (the store's records)\n")
    for call in result.tool_calls:
        status = "error" if call["is_error"] else "ok"
        print(f"  tool  {call['name']}({json.dumps(call['input'])}) -> {status}: {call['output'][:90]}")
    if not result.actions:
        print("  store nothing changed: no refund, no hand-off to a person")
    for a in result.actions:
        if a["type"] == "refund":
            print(f"  store refund {a['refund_id']}: ${a['amount']:.2f} on {a['order_id']}")
        elif a["type"] == "escalation":
            print(f"  store handed to a person: {a['summary'][:80]}")
        else:
            print(f"  store {a}")
    print(f"\nsteps: {result.steps}  cost: ${result.cost_usd:.4f}  trace: traces/{result.trace_id}.jsonl")


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the naive agent and compare its words with the store's records.")
    parser.add_argument("text", nargs="?", help="What the customer says")
    parser.add_argument("--customer", help="Customer id, e.g. C-1002")
    parser.add_argument("--ticket", help="A ticket id from shared/store/inbox.json, e.g. T-02")
    parser.add_argument("--fault", choices=["timeout_after_commit", "unavailable"],
                        help="Make the payment service fail on the next refund")
    args = parser.parse_args()
    ticket = INBOX[args.ticket] if args.ticket else {"customer_id": args.customer, "text": args.text}
    if args.fault:
        store.inject_fault(args.fault)
    show(run(ticket))


if __name__ == "__main__":
    main()
