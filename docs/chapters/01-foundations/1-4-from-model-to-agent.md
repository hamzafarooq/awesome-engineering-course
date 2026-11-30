---
title: "1.4 From model to agent: tools"
---

# 1.4 From model to agent: tools

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Give a model its first tool, and trace the messages from question to answer.</p>
<span class="outcome-meta">2.5 min video · 3 min try it · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-1-4-poster.jpg">
  <source src="../../assets/video/clip-1-4.mp4" type="video/mp4">
</video>
</div>

The model asks. Your code acts. Step through it and watch the messages list grow.

<div class="w" data-w="handshake-0-4"></div>

??? example "The tool in tool_by_hand.py: a function, plus a description the model reads"
    ```python
    def get_current_time(timezone: str) -> str:
        now = datetime.now(ZoneInfo(timezone))
        return now.strftime("%A %d %B %Y, %H:%M")

    get_current_time_tool = {
        "name": "get_current_time",
        "description": (
            "Get the current date and time in a time zone. Use an IANA time zone name, "
            "for example Asia/Tokyo, Europe/London or America/New_York."
        ),
        "input_schema": {
            "type": "object",
            "properties": {"timezone": {"type": "string", "description": "IANA time zone name"}},
            "required": ["timezone"],
        },
    }
    ```

??? repo "Run it for real (needs your API key)"
    From your **awesome-engineering-course** folder, with the environment active and your API key set ([setup](../../setup.md)):

    ```bash
    python chapters/01-foundations/tool_by_hand.py
    python chapters/01-foundations/tool_by_hand.py "Who wrote Pride and Prejudice?"
    ```

    Code: [`tool_by_hand.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/tool_by_hand.py).

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>The model sees only the tool's <b>name, description and input schema</b>. Never the code.</li>
<li>One tool question takes <b>two model calls</b>: one to ask, one to answer from the result.</li>
<li>An <b>agent</b> is a model doing this in a loop, and your code decides whether each tool runs.</li>
</ul>
</div>

<div class="quiz" data-quiz="0-4"></div>

[Next: 1.5 What is a harness? →](1-5-what-is-a-harness.md){ .next-locked-target .md-button }
