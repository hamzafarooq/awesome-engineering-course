---
title: "2.3 Step 1: a write tool with receipts"
---

# 2.3 Step 1: a write tool with receipts

<div class="clip" data-period="7.5" role="img" aria-label="A refund call reaches the payment service, which stamps a receipt RF-20001 and sends it back to the loop.">
<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">step 1 of 4 · receipts</text>
  <g class="pop" data-at="0.2"><rect x="40" y="70" width="150" height="70" rx="12" class="box"/><text x="115" y="102" class="mono-dark" text-anchor="middle">issue_refund</text><text x="115" y="122" class="mono" text-anchor="middle">ORD-10422 · $89</text></g>
  <path d="M190 105 L470 105" stroke="#111414" stroke-width="1.3" class="draw" data-at="0.8"/>
  <circle cx="198" cy="105" r="6" class="good travel" style="--dx: 262px" data-at="1.0"/>
  <g class="pop" data-at="0.4"><rect x="470" y="60" width="210" height="90" rx="12" class="box store"/><text x="490" y="88" class="mono-dark">payment service</text></g>
  <g class="stamp" data-at="2.2"><rect x="490" y="100" width="170" height="36" rx="6" fill="#E4F1EF"/><text x="575" y="123" class="mono-dark" text-anchor="middle" style="fill:#165E68">receipt RF-20001</text></g>
  <path d="M470 170 L190 170" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="3.0"/>
  <text x="330" y="160" class="mono" text-anchor="middle" style="fill:#1D7581" data-at="3.2">receipts_from() collects it</text>
  <text x="696" y="206" class="mono-dark" text-anchor="end" data-at="4.4">proof that doesn't depend on wording</text>
</svg>
</div>

<span class="build-tag">Build step 1 of 4</span>

A **write tool** changes the world, so it needs a careful description and a **receipt** when it works.

<div class="w" data-w="desc-2-3"></div>

## Build it

Open [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-loop-engineering/starter/agent.py) and fill in three TODOs. Run `pytest -k step1` before (4 fail) and after (4 pass).

**1a. `ISSUE_REFUND`:** a description like the one you just wrote, plus three required inputs: `order_id` (string), `amount` (number), `reason` (string).

**1b. `issue_refund()`:** call `store.issue_refund(...)` and return the receipt. Let errors through: they already say whether money moved.

**1c. `receipts_from()`:** the output of every write tool call that didn't error.

??? example "Show the solution"
    ```python
    def issue_refund(order_id, amount, reason, idempotency_key=None):
        receipt = store.issue_refund(order_id, amount, reason, idempotency_key=idempotency_key)
        return {"status": "refunded", **receipt}

    def receipts_from(tool_calls):
        return [json.loads(c["output"]) for c in tool_calls
                if c["name"] in WRITE_TOOLS and not c["is_error"]]
    ```
    The full `ISSUE_REFUND` is in [`solution/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-loop-engineering/solution/agent.py).

The $100 rule is in the prompt and the description, but only the **store's code** enforces it.

<div class="quiz" data-quiz="2-3"></div>

[Next: 2.4 Step 2: budgets →](2-4-budgets.md){ .next-locked-target .md-button }
