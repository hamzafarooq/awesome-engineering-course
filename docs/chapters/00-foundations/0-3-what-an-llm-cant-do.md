---
title: "0.3 What an LLM can't do on its own"
---

# 0.3 What an LLM can't do on its own

<div class="video-block" id="watch" markdown>
<div class="card-label">Watch first · Lesson 0.2 · 4 min 45 s</div>

<video controls preload="metadata" poster="../../assets/video/lesson-0-2-poster.jpg">
  <source src="../../assets/video/lesson-0-2.mp4" type="video/mp4">
</video>

<p class="video-note">Lesson 0.2, What an LLM can't do on its own, and your first tool, covers sections 0.3 and 0.4. Draft: the voice is a placeholder until the final recording.</p>
</div>

You've seen a model explain itself well, forget your name, and miss the date. Here's everything that stands between a model and an assistant you can rely on. Five gaps, and each is a chapter ahead:

1. **It can't see your information.** Your files, your records, anything new since training. *Closed by looking things up (0.4, Chapters 3 and 4).*
2. **It can't do anything.** Writing "I've booked your meeting" books nothing. *Closed by tools that act, and checks that they did (Chapter 2).*
3. **It doesn't know the situation.** No clock, no memory, no idea who it's talking to. *Closed by your code supplying them (Chapters 1 and 5).*
4. **Nothing checks its work.** A hidden "ignore your rules" in a document may be followed. *Closed by rules your code enforces, tests and people (Chapters 7 to 9).*
5. **Nobody can see what happened.** A bare call leaves no record. *Closed by recording every step (Chapters 1 and 10).*

<div class="w" data-w="sort-0-3"></div>

None of these gaps is about how clever the model is. A smarter model still has no clock. They're closed by the **software you write around the model**, starting in the next section.

??? repo "Code for this chapter"
    This section is reading only. The chapter's code is in [`chapters/00-foundations/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/00-foundations/).

<div class="quiz" data-quiz="0-3"></div>

[Next: 0.4 From model to agent: tools →](0-4-from-model-to-agent.md){ .next-locked-target .md-button }
