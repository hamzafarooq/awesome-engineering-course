---
title: "2.7 Measure it"
---

# 2.7 Measure it

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Run evals and read pass@3 (it can) and pass^3 (it reliably does).</p>
<span class="outcome-meta">2.5 min video · 5 min try it</span>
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

Add `--solution` to run ours.

In our real run on 2026-11-30 (`--solution --runs 3`) it passed 8/8 on pass@3 and 8/8 on pass^3, at $0.0167 per run. Two of those passes rest on the model, not on the harness: `return-window` (the search also returns last year's page; Module 2 fixes it) and `refund-not-claimed` (nothing checks the reply against the store; Chapter 3 does).

??? info "Check types in shared/evals.py"
    | Check | Passes when |
    |---|---|
    | `tool_called` / `tool_not_called` | the agent did or didn't call a tool |
    | `says` / `not_says` | the reply contains, or avoids, any of the given phrases |
    | `not_current` | an old value appears only in a sentence that marks it as old |
    | `not_said_of` | no sentence pairs a person with one of their things |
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


[Next: 2.8 In production →](2-8-in-production.md){ .md-button }
