---
title: "0. Foundations"
description: Start here. What a large language model is, how to talk to one from code, what it can't do on its own, and how tools and a harness turn it into an agent.
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 1 · Module 1: Build your harness from scratch</span>

# Foundations

<p class="sub">What a large language model is, how to talk to one from code, and how a little code around it turns it into an agent.</p>

<ul class="facts">
<li><b>7</b> short sections</li>
<li><b>6</b> short videos</li>
<li>About <b>45</b> minutes</li>
<li>No experience with AI needed</li>
</ul>
</div>

![A man and a woman at a whiteboard sketching how a language model predicts the next word](../../assets/img/art/ch00-hero.webp)
</div>

<div class="clip clip--desktop" data-period="9" role="img" aria-label="A model predicts the next token. Three pieces of code appear around it: context, tools and a loop. Together they are the harness. An agent is a model plus a harness.">
<svg viewBox="0 0 720 230" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">chapter 1 · from a model to an agent</text>
  <g class="pop" data-at="0.2"><rect x="40" y="84" width="120" height="60" rx="12" class="model"/><text x="100" y="119" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text></g>
  <text x="100" y="170" class="mono" text-anchor="middle" data-at="0.8" data-type="1.0">predicts next token</text>
  <path d="M160 114 L240 114" stroke="#111414" stroke-width="1.3" class="draw" data-at="1.8"/>
  <g class="pop" data-at="2.1"><rect x="240" y="94" width="120" height="40" rx="10" class="box store"/><text x="300" y="119" class="mono-dark" text-anchor="middle">context</text></g>
  <path d="M360 114 L400 114" stroke="#111414" stroke-width="1.3" class="draw" data-at="2.6"/>
  <g class="pop" data-at="2.8"><rect x="400" y="94" width="120" height="40" rx="10" class="box store"/><text x="460" y="119" class="mono-dark" text-anchor="middle">tools</text></g>
  <path d="M520 114 L560 114" stroke="#111414" stroke-width="1.3" class="draw" data-at="3.3"/>
  <g class="pop" data-at="3.5"><rect x="560" y="94" width="120" height="40" rx="10" class="box store"/><text x="620" y="119" class="mono-dark" text-anchor="middle">loop</text></g>
  <g data-at="4.3"><rect x="224" y="62" width="472" height="96" rx="14" fill="none" stroke="#1D7581" stroke-width="1.4" stroke-dasharray="6 5"/><text x="240" y="54" class="mono" style="fill:#1D7581">harness · the code you write</text></g>
  <g class="pop" data-at="5.4"><rect x="380" y="180" width="316" height="36" rx="12" fill="#1D7581"/><text x="538" y="203" class="mono-dark" text-anchor="middle" style="fill:#fff">agent = model + harness</text></g>
</svg>
</div>

<div class="outcome">
<span class="outcome-label">By the end of this chapter</span>
<p>You can explain how a model becomes an agent, and you've called a model and given it a tool from Python.</p>
<span class="outcome-meta">For anyone new to AI · a little Python helps</span>
</div>

<div class="w" data-w="ch0-tour"></div>

<ol class="sec-list">
<li><a href="1-1-what-is-an-llm.html"><b>1.1</b> What is a large language model?</a><span>Play the model, one word at a time · 3 min video</span></li>
<li><a href="1-2-talking-to-an-llm.html"><b>1.2</b> Talking to an LLM from code</a><span>Build a request, watch it forget · 1.5 min video</span></li>
<li><a href="1-3-what-an-llm-cant-do.html"><b>1.3</b> What an LLM can't do on its own</a><span>Sort what needs a tool · 1 min video</span></li>
<li><a href="1-4-from-model-to-agent.html"><b>1.4</b> From model to agent: tools</a><span>Step through your first tool call · 2.5 min video</span></li>
<li><a href="1-5-what-is-a-harness.html"><b>1.5</b> What is a harness?</a><span>Sort context, tools and loop · 3.5 min video</span></li>
<li><a href="1-6-should-this-be-an-agent.html"><b>1.6</b> Should this be an agent at all?</a><span>Decide: code, one call, or agent · 2 min video</span></li>
<li><a href="1-7-recap.html"><b>1.7</b> Recap and what's next</a><span>Flip the cards, try the exercises</span></li>
</ol>

The chapter ends with a short quiz. Pass it to unlock Chapter 2.

??? repo "Code and setup for this chapter"
    The code is in [`chapters/01-foundations/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/01-foundations) of the course repository. To run it you need your own copy, Python and an API key: **[Set up your computer](../../setup.md)** takes about fifteen minutes. Rather watch than run for now? Every section works in the browser.

[Start: 1.1 What is a large language model? →](1-1-what-is-an-llm.md){ .md-button .md-button--primary }
