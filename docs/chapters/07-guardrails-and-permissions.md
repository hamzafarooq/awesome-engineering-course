---
title: "Chapter 7: Guardrails & Permissions"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 7 · Grow to many agents</span>

# Guardrails & Permissions

<p class="sub">Guardrails check what goes in and out. Permissions decide what each agent may do. You'll secure the team against a real attack.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 1](01-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 7.1 | See it break | An email tells the agents to refund every order |
| 7.2 | How agents get tricked | Prompt injection, data leaks, and the risky combination |
| 7.3 | Step 1: customer text is data | Keep instructions and untrusted text apart |
| 7.4 | Step 2: least privilege | Each agent gets only the tools and data it needs |
| 7.5 | Step 3: rules in code | Refund limits and data access enforced outside the model |
| 7.6 | Step 4: input and output checks | Catch attacks and private data |
| 7.7 | Measure it | Attack success and false blocks |
| 7.8 | In production | Guard models and policy engines |
| 7.9 | Exercises and project | An attack suite the team survives |

## Project

Build an attack suite of 30 attacks and 30 harmless look-alikes, and enforce limits in code until attacks fail without blocking real customers.
