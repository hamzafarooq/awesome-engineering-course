---
title: "3.6 Step 4: safe retries"
---

# 3.6 Step 4: safe retries

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Retry a payment that timed out without ever paying twice.</p>
<span class="outcome-meta">1.5 min video · 3 min try it · 20 min build</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-3-6-poster.jpg">
  <source src="../../assets/video/clip-3-6.mp4" type="video/mp4">
</video>
</div>

<span class="build-tag">Build step 4 of 4</span>

Retry **passing** failures only, and only with an **idempotency key**. Try all nine combinations:

<div class="w" data-w="retry-2-6"></div>

**Build it** in [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/starter/agent.py): `refund_key()` → `T-02:ORD-10422:89.00`, and `with_retries(call, safe_to_retry)`. Check with `pytest -k step4`, then `pytest` (all 18).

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

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>Without a key, a retry after a timeout can <b>pay twice</b>.</li>
<li>Retry <b>passing</b> errors (timeouts, brief outages), never lasting ones.</li>
<li>The key includes the <b>ticket id</b>, so a new ticket can refund again.</li>
</ul>
</div>


[Next: 3.7 Measure it →](3-7-measure-it.md){ .md-button }
