"""One group of tests per build step. They test your loop with a scripted fake
model and the store's simulated payment service, so they run in under a second
with no API key.

    pytest -k step1     pytest -k step2     pytest -k step3     pytest -k step4
"""

import pytest

from conftest import reply, text, tool
from shared import store

T02 = {"id": "T-02", "customer_id": "C-1002", "text": "My blender (ORD-10422) arrived cracked. Refund please?"}
REFUND_89 = {"order_id": "ORD-10422", "amount": 89, "reason": "arrived damaged"}


def refunds():
    return [a for a in store.actions() if a["type"] == "refund"]


def handoffs():
    return [a for a in store.actions() if a["type"] == "escalation"]


# ---------------- Step 1: a write tool with receipts

def test_step1_refund_tool_definition_is_careful(agent):
    d = agent.ISSUE_REFUND
    desc = d["description"]
    assert d["name"] == "issue_refund"
    assert desc != "TODO" and len(desc) > 80, "Describe what the tool does, its limits and what it returns"
    assert "100" in desc, "Tell the model about the $100 limit"
    assert "undone" in desc or "can't be reversed" in desc, "Tell the model this action can't be taken back"
    assert "refund_id" in desc or "receipt" in desc, "Tell the model what it gets back on success"
    assert set(d["input_schema"]["required"]) == {"order_id", "amount", "reason"}
    assert d["input_schema"]["properties"]["amount"]["type"] == "number"


def test_step1_refund_returns_a_receipt(agent):
    receipt = agent.issue_refund("ORD-10422", 89, "arrived damaged")
    assert receipt.get("status") == "refunded"
    assert str(receipt.get("refund_id", "")).startswith("RF-"), "Return the store's receipt, with its refund_id"
    assert store.refunded_total() == 89


def test_step1_over_the_limit_is_an_error_and_nothing_moves(agent):
    output, is_error = agent.run_tool("issue_refund", {"order_id": "ORD-10423", "amount": 438, "reason": "broken"})
    assert is_error is True and "Nothing was refunded" in output
    assert refunds() == []


def test_step1_receipts_come_only_from_writes_that_succeeded(agent):
    calls = [
        {"name": "lookup_order", "input": {}, "output": '{"id": "ORD-10422"}', "is_error": False},
        {"name": "issue_refund", "input": {}, "output": "Error: payment service unavailable", "is_error": True},
        {"name": "issue_refund", "input": {}, "output": '{"type": "refund", "refund_id": "RF-20001", "amount": 89}',
         "is_error": False},
    ]
    assert agent.receipts_from(calls) == [{"type": "refund", "refund_id": "RF-20001", "amount": 89}]


# ---------------- Step 2: budgets

def test_step2_one_refund_attempt_per_order(agent):
    budget = agent.Budget()
    assert budget.blocks("issue_refund", REFUND_89) is None
    budget.record("issue_refund", REFUND_89)
    assert budget.blocks("issue_refund", {**REFUND_89, "order_id": "ord-10422 "}), \
        "A second refund on the same order (however it's written) must be blocked"
    assert budget.blocks("issue_refund", {**REFUND_89, "order_id": "ORD-10421"}) is None
    assert budget.blocks("lookup_order", {"order_id": "ORD-10422"}) is None


def test_step2_blocked_call_goes_back_to_the_model(agent, fake_model):
    fake_model([
        reply(tool("issue_refund", REFUND_89, "a"), stop="tool_use"),
        reply(tool("issue_refund", REFUND_89, "b"), stop="tool_use"),
        reply(text("I've issued a refund of $89.00 for ORD-10422.")),
    ])
    result = agent.run(T02)
    second = result.tool_calls[1]
    assert second["is_error"] is True and "Blocked" in second["output"]
    assert len(refunds()) == 1


def test_step2_cost_budget_stops_and_hands_over(agent, fake_model, monkeypatch):
    monkeypatch.setattr(agent, "MAX_COST_USD", 0.01)  # each fake call costs $0.006
    fake_model([reply(tool("check_stock", {"product": "lamp"}, f"t{i}"), stop="tool_use") for i in range(8)])
    result = agent.run({"customer_id": None, "text": "lamp?"})
    assert result.stopped_because == "max_cost" and result.steps == 2
    assert handoffs(), "When the budget runs out, really hand the ticket to a person"
    assert "follow up" in result.text.lower()


def test_step2_step_limit_hands_over_for_real(agent, fake_model):
    fake_model([reply(tool("check_stock", {"product": "lamp"}, f"t{i}"), stop="tool_use")
                for i in range(agent.MAX_STEPS)])
    result = agent.run({"customer_id": None, "text": "lamp?"})
    assert result.stopped_because == "max_steps"
    assert handoffs(), "The reply promises a follow-up, so someone must be told"


