"""One group of tests per build step. They test your harness with a scripted fake
model, so they run in under a second with no API key.

    pytest -k step1     pytest -k step2     pytest -k step3     pytest -k step4
"""

import json

import pytest

from conftest import reply, text, tool, usage
from shared import llm


# ---------------- Step 1: a tool

def test_step1_tool_definition_is_useful(agent):
    d = agent.LOOKUP_ORDER
    assert d["name"] == "lookup_order"
    assert d["description"] != "TODO" and len(d["description"]) > 40, "Describe what the tool does and returns"
    assert "ORD-" in d["description"], "Tell the model what an order id looks like"
    assert d["input_schema"]["required"] == ["order_id"]
    assert d["input_schema"]["properties"]["order_id"]["type"] == "string"


def test_step1_lookup_finds_an_order(agent):
    order = agent.lookup_order("ORD-10421")
    assert order["status"] == "in_transit" and order["eta"] == "2026-11-08"


def test_step1_bad_order_id_becomes_an_error_for_the_model(agent):
    output, is_error = agent.run_tool("lookup_order", {"order_id": "standing desk"})
    assert is_error is True and output.startswith("Error")
    assert "ORD-" in output, "The error should say what a valid order id looks like"


def test_step1_good_call_returns_json(agent):
    output, is_error = agent.run_tool("lookup_order", {"order_id": "ORD-10421"})
    assert is_error is False and json.loads(output)["id"] == "ORD-10421"


def test_step1_unknown_tool_is_an_error_not_a_crash(agent):
    output, is_error = agent.run_tool("delete_everything", {})
    assert is_error is True


# ---------------- Step 2: context

def test_step2_context_has_date_and_customer(agent):
    msg = agent.format_ticket({"customer_id": "C-1001", "channel": "chat", "text": "Where is ORD-10421?"})
    assert "2026-11-07" in msg and "C-1001" in msg and "Where is ORD-10421?" in msg


def test_step2_context_handles_a_guest(agent):
    msg = agent.format_ticket({"customer_id": None, "text": "Is the standing desk in stock?"})
    assert "unknown" in msg.lower()


# ---------------- Step 3: the loop

def test_step3_calls_a_tool_then_answers(agent, fake_model):
    calls = fake_model([
        reply(tool("lookup_order", {"order_id": "ORD-10421"}), stop="tool_use"),
        reply(text("Your order ORD-10421 arrives November 8.")),
    ])
    result = agent.run({"customer_id": "C-1001", "text": "Where is ORD-10421?"})
    assert result.text.startswith("Your order")
    assert [t["name"] for t in result.tool_calls] == ["lookup_order"]
    last = calls[1]["messages"][-1]
    assert last["role"] == "user" and last["content"][0]["type"] == "tool_result", \
        "The tool result must go back to the model in the next call"
    assert result.steps == 2 and result.stopped_because == "done"


def test_step3_all_results_go_back_in_one_message(agent, fake_model):
    calls = fake_model([
        reply(tool("lookup_order", {"order_id": "ORD-10421"}, "a"), tool("check_stock", {"product": "lamp"}, "b"),
              stop="tool_use"),
        reply(text("Done.")),
    ])
    agent.run({"customer_id": "C-1001", "text": "status and lamp stock?"})
    results = calls[1]["messages"][-1]["content"]
    assert [r["tool_use_id"] for r in results] == ["a", "b"]


def test_step3_tool_errors_do_not_crash_the_run(agent, fake_model):
    fake_model([
        reply(tool("lookup_order", {"order_id": "standing desk"}), stop="tool_use"),
        reply(text("I couldn't find that order.")),
    ])
    result = agent.run({"customer_id": "C-1001", "text": "status of my standing desk?"})
    assert result.tool_calls[0]["is_error"] is True


def test_step3_step_limit_hands_over_honestly(agent, fake_model):
    fake_model([reply(tool("check_stock", {"product": "lamp"}, f"t{i}"), stop="tool_use")
                for i in range(agent.MAX_STEPS)])
    result = agent.run({"customer_id": None, "text": "lamp?"})
    assert result.stopped_because == "max_steps"
    assert "follow up" in result.text.lower()


# ---------------- Step 4: records

def test_step4_every_run_leaves_a_trace(agent, fake_model, tmp_path):
    fake_model([
        reply(tool("lookup_order", {"order_id": "ORD-10421"}), stop="tool_use"),
        reply(text("Arrives November 8.")),
    ])
    result = agent.run({"customer_id": "C-1001", "text": "Where is ORD-10421?"})
    assert result.trace_id, "Return the trace id in RunResult"
    spans = [json.loads(line) for line in (tmp_path / f"{result.trace_id}.jsonl").read_text().splitlines()]
    kinds = [s["kind"] for s in spans]
    assert kinds.count("model") == 2 and kinds.count("tool") == 1 and kinds[-1] == "run"
    model_span = next(s for s in spans if s["kind"] == "model")
    assert model_span["attributes"]["input_tokens"] == 1000
    assert result.cost_usd == pytest.approx(2 * llm.cost_usd(usage(), "claude-opus-5-5"))
