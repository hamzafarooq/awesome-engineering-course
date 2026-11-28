"""Chapter 2, finished version: a support agent harness, built from scratch.

This is the solution to starter/agent.py. If you're working through the
chapter, build your own in starter/ first and come here only when you're stuck.

    python solution/agent.py --ticket T-01
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from shared import llm, store, tools
from shared.evals import INBOX, RunResult
from shared.trace import Tracer

CHAPTER = Path(__file__).resolve().parents[1]
SYSTEM_PROMPT = (CHAPTER / "system_prompt.md").read_text()
MAX_STEPS = 8


# ---------------------------------------------------------------- Step 1: a tool

LOOKUP_ORDER = {
    "name": "lookup_order",
    "description": (
        "Look up one order by its order id (looks like ORD-12345). Returns status, items, "
        "carrier, tracking number, delivery date or estimate, total and amount already refunded."
    ),
    "input_schema": {
        "type": "object",
        "properties": {"order_id": {"type": "string", "description": "Order id, e.g. ORD-10421"}},
        "required": ["order_id"],
        "additionalProperties": False,
    },
}

# Two more tools come ready-made from shared/tools.py.
TOOLS = [LOOKUP_ORDER, tools.DEFINITIONS["check_stock"], tools.DEFINITIONS["search_help"]]


def lookup_order(order_id: str) -> dict:
    order = store.get_order(order_id)
    if order is None:
        raise ValueError(f"No order found with id '{order_id}'. Order ids look like ORD-12345.")
    return {**order, "items": [{"product": store.product_name(i["sku"]), **i} for i in order["items"]]}


FUNCTIONS = {
    "lookup_order": lookup_order,
    "check_stock": tools.FUNCTIONS["check_stock"],
    "search_help": tools.FUNCTIONS["search_help"],
}


def run_tool(name: str, tool_input: dict) -> tuple[str, bool]:
    """Run one tool. Returns (result as text, is_error). Errors go back to the model."""
    if name not in FUNCTIONS:
        return f"Error: there is no tool called '{name}'.", True
    try:
        return json.dumps(FUNCTIONS[name](**tool_input), default=str), False
    except Exception as exc:
        return f"Error: {exc}", True


# ---------------------------------------------------------------- Step 2: context

def format_ticket(ticket: dict) -> str:
    """What the model needs to know about this conversation, on every call."""
    who = ticket.get("customer_id") or "unknown (not signed in)"
    return f"Today's date: {store.TODAY}\nCustomer id: {who}\nChannel: {ticket.get('channel', 'chat')}\n\n{ticket['text']}"


# ---------------------------------------------------------------- Steps 3 and 4: the loop, traced

def run(ticket: dict, model: str | None = None) -> RunResult:
    tracer = Tracer("support-agent", {"ticket": ticket.get("id"), "customer_id": ticket.get("customer_id")})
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


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the support agent on one ticket.")
    parser.add_argument("text", nargs="?", help="What the customer says")
    parser.add_argument("--customer", help="Customer id, e.g. C-1001")
    parser.add_argument("--ticket", help="A ticket id from shared/store/inbox.json, e.g. T-01")
    args = parser.parse_args()
    ticket = INBOX[args.ticket] if args.ticket else {"customer_id": args.customer, "text": args.text}
    result = run(ticket)
    print(f"\n{result.text}\n")
    print(f"steps: {result.steps}  tools: {[t['name'] for t in result.tool_calls]}  "
          f"cost: ${result.cost_usd:.4f}  trace: traces/{result.trace_id}.jsonl")


if __name__ == "__main__":
    main()
