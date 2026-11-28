---
title: "3.8 In production"
---

# 3.8 In production

<div class="clip" data-period="8" role="img" aria-label="Each piece you built maps to a production system: budgets to PreToolUse hooks, the evidence check to the Stop hook, keys to the payment provider, durable runs to a workflow engine.">
<svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">what you built → where it lives</text>
  <g class="pop" data-at="0.2"><rect x="40" y="50" width="200" height="34" rx="8" class="box"/><text x="56" y="72" class="mono-dark">Budget.blocks()</text></g>
  <g class="pop" data-at="0.5"><rect x="40" y="94" width="200" height="34" rx="8" class="box"/><text x="56" y="116" class="mono-dark">evidence check</text></g>
  <g class="pop" data-at="0.8"><rect x="40" y="138" width="200" height="34" rx="8" class="box"/><text x="56" y="160" class="mono-dark">refund_key()</text></g>
  <g class="pop" data-at="1.1"><rect x="40" y="182" width="200" height="34" rx="8" class="box"/><text x="56" y="204" class="mono-dark">messages + receipts</text></g>
  <path d="M240 67 L460 67 M240 111 L460 111 M240 155 L460 155 M240 199 L460 199" stroke="#111414" stroke-width="1.2" class="draw" data-at="1.8"/>
  <g class="pop" data-at="2.6"><rect x="460" y="50" width="230" height="34" rx="8" fill="#E4F1EF"/><text x="476" y="72" class="mono-dark" style="fill:#165E68">PreToolUse hook</text></g>
  <g class="pop" data-at="2.9"><rect x="460" y="94" width="230" height="34" rx="8" fill="#E4F1EF"/><text x="476" y="116" class="mono-dark" style="fill:#165E68">Stop hook</text></g>
  <g class="pop" data-at="3.2"><rect x="460" y="138" width="230" height="34" rx="8" fill="#E4F1EF"/><text x="476" y="160" class="mono-dark" style="fill:#165E68">Idempotency-Key header</text></g>
  <g class="pop" data-at="3.5"><rect x="460" y="182" width="230" height="34" rx="8" fill="#E4F1EF"/><text x="476" y="204" class="mono-dark" style="fill:#165E68">durable workflow state</text></g>
</svg>
</div>

Nothing here is a course invention. Match each piece to its production home:

<div class="w" data-w="match-2-8"></div>

- **Idempotency keys:** payment providers like Stripe accept an `Idempotency-Key` header and return the first result for a repeated key.
- **Model-call retries:** the Anthropic SDK already retries rate limits and server errors (`max_retries`). Tool writes are your job.
- **Claude Code hooks:** `PreToolUse` can refuse a call; a `Stop` hook can send the agent back to work, e.g. until the tests pass.
- **The evaluator pattern:** Anthropic's [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) calls it evaluator-optimizer. Yours is a strict, code-only version. A model grader comes in [Chapter 9](../09-evals-for-agents.md).
- **Crashes:** keys built from the ticket make re-running safe; workflow engines like Temporal save each step so a run resumes instead of repeating.

**Before giving an agent any write tool, ask: what happens if this runs twice?**

<div class="quiz" data-quiz="2-8"></div>

[Next: 3.9 Exercises and project →](3-9-exercises-and-project.md){ .next-locked-target .md-button }