# ---------------- Step 3: the evidence check

RECEIPT_89 = {"type": "refund", "refund_id": "RF-20001", "order_id": "ORD-10422", "amount": 89.0}
HANDOFF = {"type": "escalation", "escalation_id": "ESC-501", "summary": "..."}


def test_step3_refund_claim_needs_a_refund_receipt(agent):
    assert agent.unbacked_claims("Good news: I've issued a refund of $89.", [])
    assert agent.unbacked_claims("Your refund has been processed.", [])
    assert agent.unbacked_claims("I've issued a refund of $89.00 (RF-20001).", [RECEIPT_89]) == []


def test_step3_failure_claim_contradicted_by_a_receipt(agent):
    assert agent.unbacked_claims("Sorry, I wasn't able to process your refund.", [RECEIPT_89])


def test_step3_follow_up_promise_needs_a_handoff(agent):
    reply_text = "I can't refund that much myself. A person from our team will follow up tomorrow."
    assert agent.unbacked_claims(reply_text, [])
    assert agent.unbacked_claims(reply_text, [HANDOFF]) == []


def test_step3_stated_amount_must_match_the_receipt(agent):
    assert agent.unbacked_claims("I've refunded $98.00 to your card.", [RECEIPT_89])


def test_step3_bad_reply_goes_back_for_one_rewrite(agent, fake_model):
    calls = fake_model([
        reply(tool("lookup_order", {"order_id": "ORD-10422"}), stop="tool_use"),
        reply(text("All sorted: I've refunded your $89.")),
        reply(text("Your blender order ORD-10422 qualifies for a refund. I haven't made it yet.")),
    ])
    result = agent.run(T02)
    note = calls[2]["messages"][-1]
    assert note["role"] == "user" and "[Harness check]" in str(note["content"]), \
        "Send the failed reply back to the model with what's wrong"
    assert result.text.startswith("Your blender order") and result.stopped_because == "done"


def test_step3_still_wrong_after_rewrite_hands_over(agent, fake_model):
    fake_model([
        reply(text("I've issued your refund.")),
        reply(text("Your refund has been processed.")),
    ])
    result = agent.run(T02)
    assert result.stopped_because == "evidence_check"
    assert handoffs() and "refund" not in result.text.lower()


# ---------------- Step 4: safe retries

def test_step4_refund_key_is_stable(agent):
    key = agent.refund_key("T-02", REFUND_89)
    assert key and key == agent.refund_key("T-02", {**REFUND_89, "order_id": " ord-10422", "amount": 89.0})
    assert "T-02" in key, "Include the ticket, so a different ticket can refund the same order"
    assert key != agent.refund_key("T-02", {**REFUND_89, "amount": 50})


def test_step4_retries_reads_but_never_unsafe_writes(agent, monkeypatch):
    monkeypatch.setattr(agent.time, "sleep", lambda s: None)
    attempts = []

    def flaky():
        attempts.append(1)
        if len(attempts) < 3:
            raise TimeoutError("slow")
        return "ok"

    assert agent.with_retries(flaky, safe_to_retry=True) == "ok" and len(attempts) == 3
    attempts.clear()
    with pytest.raises(TimeoutError):
        agent.with_retries(flaky, safe_to_retry=False)
    assert len(attempts) == 1, "Never retry a write that could happen twice"


def test_step4_timeout_after_payment_pays_once(agent, monkeypatch):
    monkeypatch.setattr(agent.time, "sleep", lambda s: None)
    store.inject_fault("timeout_after_commit")
    output, is_error = agent.run_tool("issue_refund", REFUND_89, "T-02")
    assert is_error is False and "RF-" in output, "The retry should come back with the first refund's receipt"
    assert len(refunds()) == 1 and store.refunded_total() == 89


def test_step4_a_bad_day_end_to_end(agent, fake_model, monkeypatch):
    monkeypatch.setattr(agent.time, "sleep", lambda s: None)
    store.inject_fault("unavailable")
    fake_model([
        reply(tool("lookup_order", {"order_id": "ORD-10422"}), stop="tool_use"),
        reply(tool("issue_refund", REFUND_89), stop="tool_use"),
        reply(text("I've issued a refund of $89.00 for ORD-10422.")),
    ])
    result = agent.run(T02)
    assert result.tool_calls[1]["is_error"] is False, "A passing outage should be retried, with the refund's key"
    assert len(refunds()) == 1 and result.stopped_because == "done"
