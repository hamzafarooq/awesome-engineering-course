"""Chapter 2: build a support agent harness, step by step.

Fill in each TODO as you work through the chapter. After each step, run its
tests from the chapter folder (no API key needed):

    pytest -k step1      # after lesson 2.3
    pytest -k step2      # after lesson 2.4
    pytest -k step3      # after lesson 2.5
    pytest -k step4      # after lesson 2.6

Then run your agent for real (needs an API key):

    python starter/agent.py --ticket T-01

Stuck? The finished version is in solution/agent.py.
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


# ---------------------------------------------------------------- Step 1: a tool (lesson 2.3)

# TODO 1a: describe the lookup_order tool so the model knows when and how to use it.
# The model only ever sees this dict. Say what the tool does, what an order id looks like,
# and what comes back. The input needs one required string, "order_id".
LOOKUP_ORDER = {
    "name": "lookup_order",
    "description": "TODO",
    "input_schema": {
        "type": "object",
        "properties": {},
        "required": [],
        "additionalProperties": False,
    },
}

# Two more tools come ready-made from shared/tools.py.
TOOLS = [LOOKUP_ORDER, tools.DEFINITIONS["check_stock"], tools.DEFINITIONS["search_help"]]


def lookup_order(order_id: str) -> dict:
    # TODO 1b: find the order with store.get_order(order_id).
    # If there's no such order, raise ValueError with a message that tells the model
    # what a valid order id looks like. Otherwise return the order.
    raise NotImplementedError("Step 1: write lookup_order")


FUNCTIONS = {
    "lookup_order": lookup_order,
    "check_stock": tools.FUNCTIONS["check_stock"],
    "search_help": tools.FUNCTIONS["search_help"],
}


def run_tool(name: str, tool_input: dict) -> tuple[str, bool]:
    """Run one tool. Returns (result as text, is_error)."""
    # TODO 1c: look up the function in FUNCTIONS and call it with **tool_input.
    # Return (json.dumps(result, default=str), False) on success.
    # Never let an exception escape: return (f"Error: {exc}", True) instead, so the model
    # can read what went wrong and try again. Handle an unknown tool name the same way.
    raise NotImplementedError("Step 1: write run_tool")


# ---------------------------------------------------------------- Step 2: context (lesson 2.4)

def format_ticket(ticket: dict) -> str:
    # TODO 2: build the user message for this ticket. The model has no clock and doesn't
    # know who it's talking to, so include today's date (store.TODAY), the customer id
    # (or "unknown (not signed in)" when it's None), the channel, and then the ticket text.
    raise NotImplementedError("Step 2: write format_ticket")


# ---------------------------------------------------------------- Steps 3 and 4: the loop (lessons 2.5 and 2.6)

def run(ticket: dict, model: str | None = None) -> RunResult:
    # TODO 3: the agent loop. Delete the raise below and write it:
    #   messages = [{"role": "user", "content": format_ticket(ticket)}]
    #   for step in 1..MAX_STEPS:
    #       response = llm.create(model=model, system=SYSTEM_PROMPT, tools=TOOLS, messages=messages)
    #       append {"role": "assistant", "content": response.content}   (the whole content, not just text)
    #       if response.stop_reason == "refusal": stop with a polite refusal
    #       requested = the content blocks with type == "tool_use"
    #       if none: the answer is llm.text_of(response); stop
    #       otherwise run every requested tool with run_tool(...) and send ALL the results back
    #       in ONE user message of {"type": "tool_result", "tool_use_id", "content", "is_error"} blocks
    #   if the loop runs out of steps: hand over honestly to a person
    #
    # TODO 4: record every step. Create tracer = Tracer("support-agent", {...}) at the top,
    # wrap each model call in `with tracer.span("model call", kind="model") as span:` and record
    # model, input_tokens, output_tokens and cost_usd (llm.cost_usd(response.usage, response.model)),
    # wrap each tool call in `with tracer.span(call.name, kind="tool", input=call.input)`,
    # and call tracer.finish(...) before returning.
    #
    # Return RunResult(text=..., tool_calls=[{"name", "input", "output", "is_error"}, ...],
    #                  actions=store.actions(), trace_id=..., cost_usd=..., steps=..., stopped_because=...)
    raise NotImplementedError("Step 3: write the agent loop")


def main() -> None:
    parser = argparse.ArgumentParser(description="Run your support agent on one ticket.")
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
