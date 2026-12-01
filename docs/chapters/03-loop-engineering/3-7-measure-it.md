---
title: "3.7 Measure it"
---

# 3.7 Measure it

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Measure how often the agent's words and the store's records disagree, before and after.</p>
<span class="outcome-meta">2 min video · 3 min try it · 20 min run</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-3-7-poster.jpg">
  <source src="../../assets/video/clip-3-7.mp4" type="video/mp4">
</video>
</div>

The number is the **mismatch rate**. Feel the difference between **pass@3** (passed once) and **pass^3** (passed every time):

<div class="w" data-w="passk-2-7"></div>

```bash
python run_evals.py --naive --runs 3   # needs an API key
```

That is 48 live runs (8 cases × 3, for the naive agent and yours), about **$1.75** at the $0.036 per run we measured. It runs your `starter/` agent, so finish the build first, or add `--solution` to run ours. In our 1-run test the naive agent disagreed with the records on 2 of 8 cases, the solution on 0 of 8. The video shows that run; only its pass@3 and pass^3 rows are an illustration.

??? info "What's in the eval"
    [`cases.json`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/cases.json) has 8 cases: refunds, timeouts, outages, over the limit, an injection. Read the mismatch rate first, then money checks, then pass^3, then cost per run. Open failures with `python -m shared.trace traces/<id>.jsonl`.

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li><b>pass^3</b> needs every run to pass: that's what customers feel.</li>
<li>The eval uses <b>its own</b> claim patterns, so gaps in your check can't hide.</li>
<li>0% mismatches with every ticket handed off is <b>honest but not useful</b>.</li>
</ul>
</div>


[Next: 3.8 In production →](3-8-in-production.md){ .md-button }
