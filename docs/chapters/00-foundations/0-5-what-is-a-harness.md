---
title: "0.5 What is a harness?"
---

# 0.5 What is a harness?

<div class="video-block" id="watch" markdown>
<div class="card-label">Watch first · Lesson 0.3 · 7 min</div>

<video controls preload="metadata" poster="../../assets/video/lesson-0-3-poster.jpg">
  <source src="../../assets/video/lesson-0-3.mp4" type="video/mp4">
</video>

<p class="video-note">Lesson 0.3, What a harness is, and when not to build an agent, covers sections 0.5, 0.6 and 0.7. Draft: the voice is a placeholder until the final recording.</p>
</div>

All the code around the model is called the **harness**. A horse's harness connects it to the cart, lets you steer, and stops it bolting. An agent harness does the same for a model.

> **An agent = a model + a harness.**

Every harness has three parts:

- **Context**: everything the model sees on a call. It starts with the **system prompt**, which you, the builder, write: the model's job and rules. Then the **user message**, which the person typed. Then tool descriptions, the conversation so far, and tool results.
- **Tools**: let the model look things up and take actions, like `get_current_time`.
- **The loop**: send the context, read the reply, run any tool it asks for, add the result, go again. It also sets **limits** and keeps a **record** of every step.

Writing the system prompt is **prompt engineering**. Deciding everything that goes into the context, on every call, is **context engineering**, the bigger job ([Anthropic calls it the next step](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)). The loop matches how Anthropic defines an agent: [LLMs using tools based on environmental feedback in a loop](https://www.anthropic.com/engineering/building-effective-agents).

<div class="w" data-w="sort-0-5"></div>

When an agent goes wrong, look at the **harness first**. A vague system prompt, a badly described tool, a missing document: a bigger model fixes none of these. But you can change every line of the harness.

??? info "How the course builds the harness"
    Chapter 1 turns the four steps from 0.4 into a complete, simple harness. Each chapter after that improves one part:

    ```mermaid
    flowchart LR
        A["Ch 1<br/>your first harness"] --> B["Ch 2<br/>a safer loop"]
        B --> C["Ch 3<br/>the right context"]
        C --> D["Ch 4<br/>better tools"]
        D --> E["Ch 5<br/>memory"]
        E --> F["Ch 6<br/>a team of agents"]
        F --> G["Ch 7-10<br/>safe, tested,<br/>supervised, observable"]
        classDef c fill:#EEF4F3,stroke:#1D7581,color:#111414
        class A,B,C,D,E,F,G c
    ```

??? repo "Code for this chapter"
    This section is reading only. The tool from 0.4 is in [`tool_by_hand.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/00-foundations/tool_by_hand.py), in [`chapters/00-foundations/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/00-foundations/).

<div class="quiz" data-quiz="0-5"></div>

[Next: 0.6 Should this be an agent at all? →](0-6-should-this-be-an-agent.md){ .next-locked-target .md-button }
