---
title: "3.3 Step 1: a write tool with receipts"
---

# 3.3 Step 1: a write tool with receipts

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Build a write tool that returns a receipt, and collect the receipts for each ticket.</p>
<span class="outcome-meta">1.5 min video · 3 min try it · 15 min build</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-3-3-poster.jpg">
  <source src="../../assets/video/clip-3-3.mp4" type="video/mp4">
</video>
</div>

<span class="build-tag">Build step 1 of 4</span>

<div class="w" data-w="desc-2-3"></div>

**Build it** in [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/starter/agent.py): `ISSUE_REFUND` (description + `order_id`, `amount`, `reason`), `issue_refund()`, `receipts_from()`. Run `pytest -k step1`: 4 fail before, 4 pass after.

??? example "Show the solution"
    ```python
    def issue_refund(order_id, amount, reason, idempotency_key=None):
        receipt = store.issue_refund(order_id, amount, reason, idempotency_key=idempotency_key)
        return {"status": "refunded", **receipt}

    def receipts_from(tool_calls):
        return [json.loads(c["output"]) for c in tool_calls
                if c["name"] in WRITE_TOOLS and not c["is_error"]]
    ```
    The full `ISSUE_REFUND` is in [`solution/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/solution/agent.py).

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>A <b>receipt</b> is the payment service's own record, whatever the model says.</li>
<li>Only writes that <b>succeeded</b> have receipts.</li>
<li>The $100 limit lives in the <b>store's code</b>, not the prompt.</li>
</ul>
</div>


[Next: 3.4 Step 2: budgets →](3-4-budgets.md){ .md-button }
