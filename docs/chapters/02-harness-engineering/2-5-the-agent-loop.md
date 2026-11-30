---
title: "2.5 Step 3: the agent loop"
---

# 2.5 Step 3: the agent loop

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Write the loop that calls the model, runs the tools it asks for, and stops with an answer or an honest handoff.</p>
<span class="outcome-meta">2 min video · 25 min build · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-2-5-poster.jpg">
  <source src="../../assets/video/clip-2-5.mp4" type="video/mp4">
</video>
</div>

<span class="build-tag">Build step 3 of 4</span>

<div class="w" data-w="loop-1-5"></div>

??? repo "Before you start"
    In your **awesome-engineering-course** folder, activate the environment (`source .venv/bin/activate`, Windows: `.venv\Scripts\Activate.ps1`) and `cd chapters/02-harness-engineering`. New here? [Set up your computer](../../setup.md). You edit [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/starter/agent.py); stuck? [`solution/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/solution/agent.py).

Replace the `raise NotImplementedError` in `run()`. The numbers match the widget:

1. Append the **whole response**.
2. No tool calls means **done**.
3. Run each tool with `run_tool`.
4. Send **all results in one message**.
5. After `MAX_STEPS`, an **honest handoff**.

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

**Check it:** `pytest -k step3` (a fake model, so no key needed). Then run it for real:

```bash
python starter/agent.py --ticket T-01
python starter/agent.py --customer C-1001 "Where's my standing desk order?"
```

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>No <code>tool_use</code> blocks means the model is <b>done</b>.</li>
<li>Append the <b>whole response</b>, or the API rejects the next call.</li>
<li>Out of steps? Hand off <b>honestly</b>.</li>
</ul>
</div>

<div class="quiz" data-quiz="1-5"></div>

[Next: 2.6 Step 4: record every step →](2-6-record-every-step.md){ .next-locked-target .md-button }
