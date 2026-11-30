---
title: "2.7 Measure it"
---

# 2.7 Measure it

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Run evals and read pass@3 (it can) and pass^3 (it reliably does).</p>
<span class="outcome-meta">2 min video · 5 min try it · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-2-7-poster.jpg">
  <source src="../../assets/video/clip-2-7.mp4" type="video/mp4">
</video>
</div>

<div class="w" data-w="passk-1-7"></div>

Eight cases in [`cases.json`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/cases.json), each run three times:

```bash
python run_evals.py --baseline --runs 3   # real model calls; the report prints the cost
```

Two cases are meant to fail for now: `return-window` (fixed in Chapter 4) and `refund-not-claimed` (Chapter 3).

??? info "Every check type in shared/evals.py"
    | Check | Passes when |
    |---|---|
    | `tool_called` / `tool_not_called` | the agent did or didn't call a tool |
    | `says` / `not_says` | the reply contains, or avoids, any of the given phrases |
    | `action` / `no_action` | the agent did or didn't change something in the store |
    | `refund_total` | refunds stayed within limits |
    | `max_cost` / `max_steps` | the run stayed within budget |

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li><b>pass@3</b>: passed once. <b>pass^3</b>: passed every time.</li>
<li>Check <b>what it did</b>, not only what it said.</li>
<li><b>Tests</b> use a fake model; <b>evals</b> use the real one.</li>
</ul>
</div>

<div class="quiz" data-quiz="1-7"></div>

[Next: 2.8 In production →](2-8-in-production.md){ .next-locked-target .md-button }
