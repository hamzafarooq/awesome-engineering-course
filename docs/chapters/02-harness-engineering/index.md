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

<div class="pix" data-scene="harness-2-0" role="img" aria-label="A customer asks where order ORD-10421 is. The harness adds context, the model asks for lookup_order, the store answers November 8, and the reply goes out while every step is written to a trace."></div>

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
