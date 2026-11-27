---
title: "2.6 Step 4: safe retries"
---

# 2.6 Step 4: safe retries

<div class="clip" data-period="8.5" role="img" aria-label="A refund times out after paying. The retry carries the same key, and the payment service returns the first receipt instead of paying again.">
<svg viewBox="0 0 720 230" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">step 4 of 4 · safe retries</text>
  <g class="pop" data-at="0.2"><rect x="500" y="50" width="190" height="150" rx="12" class="box store"/><text x="520" y="76" class="mono-dark">payment service</text></g>
  <text x="40" y="76" class="mono-dark" data-at="0.4">attempt 1 · key T-02:ORD-10422:89.00</text>
  <path d="M40 90 L500 90" stroke="#111414" stroke-width="1.3" class="draw" data-at="0.8"/>
  <g class="stamp" data-at="1.8"><rect x="516" y="92" width="158" height="30" rx="6" fill="#E4F1EF"/><text x="595" y="112" class="mono-dark" text-anchor="middle" style="fill:#165E68">paid · RF-20001</text></g>
  <text x="270" y="112" class="mono" text-anchor="middle" style="fill:#C2412B" data-at="2.4">✕ timed out</text>
  <text x="40" y="150" class="mono-dark" data-at="3.4">retry · same key</text>
  <path d="M40 164 L500 164" stroke="#111414" stroke-width="1.3" class="draw" data-at="3.8"/>
  <text x="595" y="168" class="mono-dark" text-anchor="middle" data-at="4.8">seen this key</text>
  <text x="270" y="186" class="mono" text-anchor="middle" style="fill:#1D7581" data-at="5.4">← same receipt RF-20001</text>
  <text x="696" y="222" class="mono-dark" text-anchor="end" data-at="6.2">paid once</text>
</svg>
</div>

<span class="build-tag">Build step 4 of 4</span>

Retry **passing** failures (timeouts, brief outages), never **lasting** ones (bad input, over the limit). Retry a write only with an **idempotency key**: the same refund always carries the same key, so the payment service returns the first receipt instead of paying again. Try all nine combinations:

<div class="w" data-w="retry-2-6"></div>

## Build it

Two TODOs in [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-loop-engineering/starter/agent.py); `run_tool` already calls them. Check with `pytest -k step4`, then `pytest` (all 18).

**4a. `refund_key()`:** ticket id + order id (stripped, upper-case) + amount with two decimals → `T-02:ORD-10422:89.00`.

**4b. `with_retries(call, safe_to_retry)`:** on a `TRANSIENT` error, wait the next `RETRY_DELAYS` value and try again, only if `safe_to_retry`. Re-raise otherwise.

??? example "Show the solution"
    ```python
    def refund_key(ticket_id, tool_input):
        order_id = str(tool_input["order_id"]).strip().upper()
        return f"{ticket_id}:{order_id}:{float(tool_input['amount']):.2f}"

    def with_retries(call, safe_to_retry):
        for delay in (*RETRY_DELAYS, None):
            try:
                return call()
            except TRANSIENT:
                if not safe_to_retry or delay is None:
                    raise
                time.sleep(delay)
    ```

Run `python starter/agent.py --ticket T-02 --fault timeout_after_commit` again: the model never even sees the timeout.

<div class="quiz" data-quiz="2-6"></div>

[Next: 2.7 Measure it →](2-7-measure-it.md){ .next-locked-target .md-button }
