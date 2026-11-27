---
title: "Chapter 9: Human-in-the-Loop Design"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 9 · Grow to many agents</span>

# Human-in-the-Loop Design

<p class="sub">Decide where people approve, correct or take over, and make those moments fast and well informed.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 1](01-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 9.1 | See it break | The team approves a $438 refund on its own |
| 9.2 | Where people belong | Approve, review, escalate, take over |
| 9.3 | Step 1: approval gates | Refunds over $100 wait for a person |
| 9.4 | Step 2: handoffs | Escalate with a summary a person can act on |
| 9.5 | Step 3: a review queue | What reviewers see and decide |
| 9.6 | Step 4: learn from reviewers | Turn their edits into eval cases |
| 9.7 | Measure it | Automation rate, reviewer load, time to resolve |
| 9.8 | In production | Raising autonomy safely |
| 9.9 | Exercises and project | A review loop that improves the agents |

## Project

Route large refunds to a review queue with clear summaries, and turn reviewer edits into new eval cases.
