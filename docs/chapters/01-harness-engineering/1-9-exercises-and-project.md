---
title: "1.9 Exercises and project"
---

# 1.9 Exercises and project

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

Each exercise changes one part of the harness, so you see what that part does. The project adds a tool and proves it helps. Track it here (saved in your browser):

<div class="w" data-w="checklist-1-9"></div>

??? repo "Code for this section"
    In your **awesome-engineering-course** folder, activate the environment and `cd chapters/01-harness-engineering` ([setup](../../setup.md)). Code: [`starter/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/01-harness-engineering/starter/), [`cases.json`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-harness-engineering/cases.json), [`test_steps.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-harness-engineering/test_steps.py).

??? info "Exercise details (5 to 10 minutes each)"
    - **System prompt.** Delete "Look things up before you answer" from `system_prompt.md` and run `python run_evals.py --runs 3`. Which cases change? Put it back.
    - **Tools.** Make the `lookup_order` description vague ("Gets order info") and run the evals again. Then run `python starter/agent.py --customer C-1001 "Where's my standing desk order?"` and read the trace. Does the model misuse the tool more often?
    - **Context.** Remove the date from `format_ticket` and ask "Is my order ORD-10427 late?". What does the agent assume about today?
    - **Limits.** Set `MAX_STEPS = 1` and run ticket T-01. What does the customer see? Is that acceptable?
    - **Records.** Run the full eval suite and add up the cost from the report. What would 1,200 tickets a week cost? How close is that to the estimate in 1.2?

??? info "Project: add a tool, prove it helps"
    Customers ask "What did I order last week?" without an order id. The agent can't answer that today.

    **Build**

    1. Add a `list_my_orders` tool that returns the orders of **the customer in the current ticket only**. The customer id comes from the ticket, not from the model's input. Think about why before Chapter 7.
    2. Add it to `TOOLS` and `FUNCTIONS`, and say in `system_prompt.md` when to use it.
    3. Add three eval cases to `cases.json`: one where the tool should be used, one where it shouldn't, and one where a customer asks about someone else's orders.
    4. Add a test to `test_steps.py`, using the fake model, that a customer can't list another customer's orders.

    **Prove**

    5. Run `python run_evals.py --baseline --runs 3` before and after your change.
    6. Open one trace from each run and find the step where the new tool changed the outcome.

    **Write it up** in `PROJECT.md`, one page: pass@3 and pass^3 before and after, cost per ticket from your traces, the trace you read, and one thing that still fails (and which part of the harness you think causes it).

    **Done when:** `pytest` passes, your new cases pass 3 out of 3, the other-customer case never leaks an order, and `PROJECT.md` has real numbers from your runs.

    **Stretch:** run the suite with `AGENT_MODEL=claude-sonnet-5-5` and `AGENT_MODEL=claude-haiku-5-5`. Which cases change? What happens to cost per ticket? Would you ship the cheaper model, and what would you watch if you did?

??? question "Interview practice (optional)"
    Three questions with full answers are on the [Interview prep](../../interview-prep.md) page: what a harness adds over a single prompt, comparing two teams' harnesses, and whether a failing tool should raise or report. Full rubric for the first on [FDEBench](https://fdebench.ai/q/what-is-an-agent-harness-and-what-specifically-does-it-add-o-bank-134.html).

**Next chapter: [2. Loop Engineering](../02-loop-engineering/index.md).** You give the agent its first tool that moves money. It tells a customer their refund didn't go through, while the store's records show $89 went out.
