---
title: "1.6 Should this be an agent at all?"
---

# 1.6 Should this be an agent at all?

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Choose plain code, one model call or an agent for a task, and say what "working" means.</p>
<span class="outcome-meta">2 min video · 2 min try it · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-1-6-poster.jpg">
  <source src="../../assets/video/clip-1-6.mp4" type="video/mp4">
</video>
</div>

Start at the simplest level that works. Decide for each task:

<div class="w" data-w="sort-0-6"></div>

??? info "The four questions to ask first"
    1. **Are the steps unknown in advance?** If you can write the recipe, write code.
    2. **Is it worth the cost and the wait?** Multiply by how often it runs.
    3. **Can a model do it** with everything in front of it? Try by hand first.
    4. **What happens when it's wrong?** If mistakes move money or reach customers, you need checks and a person in the loop (Chapter 8).

    Any "no"? Start simpler. You can always move up.

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li><b>Fixed recipe? Write code</b>, with a model call only for the language parts.</li>
<li>If a mistake moves money, you need <b>checks and a person in the loop</b>.</li>
<li>"Seems good" isn't enough. <b>Write down checks</b> and test real examples: those are evals.</li>
</ul>
</div>

<div class="quiz" data-quiz="0-6"></div>

[Next: 1.7 Recap and what's next →](1-7-recap.md){ .next-locked-target .md-button }
