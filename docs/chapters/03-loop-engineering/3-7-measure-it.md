---
title: "3.7 Measure it"
---

# 3.7 Measure it

<div class="clip" data-period="8" role="img" aria-label="Eight cases run three times each for the naive agent and the checked agent. Mismatch marks appear on the naive side only.">
<svg viewBox="0 0 720 230" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">8 cases × 3 runs · before and after</text>
  <text x="60" y="62" class="mono-dark" data-at="0.2">naive</text>
  <text x="420" y="62" class="mono-dark" data-at="0.2">with checks</text>
  <g data-at="0.6"><rect x="60" y="76" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="88" y="76" width="22" height="22" rx="5" fill="#FFE9E3"/><rect x="116" y="76" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="144" y="76" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="172" y="76" width="22" height="22" rx="5" fill="#FFE9E3"/><rect x="200" y="76" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="228" y="76" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="256" y="76" width="22" height="22" rx="5" fill="#FFE9E3"/></g>
  <g data-at="1.2"><rect x="60" y="104" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="88" y="104" width="22" height="22" rx="5" fill="#FFE9E3"/><rect x="116" y="104" width="22" height="22" rx="5" fill="#FFE9E3"/><rect x="144" y="104" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="172" y="104" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="200" y="104" width="22" height="22" rx="5" fill="#FFE9E3"/><rect x="228" y="104" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="256" y="104" width="22" height="22" rx="5" fill="#E4F1EF"/></g>
  <g data-at="1.8"><rect x="60" y="132" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="88" y="132" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="116" y="132" width="22" height="22" rx="5" fill="#FFE9E3"/><rect x="144" y="132" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="172" y="132" width="22" height="22" rx="5" fill="#FFE9E3"/><rect x="200" y="132" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="228" y="132" width="22" height="22" rx="5" fill="#E4F1EF"/><rect x="256" y="132" width="22" height="22" rx="5" fill="#E4F1EF"/></g>
  <g data-at="2.6"><rect x="420" y="76" width="246" height="22" rx="5" fill="#E4F1EF"/><rect x="420" y="104" width="246" height="22" rx="5" fill="#E4F1EF"/><rect x="420" y="132" width="246" height="22" rx="5" fill="#E4F1EF"/></g>
  <text x="60" y="190" class="mono" data-at="3.4" style="fill:#C2412B">≠ reply disagrees with the records</text>
  <text x="420" y="190" class="mono" data-at="3.8" style="fill:#1D7581">✓ words match records</text>
  <text x="696" y="222" class="mono-dark" text-anchor="end" data-at="4.6">illustration · your numbers come from your runs</text>
</svg>
</div>

The chapter's number is the **mismatch rate**: the share of runs where the reply says something the store's records don't back up. Get a feel for it, and for **pass@3** (passed at least once) vs **pass^3** (passed every time):

<div class="w" data-w="passk-2-7"></div>

## Run it for real

```bash
python run_evals.py --naive --runs 3   # ~50 runs, needs an API key
```

[`cases.json`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/cases.json) has 8 cases (refunds, timeouts, outages, over-limit, an injection). Every case ends with `words_match_records`, a check with **its own patterns**, so a gap in your evidence check can't hide in the eval.

Read in this order: **mismatch rate** before vs after → **money checks** (`refund_total` must never fail) → **pass^3** on cases where the agent should act → **cost per run**. Open failures with `python -m shared.trace traces/<id>.jsonl`.

<div class="quiz" data-quiz="2-7"></div>

[Next: 3.8 In production →](3-8-in-production.md){ .next-locked-target .md-button }
