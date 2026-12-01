---
title: "3.4 Step 2: budgets"
---

# 3.4 Step 2: budgets

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Cap what one ticket may do, and hand off to a person for real when the cap is hit.</p>
<span class="outcome-meta">1.5 min video · 3 min try it · 15 min build</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-3-4-poster.jpg">
  <source src="../../assets/video/clip-3-4.mp4" type="video/mp4">
</video>
</div>

<span class="build-tag">Build step 2 of 4</span>

<div class="w" data-w="budget-2-4"></div>

**Build it** in [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/starter/agent.py): `out_of_budget()` (add `max_cost`), `blocks()` and `record()` (one refund attempt per order), `hand_off()` (escalate first). Check with `pytest -k step2`.

??? example "Show the solution"
    ```python
    def blocks(self, name, tool_input):
        if name == "issue_refund":
            order_id = str(tool_input.get("order_id", "")).strip().upper()
            if order_id in self.refund_attempts:
                return (f"Blocked by the harness: a refund for {order_id} was already attempted in this ticket. "
                        "Don't try again. If it failed, hand the ticket to a person.")
        return None

    def record(self, name, tool_input):
        if name == "issue_refund":
            self.refund_attempts.add(str(tool_input.get("order_id", "")).strip().upper())

    def hand_off(ticket, reason):
        store.escalate(f"Agent stopped ({reason}). Customer wrote: {ticket['text'][:300]}")
        return HANDOFF_TEXT
    ```

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>Count refund <b>attempts</b>, not successes: a timeout may have paid.</li>
<li>A blocked call returns an <b>error</b>; the model chooses again.</li>
<li><b>hand_off()</b> escalates before it promises a follow-up.</li>
</ul>
</div>


[Next: 3.5 Step 3: the evidence check →](3-5-the-evidence-check.md){ .md-button }
