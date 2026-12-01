---
title: "3. Loop Engineering"
description: Give the support agent its first tool that moves money, and build a loop that only tells the customer what really happened.
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 3 · Module 1: Build your harness from scratch</span>

# Loop Engineering

<p class="sub">Your agent can now refund money. Make sure it only tells customers what really happened.</p>

<ul class="facts">
<li><b>9</b> short sections</li>
<li><b>4</b> build steps with tests</li>
<li>About <b>3</b> hours</li>
<li>Builds on Chapter 2</li>
</ul>
</div>
</div>

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Give your agent a tool that moves money, and make sure it only tells customers what really happened.</p>
<span class="outcome-meta">Builds on Chapter 2 · tests run without an API key</span>
</div>

<div class="w" data-w="ch2-tour"></div>

| | Section | You'll |
|---|---|---|
| 3.1 | [See it break](3-1-see-it-break.md) | watch words and records disagree |
| 3.2 | [How loops go wrong](3-2-how-loops-go-wrong.md) | sort three kinds of failure |
| 3.3 | [Step 1: receipts](3-3-a-write-tool-with-receipts.md) | build a write tool |
| 3.4 | [Step 2: budgets](3-4-budgets.md) | stop a confused agent |
| 3.5 | [Step 3: the evidence check](3-5-the-evidence-check.md) | hold back bad replies |
| 3.6 | [Step 4: safe retries](3-6-safe-retries.md) | retry without paying twice |
| 3.7 | [Measure it](3-7-measure-it.md) | measure the mismatch rate |
| 3.8 | [In production](3-8-in-production.md) | map it to real systems |
| 3.9 | [Exercises and project](3-9-exercises-and-project.md) | make a second action safe |

??? repo "Code and setup for this chapter"
    [`chapters/03-loop-engineering/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/03-loop-engineering) · run `git pull`, then `cd chapters/03-loop-engineering`. Tests run without an API key; the agent needs one. New here? [Set up your computer](../../setup.md).

[Start: 3.1 See it break →](3-1-see-it-break.md){ .md-button .md-button--primary }
