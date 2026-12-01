---
title: "3.5 Step 3: the evidence check"
---

# 3.5 Step 3: the evidence check

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Hold back any reply that claims something no receipt backs up.</p>
<span class="outcome-meta">1.5 min video · 3 min try it · 25 min build</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-3-5-poster.jpg">
  <source src="../../assets/video/clip-3-5.mp4" type="video/mp4">
</video>
</div>

<span class="build-tag">Build step 3 of 4</span>

Be the check: pick a reply, toggle the receipts.

<div class="w" data-w="claims-2-5"></div>

**Build it:** write `unbacked_claims(reply, receipts)` in [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/starter/agent.py). Flag four things: refund claimed with no receipt, refund said to fail with a receipt, follow-up promised with no hand-off, an amount no receipt shows. Check with `pytest -k step3`.

??? example "Show the solution"
    ```python
    def unbacked_claims(reply, receipts):
        claims = claims_in(reply)
        refunds = [r for r in receipts if r.get("type") == "refund"]
        handed_off = any(r.get("type") == "escalation" for r in receipts)
        problems = []
        if "refund_done" in claims and not refunds:
            problems.append("The reply says a refund was made, but no refund succeeded in this ticket.")
        if "refund_failed" in claims and refunds:
            ids = ", ".join(r["refund_id"] for r in refunds)
            problems.append(f"The reply says the refund didn't go through, but refund {ids} succeeded.")
        if "follow_up" in claims and not handed_off:
            problems.append("The reply promises a person will follow up, but nobody was told. "
                            "Call escalate_to_human first, or don't promise it.")
        paid = {round(r["amount"], 2) for r in refunds}
        for stated in REFUND_AMOUNT.findall(reply):
            if refunds and round(float(stated), 2) not in paid:
                problems.append(f"The reply states a refund of ${stated}, but the receipts show "
                                f"{', '.join(f'${a:.2f}' for a in sorted(paid))}.")
        return problems
    ```

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>An unbacked reply goes back to the model <b>once</b>, then to a person.</li>
<li>Saying it <b>failed</b> when it paid is a mismatch too.</li>
<li>Simple patterns are fine: a false alarm costs one rewrite, and <b>evals</b> measure the misses.</li>
</ul>
</div>


[Next: 3.6 Step 4: safe retries →](3-6-safe-retries.md){ .md-button }
