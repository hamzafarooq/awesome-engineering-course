---
title: Interview prep
description: Optional practice questions for AI engineering interviews, mapped to the course chapters.
---

# Interview prep

This page is optional. The course teaches you to build agents; if you're also preparing for AI engineer or forward deployed engineer interviews, these questions test the same ideas. Practise out loud, two minutes each, then open the notes.

For hundreds more questions with full rubrics, see [FDEBench](https://fdebench.ai).

## Chapter 1: Harness Engineering

??? question "What is an agent harness, and what does it add over a well-engineered single prompt?"
    **What a strong answer covers:** the harness is everything around the model, in three parts: the context it sees on each call (system prompt, user message, tool descriptions, conversation, tool results), the tools it can ask for, and the loop that runs them, sets limits and keeps records. A prompt can only produce text from what's in it; a harness lets the model act and iterate, adds control (limits, validation, error handling, permissions in code) and adds evidence (traces, evals). It costs more calls per task, so it's worth it when the task needs live data or actions. Full rubric on [FDEBench](https://fdebench.ai/q/what-is-an-agent-harness-and-what-specifically-does-it-add-o-bank-134.html).

??? question "Two teams use the same model on the same task. One gets much better results. How do you find out why?"
    **What a strong answer covers:** hold the model fixed and compare the harnesses block by block; run both on the same eval set several times and compare pass^k; read failing traces side by side to find where they diverge; change one block at a time to find which difference matters.

??? question "Where should today's date and the user's id go: the system prompt or the user message?"
    **What a strong answer covers:** anything that changes per request goes in the message, so the stable system prompt can be cached. The model has no clock, so the date must be supplied. The user id should come from the authenticated session, and tools should use that value rather than one the model types.

??? question "A tool call fails. Should the harness raise an exception or send the error to the model?"
    **What a strong answer covers:** send it to the model, marked as an error, with a message that says what valid input looks like, so it can recover. Stop the run only for failures the model can't fix. Track the tool error rate in traces.

??? question "Walk me through the request path for a conversational AI product serving hundreds of millions of users."
    **What a strong answer covers:** client to gateway (auth, rate limits), to the service that builds context (history, retrieval, tools), to model serving, and back as a stream; where state lives; which parts need special infrastructure; where you measure latency, tokens and cost. Full rubric on [FDEBench](https://fdebench.ai/q/walk-me-through-the-request-path-for-a-conversational-ai-pro-bank-116.html).

## Chapter 2: Loop Engineering

??? question "Your agent told a customer their refund was issued, but no refund was made. How do you stop that from happening again?"
    **What a strong answer covers:** the loop trusted the model's final message. Make every write return a receipt from the system that did it; check the reply's claims against the receipts before sending, in code, with one rewrite and then a hand-off; measure the mismatch rate with evals over several runs, using a check that's separate from the one in the agent; read the traces of failures to find missed wordings. A stronger system prompt alone isn't a fix.

??? question "A tool call to the payment service times out. Should the agent retry?"
    **What a strong answer covers:** a timeout doesn't say whether the action happened. Retry only if a repeat is harmless: send an idempotency key so the provider returns the first result instead of acting twice. Retry passing failures (timeouts, outages, rate limits) with backoff and a limit; never retry lasting ones (bad input, a policy refusal). Retries belong in the harness, not to the model, so block the model from repeating the action itself. If the outcome is still unknown, hand off rather than guess.

??? question "How do you decide when an agent loop should stop?"
    **What a strong answer covers:** the model proposes stopping, and code confirms it: the work is done (receipts back every claim) or a budget is spent (steps, cost, repeated actions), in which case the agent hands off honestly instead of giving a partial answer. Set budgets from measured costs per task. Track why runs stop (done, budget, check failed) in traces, and watch for loops that end in hand-offs too often.

*Questions for the other chapters are added as each chapter is published.*
