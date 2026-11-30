---
title: "Chapter 8: Guardrails & Human Approval"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 8 · Module 3: From one agent to a team</span>

# Guardrails & Human Approval

<p class="sub">Guardrails check what goes in and out. Permissions decide what each agent may do alone. A person signs off on the calls that are too risky to automate. You'll secure the team against a real attack and route large refunds to a reviewer.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 2](02-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 8.1 | See it break | An email tells the agents to refund every order, and a $438 refund goes through with no one looking |
| 8.2 | How agents get tricked | Prompt injection, data leaks, and the risky combination |
| 8.3 | Step 1: customer text is data | Keep instructions and untrusted text apart |
| 8.4 | Step 2: least privilege, rules in code | Each agent gets only the tools it needs; refund limits are enforced outside the model |
| 8.5 | Step 3: input and output checks | Catch attacks and private data |
| 8.6 | Step 4: approval gates and handoffs | Refunds over $100 wait for a person, with a summary they can act on |
| 8.7 | Measure it | Attack success, false blocks, automation rate and reviewer load |
| 8.8 | In production | Guard models, policy engines, review queues, and raising autonomy safely |
| 8.9 | Exercises and project | An attack suite the team survives, and a review loop |

## Project

Build an attack suite of 30 attacks and 30 harmless look-alikes, and enforce limits in code until attacks fail without blocking real customers. Then route large refunds to a review queue, and turn reviewer edits into new eval cases.
