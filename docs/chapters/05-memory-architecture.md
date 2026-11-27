---
title: "Chapter 5: Memory Architecture"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 5 · Build one agent</span>

# Memory Architecture

<p class="sub">Memory decides what an agent keeps between conversations, how it finds it again, and when it forgets.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 1](01-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 5.1 | See it break | "I told you yesterday I'm away until Friday" |
| 5.2 | Kinds of memory | Conversation, facts about the customer, the knowledge base |
| 5.3 | Step 1: keep the conversation | Store history per customer |
| 5.4 | Step 2: remember facts | Extract facts worth keeping |
| 5.5 | Step 3: forget on time and on request | Expiry and deletion |
| 5.6 | Measure it | Tests for stale, conflicting and deleted memories |
| 5.7 | In production | Memory stores and privacy |
| 5.8 | Exercises and project | Memory customers can trust |

## Project

Give the agent per-customer memory that expires on schedule and deletes on request, with tests that prove it.
