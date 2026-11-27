---
title: "Chapter 4: Tool Design"
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 4 · Build one agent</span>

# Tool Design

<p class="sub">Tools are an API whose user is a model. You'll redesign the store's tools and expose them through an MCP server any agent can use.</p>
</div>
</div>

!!! note "Being written"
    This chapter follows the same shape as [Chapter 1](01-harness-engineering/index.md): see it break, understand why, build the fix step by step with tests, measure it, then a project.

## Sections

| | Section | What you do |
|---|---|---|
| 4.1 | See it break | The agent passes a product name as an order id |
| 4.2 | Tools are an API for a model | Names, descriptions, inputs, errors |
| 4.3 | Step 1: rewrite the tools | Clear descriptions, strict inputs, useful errors |
| 4.4 | Step 2: the tools customers actually need | Find my orders, without an order id |
| 4.5 | Step 3: an MCP server for the store | Expose the tools over the Model Context Protocol |
| 4.6 | Step 4: connect the agent | Use the MCP server from your harness |
| 4.7 | Measure it | A 30-case test of tool choice |
| 4.8 | In production | Many tools, loading tools on demand |
| 4.9 | Exercises and project | A tool set that the model uses correctly |

## Project

Expose the store as an MCP server and raise the agent's tool-choice accuracy on a 30-case test.
