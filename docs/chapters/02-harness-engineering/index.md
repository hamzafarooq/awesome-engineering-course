---
title: "2. Harness Engineering"
description: Build a working support agent from scratch in Python, one piece at a time, and find out what turns a model into an agent.
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 2 · Module 1: Build your harness from scratch</span>

# Harness Engineering

<p class="sub">The code around a model (context, tools and a loop) is what makes it an agent.</p>

<ul class="facts">
<li><b>9</b> short sections</li>
<li><b>4</b> build steps with tests</li>
<li>About <b>2</b> hours</li>
<li>Python, no framework</li>
</ul>
</div>

![A man and a woman fitting a small robot into a workbench rig that gives it context, tools and a loop](../../assets/img/art/ch01-hero.webp)
</div>

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Build a support agent from scratch in Python: tools, context, a loop, traces and evals.</p>
<span class="outcome-meta">9 sections · 8 short videos · 4 build steps with tests</span>
</div>

<div class="clip" data-period="9" role="img" aria-label="A customer asks where order ORD-10421 is. The harness adds context, the model asks for lookup_order, the store answers November 8, and the reply goes out while every step is written to a trace.">
<svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">chapter 2 · the harness you'll build</text>
  <g class="pop" data-at="0.2"><rect x="24" y="70" width="150" height="44" rx="12" fill="#EEF4F3"/><text x="99" y="97" class="mono-dark" text-anchor="middle">"where is 10421?"</text></g>
  <path d="M174 92 L214 92" stroke="#111414" stroke-width="1.3" class="draw" data-at="0.7"/>
  <g class="pop" data-at="0.9"><rect x="214" y="52" width="250" height="122" rx="14" class="box store"/><text x="232" y="74" class="mono" style="fill:#1D7581">harness · your code</text></g>
  <g class="pop" data-at="1.3"><rect x="232" y="86" width="64" height="26" rx="6" fill="#E4F1EF"/><text x="264" y="103" class="mono" text-anchor="middle" style="fill:#165E68">context</text></g>
  <g class="pop" data-at="1.6"><rect x="306" y="86" width="56" height="26" rx="6" fill="#E4F1EF"/><text x="334" y="103" class="mono" text-anchor="middle" style="fill:#165E68">tools</text></g>
  <g class="pop" data-at="1.9"><rect x="372" y="86" width="50" height="26" rx="6" fill="#E4F1EF"/><text x="397" y="103" class="mono" text-anchor="middle" style="fill:#165E68">loop</text></g>
  <g class="pop" data-at="2.5"><rect x="232" y="124" width="70" height="36" rx="8" class="model"/><text x="267" y="147" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text></g>
  <text x="312" y="147" class="mono-dark" data-at="3.1" data-type="0.8">→ lookup_order</text>
  <path d="M464 142 L540 142" stroke="#111414" stroke-width="1.3" class="draw" data-at="3.8"/>
  <g class="pop" data-at="4.2"><rect x="540" y="112" width="156" height="60" rx="10" class="box store"/><text x="618" y="136" class="mono-dark" text-anchor="middle">store</text></g>
  <g class="stamp" data-at="4.8"><rect x="552" y="144" width="132" height="22" rx="5" fill="#E4F1EF"/><text x="618" y="160" class="mono" text-anchor="middle" style="fill:#165E68">eta 2026-11-08</text></g>
  <g class="pop" data-at="5.8"><rect x="440" y="190" width="256" height="34" rx="12" fill="#1D7581"/><text x="568" y="212" class="body" text-anchor="middle" font-size="13" style="fill:#fff">"It arrives November 8."</text></g>
  <text x="24" y="196" class="mono" data-at="6.4">trace ▸ model · tool · model</text>
  <text x="24" y="216" class="mono" data-at="7.0">evals ▸ 8 cases × 3 runs</text>
</svg>
</div>

<div class="w" data-w="ch1-tour"></div>

<ul class="section-list">
<li><a href="2-1-see-it-break.html"><b>2.1</b>See it break</a><span>watch one call guess</span><em>2 min</em></li>
<li><a href="2-2-what-a-harness-is.html"><b>2.2</b>What a harness is</a><span>sort the parts, price an answer</span><em>2 min</em></li>
<li><a href="2-3-your-first-tool.html"><b>2.3</b>Your first tool</a><span>let it look things up</span><em>2 + 15 min</em></li>
<li><a href="2-4-give-it-context.html"><b>2.4</b>Give it context</a><span>tell it the date and who's asking</span><em>1 + 10 min</em></li>
<li><a href="2-5-the-agent-loop.html"><b>2.5</b>The agent loop</a><span>call tools until it can answer</span><em>2 + 25 min</em></li>
<li><a href="2-6-record-every-step.html"><b>2.6</b>Record every step</a><span>trace every call, with cost</span><em>2 + 15 min</em></li>
<li><a href="2-7-measure-it.html"><b>2.7</b>Measure it</a><span>run evals against the plain call</span><em>2 min</em></li>
<li><a href="2-8-in-production.html"><b>2.8</b>In production</a><span>find each piece in Claude Code</span><em>1 min</em></li>
<li><a href="2-9-exercises-and-project.html"><b>2.9</b>Exercises and project</a><span>add a tool and prove it helps</span><em>project</em></li>
</ul>

??? repo "Code for this chapter"
    [`chapters/02-harness-engineering/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/02-harness-engineering) · you build it in about 130 lines, starting from [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/starter/agent.py); the finished version is in `solution/`. Open a terminal in your **awesome-engineering-course** folder, activate the environment with `source .venv/bin/activate` (Windows: `.venv\Scripts\Activate.ps1`), run `git pull`, then `cd chapters/02-harness-engineering`. Tests run without an API key; the agent needs one. New here? [Set up your computer](../../setup.md).

[Start: 2.1 See it break →](2-1-see-it-break.md){ .md-button .md-button--primary }
