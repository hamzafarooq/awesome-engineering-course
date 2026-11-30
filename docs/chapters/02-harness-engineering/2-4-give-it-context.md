---
title: "2.4 Step 2: give it context"
---

# 2.4 Step 2: give it context

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Give the model the date and who is asking, and know what goes in the system prompt versus the message.</p>
<span class="outcome-meta">1 min video · 10 min build · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-2-4-poster.jpg">
  <source src="../../assets/video/clip-2-4.mp4" type="video/mp4">
</video>
</div>

<span class="build-tag">Build step 2 of 4</span>

Toggle the pieces and watch what the model loses:

<div class="w" data-w="context-1-4"></div>

??? repo "Before you start"
    In your **awesome-engineering-course** folder, activate the environment (`source .venv/bin/activate`, Windows: `.venv\Scripts\Activate.ps1`) and `cd chapters/02-harness-engineering`. New here? [Set up your computer](../../setup.md). You edit [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/starter/agent.py); stuck? [`solution/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/solution/agent.py).

Write `format_ticket(ticket)`: date, customer id (or `unknown (not signed in)`), channel, a blank line, the customer's words.

??? example "Show the solution"
    ```python
    def format_ticket(ticket: dict) -> str:
        who = ticket.get("customer_id") or "unknown (not signed in)"
        return (f"Today's date: {store.TODAY}\nCustomer id: {who}\n"
                f"Channel: {ticket.get('channel', 'chat')}\n\n{ticket['text']}")
    ```

**Check it:** `pytest -k step2`

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>Models have <b>no clock</b>: your code adds the date.</li>
<li>What changes per request goes in the <b>message</b>; fixed rules in the <b>system prompt</b>.</li>
<li>The customer id comes from the <b>signed-in session</b>, not the text.</li>
</ul>
</div>

<div class="quiz" data-quiz="1-4"></div>

[Next: 2.5 Step 3: the agent loop →](2-5-the-agent-loop.md){ .next-locked-target .md-button }
