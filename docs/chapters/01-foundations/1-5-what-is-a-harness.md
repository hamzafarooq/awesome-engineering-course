---
title: "1.5 What is a harness?"
---

# 1.5 What is a harness?

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Name the three parts of every harness, and look there first when an agent goes wrong.</p>
<span class="outcome-meta">3.5 min video · 2 min try it · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-1-5-poster.jpg">
  <source src="../../assets/video/clip-1-5.mp4" type="video/mp4">
</video>
</div>

**An agent = a model + a harness.** Sort each piece into context, tools or the loop.

<div class="w" data-w="sort-0-5"></div>

??? info "How the course builds the harness"
    Chapter 2 builds a complete, simple harness. Each chapter after that improves one part:

    ```mermaid
    flowchart LR
        A["Ch 2<br/>your first harness"] --> B["Ch 3<br/>a safer loop"]
        B --> C["Ch 4<br/>the right context"]
        C --> D["Ch 5<br/>better tools"]
        D --> E["Ch 6<br/>memory"]
        E --> F["Ch 7<br/>a team of agents"]
        F --> G["Ch 8-10<br/>safe, tested,<br/>supervised, observable"]
        classDef c fill:#EEF4F3,stroke:#1D7581,color:#111414
        class A,B,C,D,E,F,G c
    ```

    Further reading: Anthropic on [context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) and [building effective agents](https://www.anthropic.com/engineering/building-effective-agents).

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>Every harness has three parts: <b>context, tools and the loop</b>.</li>
<li><b>You write the system prompt.</b> The person writes the user message. Choosing everything in the context is <b>context engineering</b>.</li>
<li>When it goes wrong, <b>look at the harness first</b>. It's the part you control.</li>
</ul>
</div>

<div class="quiz" data-quiz="0-5"></div>

[Next: 1.6 Should this be an agent at all? →](1-6-should-this-be-an-agent.md){ .next-locked-target .md-button }
