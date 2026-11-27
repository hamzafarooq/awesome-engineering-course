---
title: "0.1 What is a large language model?"
---

# 0.1 What is a large language model?

<div class="video-block" id="watch" markdown>
<div class="card-label">Watch first · Lesson 0.1 · 5 min 30 s</div>

<video controls preload="metadata" poster="../../assets/video/lesson-0-1-poster.jpg">
  <source src="../../assets/video/lesson-0-1.mp4" type="video/mp4">
</video>

<p class="video-note">Lesson 0.1, What a large language model actually is, covers sections 0.1 and 0.2. Draft: the voice is a placeholder until the final recording.</p>
</div>

A **large language model**, or **LLM**, has learned one thing: **continue text**. Give it the start of something, and it predicts what comes next.

The **model** itself is a huge **neural network**: billions of numbers, called **weights**, tuned while it read an enormous amount of writing. It doesn't look anything up. It writes what most plausibly follows.

It writes in **tokens**, small chunks of text. A token is about three quarters of an English word. The model predicts one token, adds it to the text, reads everything again, and predicts the next. **You pay per token**, both ways.

Now be the model:

<div class="w" data-w="next-word-0-1"></div>

## What that toy shows

- **Plausible isn't true.** Asked about the weather right now, the model can't look outside, but a confident forecast is still the most plausible text. That's a **hallucination**: not a lie, and not a bug you can switch off.
- **Answers vary.** The model **samples** from the likely options, so the same question can get different answers. You'll always test more than once.

??? info "What it's good at, and what it lacks on its own"
    | It's good at | It doesn't have, on its own |
    |---|---|
    | Understanding what someone is asking, even when it's phrased badly | Any information that wasn't in its training or in your message, like your company's data |
    | Writing clear, natural replies in many languages and tones | Anything that happened after its training ended |
    | Reasoning through a problem step by step | Today's date, or any sense of time passing |
    | Following the rules and examples you give it | A memory of earlier conversations |
    | Deciding which of several options fits a situation | Any way to take action in the world, like issuing a refund |

    The right column is the list of things you'll build in this course.

??? repo "Code for this chapter"
    This section is reading only. The chapter's code is in [`chapters/00-foundations/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/00-foundations/). You'll need it from 0.2, so if you haven't yet, follow [Set up your computer](../../setup.md).

<div class="quiz" data-quiz="0-1"></div>

[Next: 0.2 Talking to an LLM from code →](0-2-talking-to-an-llm.md){ .next-locked-target .md-button }
