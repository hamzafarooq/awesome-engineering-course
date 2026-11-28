---
title: "2.8 In production"
---

# 2.8 In production

<div class="clip" data-period="9" role="img" aria-label="Each piece you built is matched to its Claude Code version: system_prompt.md to CLAUDE.md, TOOLS to built-in tools and MCP, MAX_STEPS to turn limits, traces to the session transcript.">
<svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">what you built → claude code</text>
  <text x="40" y="58" class="mono" data-at="0.1">your harness</text>
  <text x="680" y="58" class="mono" text-anchor="end" data-at="0.1">in production</text>
  <g class="pop" data-at="0.3"><rect x="40" y="70" width="200" height="30" rx="8" class="box"/><text x="56" y="90" class="mono-dark">system_prompt.md</text></g>
  <g class="pop" data-at="0.5"><rect x="40" y="110" width="200" height="30" rx="8" class="box"/><text x="56" y="130" class="mono-dark">TOOLS + run_tool</text></g>
  <g class="pop" data-at="0.7"><rect x="40" y="150" width="200" height="30" rx="8" class="box"/><text x="56" y="170" class="mono-dark">MAX_STEPS</text></g>
  <g class="pop" data-at="0.9"><rect x="40" y="190" width="200" height="30" rx="8" class="box"/><text x="56" y="210" class="mono-dark">traces/*.jsonl</text></g>
  <path d="M240 85 L480 85" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="1.6"/>
  <g class="pop" data-at="2.2"><rect x="480" y="70" width="200" height="30" rx="8" class="box store"/><text x="496" y="90" class="mono-dark" style="fill:#165E68">CLAUDE.md</text></g>
  <path d="M240 125 L480 125" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="3.0"/>
  <g class="pop" data-at="3.6"><rect x="480" y="110" width="200" height="30" rx="8" class="box store"/><text x="496" y="130" class="mono-dark" style="fill:#165E68">built-in tools + MCP</text></g>
  <path d="M240 165 L480 165" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="4.4"/>
  <g class="pop" data-at="5.0"><rect x="480" y="150" width="200" height="30" rx="8" class="box store"/><text x="496" y="170" class="mono-dark" style="fill:#165E68">turn limits</text></g>
  <path d="M240 205 L480 205" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="5.8"/>
  <g class="pop" data-at="6.4"><rect x="480" y="190" width="200" height="30" rx="8" class="box store"/><text x="496" y="210" class="mono-dark" style="fill:#165E68">session transcript</text></g>
  <text x="360" y="234" class="mono" text-anchor="middle" data-at="7.2">bigger, not different</text>
</svg>
</div>

You wrote the loop by hand so you'd understand every part. In production a library often runs it for you. The Anthropic Python SDK's **tool runner** does the ask, run, send-back cycle from step 3:

```python
import json
import anthropic
from anthropic import beta_tool
from shared import store

client = anthropic.Anthropic()

@beta_tool
def lookup_order(order_id: str) -> str:
    """Look up one order by its order id (looks like ORD-12345)."""
    return json.dumps(store.get_order(order_id), default=str)

runner = client.beta.messages.tool_runner(
    model="claude-opus-5-5", max_tokens=16000,
    tools=[lookup_order], messages=[{"role": "user", "content": "Where is ORD-10421?"}],
)
final = runner.until_done()
```

A library saves you the loop. You still own the tool descriptions, the context, the limits, the records and the evals.

**Claude Code is a harness** around the same kind of model. Every piece you built has a production version in it. Match them:

<div class="w" data-w="match-1-8"></div>

??? info "What changes at scale"
    | At small scale | At production scale |
    |---|---|
    | One process, one ticket at a time | Many conversations at once, inside a web service or queue worker |
    | History in a Python list | History stored per conversation, so a restart doesn't lose it |
    | Traces in local files | Traces sent to a tracing backend (Chapter 10) |
    | Evals run by hand | Evals run on every change, in CI (Chapter 9) |
    | One model hard-coded | The model is a setting (`AGENT_MODEL`), chosen by evals and cost |

    Claude Code also has **sub-agents**, with their own context and tools: you build those in Chapter 7.

<div class="quiz" data-quiz="1-8"></div>

[Next: 2.9 Exercises and project →](2-9-exercises-and-project.md){ .next-locked-target .md-button }
