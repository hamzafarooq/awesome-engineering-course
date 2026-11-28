---
title: "2.6 Step 4: record every step"
---

# 2.6 Step 4: record every step

<div class="video-block" id="watch" markdown>
<div class="card-label">Watch first · Lesson 2.3 · 6 min 8 s</div>

<video controls preload="metadata" poster="../../assets/video/lesson-2-3-poster.jpg">
  <source src="../../assets/video/lesson-2-3.mp4" type="video/mp4">
</video>

<p class="video-note">Lesson 2.3, Record every step, and measure it, covers sections 2.6, 2.7 and 2.8. Draft: the voice is a placeholder until the final recording.</p>
</div>

<span class="build-tag">Build step 4 of 4</span>

What did the agent actually do with "Where's my standing desk order?" Right now you only see the final reply. A **trace** is a record of every step in one run. Each step is a **span**: a named piece of work with a start, an end and some attributes (tokens, cost, input, output). Spans nest under the run. Explore one:

<div class="w" data-w="trace-1-6"></div>

The whole story is there: the model passed a product name as an order id, read the error, switched to `check_stock`, and answered on the third call. The error handling from step 1 worked, and it cost a whole extra round.

??? repo "Before you start"
    In your **awesome-engineering-course** folder, activate the environment and `cd chapters/02-harness-engineering` ([setup](../../setup.md)). Code: [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/starter/agent.py), [`shared/trace.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/shared/trace.py).

## Build it

[`shared/trace.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/shared/trace.py) gives you `Tracer`. Each span becomes one line of JSON in `traces/<trace_id>.jsonl`, with OpenTelemetry field names, so Chapter 10 can send them to a real tracing tool.

1. Create `tracer = Tracer("support-agent", {...})` at the top of `run()`.
2. Wrap the model call in a `"model"` span with its tokens and cost.
3. Wrap each tool call in a `"tool"` span with its output and `is_error`.
4. Call `tracer.finish(stopped_because=stopped, steps=step)`, and put `tracer.trace_id` and `tracer.total("cost_usd")` in the `RunResult`.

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

**Check it:** `pytest -k step4`, then `pytest` for all four steps.

**Read your own trace:**

```bash
python starter/agent.py --customer C-1001 "Where's my standing desk order?"
python -m shared.trace traces/<trace_id>.jsonl
```

<div class="quiz" data-quiz="1-6"></div>

[Next: 2.7 Measure it →](2-7-measure-it.md){ .next-locked-target .md-button }
