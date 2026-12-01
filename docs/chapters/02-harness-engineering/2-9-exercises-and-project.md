---
title: "2.9 Exercises and project"
---

# 2.9 Exercises and project

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Add a <code>list_my_orders</code> tool and prove with evals and traces that it helps.</p>
<span class="outcome-meta">About 45 min build · chapter quiz (9 questions)</span>
</div>

<div class="clip" data-period="7" role="img" aria-label="A checklist ticks off: list_my_orders tool, customer id from the ticket, three eval cases, a test, before and after evals, then PROJECT.md is pushed to GitHub.">
<svg viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">project · add a tool, prove it helps</text>
  <text x="40" y="66" class="mono-dark" data-at="0.3">✓ list_my_orders</text>
  <text x="40" y="94" class="mono-dark" data-at="0.8">✓ customer id from the ticket</text>
  <text x="40" y="122" class="mono-dark" data-at="1.3">✓ 3 eval cases</text>
  <text x="40" y="150" class="mono-dark" data-at="1.8">✓ can't list someone else's</text>
  <text x="40" y="178" class="mono-dark" data-at="2.3">✓ evals before + after</text>
  <g class="pop" data-at="3.2"><rect x="420" y="60" width="260" height="110" rx="12" fill="#111414"/><text x="440" y="92" class="mono" style="fill:#8A9494">$ git push</text><text x="440" y="120" class="mono" style="fill:#6FD3C3">PROJECT.md</text><text x="440" y="144" class="mono" style="fill:#E8ECEA">pass^3: before → after</text></g>
</svg>
</div>

<div class="w" data-w="checklist-1-9"></div>

## Project: add a tool, prove it helps

Customers ask "What did I order last week?" with no order id. Tick off the checklist above as you go.

**Done when** `pytest` passes, the new cases pass 3/3, and the other-customer case never leaks.

**Stretch:** rerun with `AGENT_MODEL=claude-sonnet-5-5` and `claude-haiku-5-5`. Would you ship the cheaper one?

??? info "Exercise details (5 to 10 minutes each)"
    - **System prompt.** Delete "Look things up before you answer" from `system_prompt.md` and run `python run_evals.py --runs 3`. Which cases change? Put it back.
    - **Tools.** Make the `lookup_order` description vague ("Gets order info") and run the evals again. Then run `python starter/agent.py --customer C-1001 "Where's my standing desk order?"` and read the trace. Does the model misuse the tool more often?
    - **Context.** Remove the date from `format_ticket` and run `python starter/agent.py --customer C-1006 "Is my order ORD-10427 late?"`. What does the agent assume about today?
    - **Limits.** Set `MAX_STEPS = 1` and run ticket T-01. What does the customer see? Is that acceptable?
    - **Records.** Run the full eval suite and add up the cost from the report. What would 1,200 tickets a week cost? How close is that to the estimate in 2.2?

??? repo "Code for this section"
    [`starter/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/02-harness-engineering/starter/) · [`cases.json`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/cases.json) · [`test_steps.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/test_steps.py)

??? question "Interview practice (optional)"
    Three questions with full answers are on the [Interview prep](../../interview-prep.md) page: what a harness adds over a single prompt, comparing two teams' harnesses, and whether a failing tool should raise or report. Full rubric for the first on [FDEBench](https://fdebench.ai/q/what-is-an-agent-harness-and-what-specifically-does-it-add-o-bank-134.html).

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>Change <b>one part</b> of the harness, then measure.</li>
<li>Customer ids come from <b>your system</b>, never the model.</li>
<li>Prove a change with <b>before and after evals</b>.</li>
</ul>
</div>

<div class="quiz" data-quiz="1-1,1-2,1-3,1-4,1-5,1-6,1-7,1-8,1-9" data-quiz-key="ch2"></div>

<div class="live-card">
<span class="live-card-k">Learn it live</span>
<p class="live-card-t">Want to build this with Hamza, live?</p>
<p class="live-card-s">The Forward Deployed Engineering Bootcamp is Hamza's live course: learn in real time and ask questions as you go.</p>
<a class="md-button md-button--primary" href="https://maven.com/boring-bot/ai-system-design" target="_blank" rel="noopener">See the live course ↗</a>
</div>

[Next chapter: 3. Loop Engineering →](../03-loop-engineering/index.md){ .next-locked-target .md-button }
