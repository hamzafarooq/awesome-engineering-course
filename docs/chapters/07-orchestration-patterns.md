---
title: "Chapter 7: Orchestration Patterns"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 7 · Module 3: From one agent to a team</span>

# Orchestration Patterns

<p class="sub">Orchestration is how you split work across agents. In this chapter the support agent becomes a team.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 2](02-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 7.1 | See it break | Forty rules in one prompt: fixing refunds breaks order tracking |
| 7.2 | Patterns for splitting work | Sequential, parallel, router, orchestrator, handoff |
| 7.3 | Step 1: specialists | Order, refund and product agents, each with its own tools |
| 7.4 | Step 2: the front desk | A router that hands each ticket to the right specialist |
| 7.5 | Step 3: a reviewer | An agent that checks the specialists' work |
| 7.6 | Step 4: pass evidence, not summaries | What agents should send each other |
| 7.7 | Measure it | One agent vs the team: quality, cost and time |
| 7.8 | In production | Agent-to-agent protocols and frameworks |
| 7.9 | Exercises and project | A team that beats the single agent, with numbers |

## Project

Turn the agent into a team with a front desk, three specialists and a reviewer, and measure whether the team is worth its cost.
