---
title: "Chapter 6: Memory Architecture"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 6 · Module 2: What it knows and can do</span>

# Memory Architecture

<p class="sub">Memory decides what an agent keeps between conversations, how it finds it again, and when it forgets.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 2](02-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 6.1 | See it break | "I told you yesterday I'm away until Friday" |
| 6.2 | Kinds of memory | Conversation, facts about the customer, the knowledge base |
| 6.3 | Step 1: keep the conversation | Store history per customer |
| 6.4 | Step 2: remember facts | Extract facts worth keeping |
| 6.5 | Step 3: forget on time and on request | Expiry and deletion |
| 6.6 | Measure it | Tests for stale, conflicting and deleted memories |
| 6.7 | In production | Memory stores and privacy |
| 6.8 | Exercises and project | Memory customers can trust |

## Project

Give the agent per-customer memory that expires on schedule and deletes on request, with tests that prove it.
