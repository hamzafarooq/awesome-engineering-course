---
title: "3.8 In production"
---

# 3.8 In production

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Match each piece you built to the real system that does the same job.</p>
<span class="outcome-meta">1.5 min video · 2 min match</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-3-8-poster.jpg">
  <source src="../../assets/video/clip-3-8.mp4" type="video/mp4">
</video>
</div>

<div class="w" data-w="match-2-8"></div>

??? info "Where each piece lives in production"
    - **Idempotency keys:** payment providers like Stripe accept an `Idempotency-Key` header.
    - **Model-call retries:** the Anthropic SDK retries rate limits and server errors (`max_retries`). Tool writes are your job.
    - **Claude Code hooks:** `PreToolUse` can refuse a call; a `Stop` hook can send the agent back to work.
    - **Evaluator pattern:** see Anthropic's [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents). A model grader comes in Chapter 9.
    - **Crashes:** workflow engines like Temporal save each step so a run resumes instead of repeating.

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>A <b>Stop</b> hook does what your evidence check does.</li>
<li>Model calls are safe to retry; <b>tool writes</b> are your job.</li>
<li>Before any write tool, ask: <b>what happens if this runs twice?</b></li>
</ul>
</div>


[Next: 3.9 Exercises and project →](3-9-exercises-and-project.md){ .md-button }
