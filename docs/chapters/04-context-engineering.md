---
title: "Chapter 4: Context Engineering"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 4 · Module 2: What it knows and can do</span>

# Context Engineering

<p class="sub">Context engineering decides what the model sees on each call. You'll replace guessing with retrieval, cite sources and cut what each answer costs.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 2](02-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 4.1 | See it break | The agent quotes last year's 60-day return policy |
| 4.2 | The context window is a budget | What fills it, and why more isn't better |
| 4.3 | Step 1: measure what you send | Count the tokens in every call |
| 4.4 | Step 2: search that finds the right page | Chunking, embeddings and hybrid search |
| 4.5 | Step 3: cite and stay current | Answers with sources; drop superseded pages |
| 4.6 | Step 4: caching | Keep the prompt stable and pay less for it |
| 4.7 | Measure it | Right policy, cost per answer |
| 4.8 | In production | Vector databases, rerankers, compaction |
| 4.9 | Exercises and project | Cited, current answers at a lower cost |

## Project

Build cited retrieval that drops out-of-date pages, then cut cost per answer with caching, and prove both with evals and traces.
