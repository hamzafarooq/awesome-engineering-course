---
title: "2.8 In production"
---

# 2.8 In production

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Match each piece you built to its version in Claude Code, and know what a library does and doesn't do for you.</p>
<span class="outcome-meta">1 min video · 3 min try it · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-2-8-poster.jpg">
  <source src="../../assets/video/clip-2-8.mp4" type="video/mp4">
</video>
</div>

<div class="w" data-w="match-1-8"></div>

??? example "The SDK's tool runner runs the loop for you"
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

??? info "What changes at scale"
    | At small scale | At production scale |
    |---|---|
    | One process, one ticket at a time | Many conversations at once, inside a web service or queue worker |
    | History in a Python list | History stored per conversation, so a restart doesn't lose it |
    | Traces in local files | Traces sent to a tracing backend (Chapter 10) |
    | Evals run by hand | Evals run on every change, in CI (Chapter 9) |
    | One model hard-coded | The model is a setting (`AGENT_MODEL`), chosen by evals and cost |

    Claude Code also has **sub-agents**, with their own context and tools: you build those in Chapter 7.

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>A library saves you <b>the loop</b>, not the engineering.</li>
<li><code>system_prompt.md</code> is your <b>CLAUDE.md</b>.</li>
<li>A rule that must always hold belongs in a <b>hook</b>, in code.</li>
</ul>
</div>

<div class="quiz" data-quiz="1-8"></div>

[Next: 2.9 Exercises and project →](2-9-exercises-and-project.md){ .next-locked-target .md-button }
