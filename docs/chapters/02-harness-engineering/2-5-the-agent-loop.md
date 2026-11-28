---
title: "2.5 Step 3: the agent loop"
---

# 2.5 Step 3: the agent loop

<div class="clip" data-period="10" role="img" aria-label="The loop goes round: the model asks for a tool, the harness runs it and sends the result back, the messages list grows by two each round, until the model answers with end_turn.">
<svg viewBox="0 0 720 250" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">step 3 of 4 · the agent loop</text>
  <g class="pop" data-at="0.2"><rect x="40" y="70" width="110" height="56" rx="12" class="model"/><text x="95" y="103" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text></g>
  <g class="pop" data-at="0.4"><rect x="290" y="70" width="130" height="56" rx="12" class="box store"/><text x="355" y="96" class="mono-dark" text-anchor="middle">harness</text><text x="355" y="114" class="mono" text-anchor="middle">run_tool()</text></g>
  <path d="M150 88 L290 88" stroke="#111414" stroke-width="1.3" class="draw" data-at="1.0"/>
  <text x="220" y="80" class="mono" text-anchor="middle" data-at="1.1">tool_use</text>
  <circle cx="156" cy="88" r="5" class="bad travel" style="--dx: 128px" data-at="1.2"/>
  <path d="M290 110 L150 110" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="2.2"/>
  <text x="220" y="128" class="mono" text-anchor="middle" style="fill:#1D7581" data-at="2.3">tool_result</text>
  <text x="40" y="160" class="mono-dark" data-at="1.0">step 1 ✓</text>
  <text x="130" y="160" class="mono-dark" data-at="3.4">step 2 ✓</text>
  <text x="220" y="160" class="mono-dark" data-at="5.6">step 3 of max 8</text>
  <text x="480" y="58" class="mono" data-at="0.2">messages</text>
  <g class="pop" data-at="0.5"><rect x="480" y="68" width="200" height="18" rx="4" fill="#EEF4F3"/><text x="488" y="81" class="mono">user · the ticket</text></g>
  <g class="pop" data-at="1.3"><rect x="480" y="90" width="200" height="18" rx="4" fill="#FFE9E3"/><text x="488" y="103" class="mono">assistant · tool_use</text></g>
  <g class="pop" data-at="2.5"><rect x="480" y="112" width="200" height="18" rx="4" fill="#E4F1EF"/><text x="488" y="125" class="mono">user · tool_result</text></g>
  <g class="pop" data-at="3.6"><rect x="480" y="134" width="200" height="18" rx="4" fill="#FFE9E3"/><text x="488" y="147" class="mono">assistant · tool_use</text></g>
  <g class="pop" data-at="4.6"><rect x="480" y="156" width="200" height="18" rx="4" fill="#E4F1EF"/><text x="488" y="169" class="mono">user · tool_result</text></g>
  <g class="pop" data-at="5.8"><rect x="480" y="178" width="200" height="18" rx="4" fill="#FFE9E3"/><text x="488" y="191" class="mono">assistant · text</text></g>
  <g class="stamp" data-at="6.6"><rect x="40" y="186" width="250" height="40" rx="10" fill="#1D7581"/><text x="165" y="211" class="mono-dark" text-anchor="middle" style="fill:#fff">end_turn → the reply</text></g>
  <text x="696" y="230" class="mono" text-anchor="end" data-at="7.4">the whole list goes back every call</text>
</svg>
</div>

<span class="build-tag">Build step 3 of 4</span>

Now connect the tool and the context: send the conversation, run whatever tools the model asks for, send the results back, repeat until it answers. That loop is the heart of every agent, from this one to Claude Code. Step through it:

<div class="w" data-w="loop-1-5"></div>

When you pass `tools=`, the model either **answers** (`text` blocks, `stop_reason` `"end_turn"`) or **asks** (`tool_use` blocks with an `id`, `name` and `input`, `stop_reason` `"tool_use"`). You answer a request with a `tool_result` carrying the same `id`.

??? repo "Before you start"
    In your **awesome-engineering-course** folder, activate the environment and `cd chapters/02-harness-engineering` ([setup](../../setup.md)). Code: [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/starter/agent.py), [`system_prompt.md`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/system_prompt.md). The last part calls the model, so set your API key. Video: part of [Lesson 2.2](2-3-your-first-tool.md#watch).

## Build it

Replace the `raise NotImplementedError` in `run()`. The numbers match the widget:

1. **Append the whole response,** not just its text, or the next `tool_result` has nothing to answer.
2. **No tool calls means done.** Its text is the reply.
3. **Your harness runs the tool** with `run_tool`, so a bad call is an error, not a crash.
4. **All results go back in one message.**
5. **The `for` loop's `else`** runs only if nothing hit `break`: after `MAX_STEPS`, an honest handoff.

Finish by returning a `RunResult` (the starter's comments list the fields).

??? example "Show the solution"
    ```python
    messages = [{"role": "user", "content": format_ticket(ticket)}]
    tool_calls = []
    text, stopped = "", "max_steps"

    for step in range(1, MAX_STEPS + 1):
        response = llm.create(model=model, system=SYSTEM_PROMPT, tools=TOOLS, messages=messages)
        messages.append({"role": "assistant", "content": response.content})      # (1)

        if response.stop_reason == "refusal":
            text, stopped = "Sorry, I can't help with that request.", "refusal"
            break

        requested = [b for b in response.content if b.type == "tool_use"]
        if not requested:                                                         # (2)
            text, stopped = llm.text_of(response), "done"
            break

        results = []
        for call in requested:
            output, is_error = run_tool(call.name, call.input)                   # (3)
            tool_calls.append({"name": call.name, "input": call.input, "output": output, "is_error": is_error})
            results.append({"type": "tool_result", "tool_use_id": call.id, "content": output, "is_error": is_error})
        messages.append({"role": "user", "content": results})                     # (4)
    else:
        text = "I wasn't able to finish this one. A person from our support team will follow up with you."  # (5)
    ```

**Check it:** `pytest -k step3`. These tests use a scripted fake model, so they check your loop, not the model.

**Run it for real:**

```bash
python starter/agent.py --ticket T-01
python starter/agent.py --ticket T-04
python starter/agent.py --customer C-1001 "Where's my standing desk order?"
```

The last one gives no order id. Does it ask, guess, or pass the product name to `lookup_order`? You'll see exactly what it did in the next step.

<div class="quiz" data-quiz="1-5"></div>

[Next: 2.6 Step 4: record every step →](2-6-record-every-step.md){ .next-locked-target .md-button }
