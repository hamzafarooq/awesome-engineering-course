---
title: "Chapter 10: Observability & Tracing"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 10 · Grow to many agents</span>

# Observability & Tracing

<p class="sub">Record what every agent did on every request, so you can see what happened, what it cost and what to fix.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 1](01-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 10.1 | See it break | The bill doubled overnight and nobody knows why |
| 10.2 | What to record | Spans, tokens, cost, decisions, and what never to log |
| 10.3 | Step 1: trace the whole team | Nested spans across agents |
| 10.4 | Step 2: send traces to a real tool | OpenTelemetry export |
| 10.5 | Step 3: the dashboard | Cost per resolved ticket, p95 latency, tool errors, escalations |
| 10.6 | Step 4: alerts | Know before the bill does |
| 10.7 | Measure it | Find the costly loop |
| 10.8 | In production | Sampling, redaction, retention |
| 10.9 | Exercises and project | Find and fix the doubled bill |

## Project

Trace the team end to end, build a four-number dashboard, and find why the bill doubled.
