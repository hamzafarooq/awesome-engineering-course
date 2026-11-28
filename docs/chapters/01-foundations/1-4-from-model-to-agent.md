---
title: "1.4 From model to agent: tools"
---

# 1.4 From model to agent: tools

<div class="clip" data-period="10" role="img" aria-label="Your code sends the question and a tool description. The model asks for get_current_time. Your code runs the function and sends the result back. The model answers from the real time. Two model calls.">
<svg viewBox="0 0 720 290" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">1.4 · the tool handshake</text>
  <g class="pop" data-at="0.2"><rect x="40" y="44" width="150" height="38" rx="10" class="box store"/><text x="115" y="68" class="mono-dark" text-anchor="middle">your code</text></g>
  <g class="pop" data-at="0.3"><rect x="530" y="44" width="150" height="38" rx="10" class="model"/><text x="605" y="68" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text></g>
  <line x1="115" y1="82" x2="115" y2="270" stroke="#CDD1CE" stroke-dasharray="4 4" data-at="0.4"/>
  <line x1="605" y1="82" x2="605" y2="270" stroke="#CDD1CE" stroke-dasharray="4 4" data-at="0.4"/>
  <g data-at="0.9"><line x1="120" y1="112" x2="596" y2="112" stroke="#111414" stroke-width="1.3"/><path d="M596 107 L604 112 L596 117" fill="none" stroke="#111414" stroke-width="1.3"/><text x="360" y="104" class="mono" text-anchor="middle">1 · question + tool description</text></g>
  <g data-at="2.1"><line x1="124" y1="152" x2="600" y2="152" stroke="#FF6A4D" stroke-width="1.3"/><path d="M128 147 L120 152 L128 157" fill="none" stroke="#FF6A4D" stroke-width="1.3"/><text x="360" y="144" class="mono-dark" text-anchor="middle" style="fill:#C2412B">2 · please run get_current_time("Asia/Tokyo")</text></g>
  <g class="pop" data-at="3.3"><rect x="40" y="170" width="250" height="34" rx="8" fill="#E4F1EF"/><text x="56" y="192" class="mono-dark" style="fill:#165E68">3 · runs the python function</text></g>
  <g data-at="4.4"><line x1="120" y1="230" x2="596" y2="230" stroke="#1D7581" stroke-width="1.3"/><path d="M596 225 L604 230 L596 235" fill="none" stroke="#1D7581" stroke-width="1.3"/><text x="360" y="222" class="mono" text-anchor="middle" style="fill:#1D7581">4 · conversation + the real time</text></g>
  <g data-at="5.5"><line x1="124" y1="262" x2="600" y2="262" stroke="#FF6A4D" stroke-width="1.3"/><path d="M128 257 L120 262 L128 267" fill="none" stroke="#FF6A4D" stroke-width="1.3"/><text x="360" y="254" class="mono" text-anchor="middle">5 · the answer, written from that time</text></g>
  <g class="stamp" data-at="6.6"><rect x="390" y="174" width="140" height="30" rx="8" fill="#111414"/><text x="460" y="194" class="mono" text-anchor="middle" style="fill:#fff">2 model calls</text></g>
</svg>
</div>

In 1.2 the model couldn't tell you the date. Python can, in one line. So how does the model use that line? With a **tool**: an ordinary function in your code, plus a short description written for the model.

From [`tool_by_hand.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/tool_by_hand.py), the function:

```python
def get_current_time(timezone: str) -> str:
    now = datetime.now(ZoneInfo(timezone))
    return now.strftime("%A %d %B %Y, %H:%M")
```

And the description the model reads, with a **name**, a **description** and an **input schema** (what the tool needs):

```python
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

The model only ever sees the description. It can't run anything. It **asks**; **your code acts**. Think of a friend on the phone with no watch: they ask you to check yours. Your code is the one holding the phone.

Step through it and watch the messages list grow:

<div class="w" data-w="handshake-0-4"></div>

An **agent** is a model doing this in a loop: decide, ask for a tool, look at the result, decide again, until the job is done. Each time it asks, **your code decides whether and how to run the tool**. For a tool that moves money, that's the only thing between a confused model and a real mistake.

??? repo "Run it for real (needs your API key)"
    From your **awesome-engineering-course** folder, with the environment active (`source .venv/bin/activate`, Windows: `.venv\Scripts\Activate.ps1`) and your API key set ([setup](../../setup.md)):

    ```bash
    python chapters/01-foundations/tool_by_hand.py
    python chapters/01-foundations/tool_by_hand.py "Is it morning or evening in New York right now?"
    python chapters/01-foundations/tool_by_hand.py "Who wrote Pride and Prejudice?"
    ```

    Code: [`tool_by_hand.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/tool_by_hand.py). Example output (your time will differ):

    ```text
    You asked: What time is it in Tokyo right now?

    1. The model asked to call get_current_time with {'timezone': 'Asia/Tokyo'}
    2. Our code ran it and got: Sunday 08 November 2026, 15:38
    3. The model's answer:
       It's currently 3:38 PM on Sunday, November 8, 2026 in Tokyo.
    ```

<div class="quiz" data-quiz="0-4"></div>

[Next: 1.5 What is a harness? →](1-5-what-is-a-harness.md){ .next-locked-target .md-button }
