---
title: "2.6 Step 4: record every step"
---

# 2.6 Step 4: record every step

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Trace every model and tool call with its tokens and cost, and read a trace to see what the agent did.</p>
<span class="outcome-meta">2 min video · 15 min build · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-2-6-poster.jpg">
  <source src="../../assets/video/clip-2-6.mp4" type="video/mp4">
</video>
</div>

<span class="build-tag">Build step 4 of 4</span>

<div class="w" data-w="trace-1-6"></div>

??? repo "Before you start"
    In your **awesome-engineering-course** folder, activate the environment (`source .venv/bin/activate`, Windows: `.venv\Scripts\Activate.ps1`) and `cd chapters/02-harness-engineering`. New here? [Set up your computer](../../setup.md). You edit [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/starter/agent.py); stuck? [`solution/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/solution/agent.py).

Wrap each model call and tool call in a span with [`shared/trace.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/shared/trace.py).

??? example "Show the solution"
    ```python
    tracer = Tracer("support-agent", {"ticket": ticket.get("id"), "customer_id": ticket.get("customer_id")})
    ...
    with tracer.span("model call", kind="model") as span:
        response = llm.create(model=model, system=SYSTEM_PROMPT, tools=TOOLS, messages=messages)
        span.update(model=response.model, stop_reason=response.stop_reason,
                    input_tokens=response.usage.input_tokens,
                    output_tokens=response.usage.output_tokens,
                    cost_usd=llm.cost_usd(response.usage, response.model))
    ...
    with tracer.span(call.name, kind="tool", input=call.input) as span:
        output, is_error = run_tool(call.name, call.input)
        span.update(output=output[:2000], is_error=is_error)
    ...
    tracer.finish(stopped_because=stopped, steps=step)
    ```

**Check it:** `pytest -k step4`, then `pytest`. Read your own trace:

```bash
python -m shared.trace traces/<trace_id>.jsonl
```

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>A <b>span</b> is one step: start, end, attributes.</li>
<li>Run cost is the <b>sum of the model spans</b>.</li>
<li>The trace shows the <b>extra round</b> a bad tool call cost.</li>
</ul>
</div>

<div class="quiz" data-quiz="1-6"></div>

[Next: 2.7 Measure it →](2-7-measure-it.md){ .next-locked-target .md-button }
