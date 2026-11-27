---
title: "Chapter 8: Evals for Agents"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 8 · Grow to many agents</span>

# Evals for Agents

<p class="sub">An eval is a task, a grader and a score. You'll build an eval suite for the whole team and make it guard every change.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 1](01-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 8.1 | See it break | The scores look fine, and customers still complain |
| 8.2 | What to measure | Outcomes, steps and claims, over several runs |
| 8.3 | Step 1: error analysis | Read traces and name the failures |
| 8.4 | Step 2: a golden dataset | Real cases with expected behaviour |
| 8.5 | Step 3: an AI judge you can trust | Rubrics, and checking the judge against your own labels |
| 8.6 | Step 4: evals in CI | A bad change fails the build |
| 8.7 | Measure it | How much the judge agrees with you |
| 8.8 | In production | Evals on live traffic |
| 8.9 | Exercises and project | An eval suite that catches regressions |

## Project

Build 40 golden cases, three rubrics and a calibrated judge, and wire them into CI.
