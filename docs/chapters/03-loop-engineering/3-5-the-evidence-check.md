---
title: "3.5 Step 3: the evidence check"
---

# 3.5 Step 3: the evidence check

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Hold back any reply that claims something no receipt backs up.</p>
<span class="outcome-meta">1 min clip · 3 min try it · 25 min build · 3 questions</span>
</div>

<div class="clip" data-period="9" role="img" aria-label="A draft reply is scanned, a claim without a receipt is highlighted, the reply is sent back, the rewrite passes.">
<svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">step 3 of 4 · the evidence check</text>
  <g data-at="0.2"><rect x="40" y="56" width="420" height="44" rx="12" fill="#FFE9E3"/></g>
  <text x="58" y="84" class="body" data-at="0.3" data-type="1.2">"Sorry, I wasn't able to process your refund."</text>
  <rect x="40" y="104" width="420" height="3" fill="#8A6BC1" class="draw" data-at="1.8"/>
  <g class="pop" data-at="2.4"><rect x="500" y="56" width="190" height="44" rx="10" fill="#E4F1EF"/><text x="595" y="83" class="mono-dark" text-anchor="middle" style="fill:#165E68">receipt RF-20001</text></g>
  <text x="250" y="132" class="mono" text-anchor="middle" style="fill:#C2412B" data-at="3.0">says it failed · receipt says it worked</text>
  <g class="pop" data-at="3.8"><rect x="40" y="146" width="240" height="30" rx="8" fill="#EFEAF8"/><text x="56" y="166" class="mono-dark" style="fill:#5B3F92">held back → rewrite once</text></g>
  <g data-at="5.0"><rect x="40" y="188" width="420" height="40" rx="12" fill="#1D7581"/></g>
  <text x="58" y="213" class="body" style="fill:#fff" data-at="5.1" data-type="1.0">"I've refunded $89.00 (RF-20001)."</text>
  <text x="696" y="213" class="mono-dark" text-anchor="end" data-at="6.4">✓ sent</text>
</svg>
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

<div class="quiz" data-quiz="2-5"></div>

[Next: 3.6 Step 4: safe retries →](3-6-safe-retries.md){ .next-locked-target .md-button }
