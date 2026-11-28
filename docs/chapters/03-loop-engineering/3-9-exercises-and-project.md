---
title: "3.9 Exercises and project"
---

# 3.9 Exercises and project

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

Ticket T-06 asks to **hold a delivery**. The store has `store.hold_delivery()` and `shared/tools.py` has its definition. Make it as safe as refunds, then prove it. Track it here (saved in your browser):

<div class="w" data-w="checklist-2-9"></div>

??? info "Exercise details"
    - **Evidence check:** delete the `follow_up` pattern and run `python run_evals.py --runs 3`. Which case shows it?
    - **Rewrites:** `MAX_REWRITES = 0`. How many more hand-offs? Worth one extra call?
    - **Retries:** `RETRY_DELAYS = ()` and run T-02 with `--fault timeout_after_commit`. Who cleans up?
    - **The key:** drop the ticket id from `refund_key()`. Which real case breaks?
    - **Budgets:** `MAX_COST_USD = 0.02`. Which cases hit it first?

??? info "Project: done when"
    `pytest` passes · the hold cases pass 3/3 · no run claims a hold the store doesn't show · `PROJECT.md` has real before/after numbers, your answer on keys, and one thing still broken.

    **Stretch:** replace the claim patterns with a second model call. What does it catch that patterns miss, and what does it cost per ticket?

??? question "Interview practice (optional)"
    Three questions with full answers are on the [Interview prep](../../interview-prep.md) page: overclaimed refunds, retrying a timed-out payment, and when a loop should stop.

**Next chapter: [3. Context Engineering](../04-context-engineering.md).** The help search still returns last year's 60-day policy next to this year's 30-day one.
