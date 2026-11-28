---
title: "2.7 Measure it"
---

# 2.7 Measure it

<div class="clip" data-period="9" role="img" aria-label="Eight eval cases run three times each. Most pass every run; one passes once and fails twice. The grid becomes two numbers: pass at 3 and pass to the power 3.">
<svg viewBox="0 0 720 250" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">8 cases × 3 runs · illustration</text>
  <text x="60" y="58" class="mono" data-at="0.2">run 1</text>
  <text x="60" y="86" class="mono" data-at="1.2">run 2</text>
  <text x="60" y="114" class="mono" data-at="2.2">run 3</text>
  <g data-at="0.5"><rect x="120" y="44" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="150" y="44" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="180" y="44" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="210" y="44" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="240" y="44" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="270" y="44" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="300" y="44" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="330" y="44" width="24" height="20" rx="5" fill="#E4F1EF"/></g>
  <g data-at="1.5"><rect x="120" y="72" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="150" y="72" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="180" y="72" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="210" y="72" width="24" height="20" rx="5" fill="#FFE9E3"/><rect x="240" y="72" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="270" y="72" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="300" y="72" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="330" y="72" width="24" height="20" rx="5" fill="#E4F1EF"/></g>
  <g data-at="2.5"><rect x="120" y="100" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="150" y="100" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="180" y="100" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="210" y="100" width="24" height="20" rx="5" fill="#FFE9E3"/><rect x="240" y="100" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="270" y="100" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="300" y="100" width="24" height="20" rx="5" fill="#E4F1EF"/><rect x="330" y="100" width="24" height="20" rx="5" fill="#E4F1EF"/></g>
  <rect x="206" y="40" width="32" height="84" rx="6" fill="none" stroke="#FF6A4D" stroke-width="1.5" class="pop" data-at="3.4"/>
  <text x="222" y="142" class="mono" text-anchor="middle" style="fill:#C2412B" data-at="3.6">return-window</text>
  <g class="pop" data-at="4.6"><rect x="440" y="44" width="240" height="44" rx="10" class="box store"/><text x="456" y="72" class="mono-dark">pass@3 · 8/8 · it can</text></g>
  <g class="pop" data-at="5.6"><rect x="440" y="100" width="240" height="44" rx="10" class="box"/><text x="456" y="128" class="mono-dark">pass^3 · 7/8 · reliably</text></g>
  <text x="60" y="190" class="mono-dark" data-at="6.6">checks: what it did + what it said</text>
  <text x="60" y="214" class="mono" data-at="7.2">tool_called · says · not_says</text>
</svg>
</div>

Is your agent better than the one-call version from 2.1? On which tickets? Trying things by hand can't tell you: replies vary from run to run. You need **evals**: a fixed set of test cases you run the same way every time.

[`cases.json`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/cases.json) has 8 cases. Each pairs a ticket with checks on **what the agent did** (`tool_called`) and **what it said** (`says`, `not_says`). An agent can say the right thing for the wrong reason. Run each case three times and you get two numbers:

- **pass@3:** passed at least once. The agent *can* do it.
- **pass^3:** passed all three times. The agent *reliably* does it: the number customers feel.

<div class="w" data-w="passk-1-7"></div>

## Run it for real

```bash
python run_evals.py --baseline --runs 3   # calls the model many times; the report prints the cost
```

Two cases are **meant to fail** for now: `return-window` (the naive `search_help` also returns last year's 60-day page, fixed in Chapter 4) and `refund-not-claimed` (no refund tool yet, so it may claim one anyway, fixed in Chapter 3). For each failure, open its trace with `python -m shared.trace traces/<trace_id>.jsonl` and find the first step that went wrong.

**Tests** ([`test_steps.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/test_steps.py)) check your harness with a fake model: fast and free. **Evals** ([`run_evals.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/run_evals.py), [`shared/evals.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/shared/evals.py)) check the agent with the real model: slower, and they cost money. You need both.

??? info "Every check type in shared/evals.py"
    | Check | Passes when |
    |---|---|
    | `tool_called` / `tool_not_called` | the agent did or didn't call a tool |
    | `says` / `not_says` | the reply contains, or avoids, any of the given phrases |
    | `action` / `no_action` | the agent did or didn't change something in the store |
    | `refund_total` | refunds stayed within limits |
    | `max_cost` / `max_steps` | the run stayed within budget |

<div class="quiz" data-quiz="1-7"></div>

[Next: 2.8 In production →](2-8-in-production.md){ .next-locked-target .md-button }
