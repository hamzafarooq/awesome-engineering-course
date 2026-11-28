---
title: "0. Foundations"
description: Start here. What a large language model is, how to talk to one from code, what it can't do on its own, and how tools and a harness turn it into an agent.
---

<div class="page-hero" markdown>
<div markdown>
<span class="eyebrow">Chapter 1 · Week 1: Build one agent</span>

# Foundations

<p class="sub">What a large language model is, how to talk to one from code, and how a little code around it turns it into an agent.</p>

<ul class="facts">
<li><b>7</b> short sections</li>
<li><b>3</b> video lessons</li>
<li>About <b>75</b> minutes</li>
<li>No experience with AI needed</li>
</ul>
</div>

![A man and a woman at a whiteboard sketching how a language model predicts the next word](../../assets/img/art/ch00-hero.webp)
</div>

<div class="clip" data-period="9" role="img" aria-label="A model predicts the next token. Three pieces of code appear around it: context, tools and a loop. Together they are the harness. An agent is a model plus a harness.">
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

This course teaches **agent engineering**: building software that uses an AI model to do real work, reliably. This chapter starts from zero. No AI background needed; a little Python helps.

<div class="w" data-w="ch0-tour"></div>

| | Section | You'll |
|---|---|---|
| 1.1 | [What is a large language model?](1-1-what-is-an-llm.md) | play the model, one word at a time |
| 1.2 | [Talking to an LLM from code](1-2-talking-to-an-llm.md) | build a request, watch it forget |
| 1.3 | [What an LLM can't do on its own](1-3-what-an-llm-cant-do.md) | sort what needs a tool |
| 1.4 | [From model to agent: tools](1-4-from-model-to-agent.md) | step through your first tool call |
| 1.5 | [What is a harness?](1-5-what-is-a-harness.md) | sort context, tools and loop |
| 1.6 | [Should this be an agent at all?](1-6-should-this-be-an-agent.md) | decide: code, one call, or agent |
| 1.7 | [Recap and what's next](1-7-recap.md) | review, then unlock Chapter 2 |

Each section ends with a three-question check. Pass it to unlock the next one.

??? repo "Code and setup for this chapter"
    All the code is in the course repository, [github.com/hamzafarooq/awesome-engineering-course](https://github.com/hamzafarooq/awesome-engineering-course). This chapter uses three small programs in [`chapters/01-foundations/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/01-foundations).

    To run them you need your own copy of the repository, Python and an API key. **[Set up your computer](../../setup.md)** walks you through it once, in about fifteen minutes. Rather read than run for now? That's fine: every section shows what the programs print.

??? info "The three video lessons"
    - **[Lesson 1.1 · What a large language model actually is](1-1-what-is-an-llm.md#watch)** (5 min 30 s), sections 1.1 and 1.2
    - **[Lesson 1.2 · What an LLM can't do on its own, and your first tool](1-3-what-an-llm-cant-do.md#watch)** (4 min 45 s), sections 1.3 and 1.4
    - **[Lesson 1.3 · What a harness is, and when not to build an agent](1-5-what-is-a-harness.md#watch)** (7 min), sections 1.5, 1.6 and 1.7

[Start: 1.1 What is a large language model? →](1-1-what-is-an-llm.md){ .md-button .md-button--primary }
