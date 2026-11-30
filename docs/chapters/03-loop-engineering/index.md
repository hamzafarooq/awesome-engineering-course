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
<li>About <b>2</b> hours</li>
<li>Builds on Chapter 2</li>
</ul>
</div>
</div>

<div class="clip" data-period="9" role="img" aria-label="A refund passes the budget, runs with a retry, comes back with a receipt, passes the evidence check, and the reply goes out.">
<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">chapter 3 · the loop you'll build</text>
  <g class="pop" data-at="0.2"><rect x="24" y="80" width="96" height="60" rx="12" class="model"/><text x="72" y="115" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text></g>
  <path d="M120 110 L160 110" stroke="#111414" stroke-width="1.3" class="draw" data-at="0.6"/>
  <g class="pop" data-at="0.9"><rect x="160" y="86" width="104" height="48" rx="10" class="box"/><text x="212" y="108" class="mono-dark" text-anchor="middle">budget</text><text x="212" y="124" class="mono" text-anchor="middle">$0.50 · 8 steps</text></g>
  <path d="M264 110 L304 110" stroke="#111414" stroke-width="1.3" class="draw" data-at="1.6"/>
  <g class="pop" data-at="1.9"><rect x="304" y="86" width="104" height="48" rx="10" class="box store"/><text x="356" y="108" class="mono-dark" text-anchor="middle">refund</text><text x="356" y="124" class="mono" text-anchor="middle" style="fill:#C2412B">timeout → retry</text></g>
  <path d="M408 110 L448 110" stroke="#111414" stroke-width="1.3" class="draw" data-at="2.8"/>
  <g class="stamp" data-at="3.2"><rect x="448" y="90" width="92" height="40" rx="8" fill="#E4F1EF"/><text x="494" y="115" class="mono-dark" text-anchor="middle" style="fill:#165E68">RF-20001</text></g>
  <path d="M540 110 L580 110" stroke="#111414" stroke-width="1.3" class="draw" data-at="3.9"/>
  <g class="pop" data-at="4.2"><circle cx="604" cy="110" r="24" fill="#EFEAF8" stroke="#8A6BC1"/><text x="604" y="115" class="mono-dark" text-anchor="middle" style="fill:#5B3F92">✓</text></g>
  <text x="604" y="156" class="mono" text-anchor="middle" data-at="4.4">evidence check</text>
  <g class="pop" data-at="5.2"><rect x="380" y="170" width="316" height="36" rx="12" fill="#1D7581"/><text x="538" y="193" class="body" text-anchor="middle" font-size="13" style="fill:#fff">"Refunded $89.00 (RF-20001)." · paid once</text></g>
</svg>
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
