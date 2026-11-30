---
title: "3.4 Step 2: budgets"
---

# 3.4 Step 2: budgets

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Cap what one ticket may do, and hand off to a person for real when the cap is hit.</p>
<span class="outcome-meta">1 min clip · 3 min try it · 15 min build · 3 questions</span>
</div>

<div class="clip" data-period="8" role="img" aria-label="Each model call fills a budget gauge. A second refund attempt is blocked. When the gauge is full the ticket is handed to a person.">
<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">step 2 of 4 · budgets</text>
  <rect x="40" y="70" width="420" height="26" rx="13" fill="#F6F5F1" stroke="#CDD1CE"/>
  <rect x="40" y="70" width="105" height="26" rx="13" class="model" data-at="0.6"/>
  <rect x="40" y="70" width="210" height="26" rx="13" class="model" data-at="1.4"/>
  <rect x="40" y="70" width="315" height="26" rx="13" class="model" data-at="2.2"/>
  <rect x="40" y="70" width="420" height="26" rx="13" class="model" data-at="3.6"/>
  <text x="40" y="120" class="mono" data-at="0.6">model calls · cost · refund attempts</text>
  <g class="pop" data-at="2.6"><rect x="40" y="140" width="300" height="34" rx="8" fill="#F0F0EE"/><text x="56" y="162" class="mono-dark">2nd refund on ORD-10422 → BLOCKED</text></g>
  <g class="pop" data-at="4.2"><rect x="500" y="60" width="190" height="50" rx="12" fill="#EFEAF8"/><text x="595" y="90" class="mono-dark" text-anchor="middle" style="fill:#5B3F92">hand-off ESC-501</text></g>
  <text x="595" y="134" class="mono" text-anchor="middle" data-at="4.6">the promise is real</text>
</svg>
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

<div class="quiz" data-quiz="2-4"></div>

[Next: 3.5 Step 3: the evidence check →](3-5-the-evidence-check.md){ .next-locked-target .md-button }
