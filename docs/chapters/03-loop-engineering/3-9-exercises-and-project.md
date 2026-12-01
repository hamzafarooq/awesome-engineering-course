---
title: "3.9 Exercises and project"
---

# 3.9 Exercises and project

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Make a second action, holding a delivery, as safe as refunds, and prove it with numbers.</p>
<span class="outcome-meta">short clip · 45 min project · chapter quiz (9 questions)</span>
</div>

<div class="clip" data-period="7" role="img" aria-label="A checklist ticks off: hold tool, budget rule, claim pattern, key decision, tests, eval cases, then PROJECT.md is pushed to GitHub.">
<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">project · make a second action safe</text>
  <text x="40" y="66" class="mono-dark" data-at="0.3">✓ hold_delivery + receipt</text>
  <text x="40" y="94" class="mono-dark" data-at="0.8">✓ one hold per order</text>
  <text x="40" y="122" class="mono-dark" data-at="1.3">✓ hold claims checked</text>
  <text x="40" y="150" class="mono-dark" data-at="1.8">✓ key: yes or no, and why</text>
  <text x="40" y="178" class="mono-dark" data-at="2.3">✓ tests + 3 eval cases</text>
  <g class="pop" data-at="3.2"><rect x="420" y="60" width="260" height="110" rx="12" fill="#111414"/><text x="440" y="92" class="mono" style="fill:#8A9494">$ git push</text><text x="440" y="120" class="mono" style="fill:#6FD3C3">PROJECT.md</text><text x="440" y="144" class="mono" style="fill:#E8ECEA">mismatch: before → after</text></g>
</svg>
</div>

Ticket T-06 asks to **hold a delivery**. Tick off each step as you go (saved in your browser):

<div class="w" data-w="checklist-2-9"></div>

??? info "Exercises"
    - **Evidence check:** delete the `follow_up` pattern and run `python run_evals.py --runs 3`. Which case shows it?
    - **Rewrites:** `MAX_REWRITES = 0`. How many more hand-offs?
    - **Retries:** set `RETRY_DELAYS = ()` in `starter/agent.py`, then run `python starter/agent.py --ticket T-02 --fault timeout_after_commit`. Who cleans up?
    - **The key:** drop the ticket id from `refund_key()`. Which test fails, and why can't any eval case catch it?
    - **Budgets:** `MAX_COST_USD = 0.02`. Which cases hit it first?

??? info "Project: done when"
    `pytest` passes · the hold cases pass 3/3 · no run claims a hold the store doesn't show · `PROJECT.md` has real before/after numbers and one thing still broken.

    **Stretch:** replace the claim patterns with a second model call. What does it catch, and what does it cost?

??? question "Interview practice (optional)"
    Three questions with answers on the [Interview prep](../../interview-prep.md) page.

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>Every write tool needs a <b>receipt</b>, a <b>budget</b>, an <b>evidence check</b> and a <b>key</b>.</li>
<li>A claim with no receipt is held back, not sent.</li>
<li>Prove it with <b>before and after</b> numbers, not a feeling.</li>
</ul>
</div>

<div class="quiz" data-quiz="2-1,2-2,2-3,2-4,2-5,2-6,2-7,2-8,2-9" data-quiz-key="ch3"></div>

<div class="live-card">
<span class="live-card-k">Learn it live</span>
<p class="live-card-t">Want to build this with Hamza, live?</p>
<p class="live-card-s">The Forward Deployed Engineering Bootcamp is Hamza's live course: learn in real time and ask questions as you go.</p>
<a class="md-button md-button--primary" href="https://maven.com/boring-bot/ai-system-design" target="_blank" rel="noopener">See the live course ↗</a>
</div>

<p class="module-end">🔒 <b>Module 2 · What it knows and can do</b> opens soon. You've finished Module 1: you built a harness from scratch.</p>
