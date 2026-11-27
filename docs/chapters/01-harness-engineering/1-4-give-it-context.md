---
title: "1.4 Step 2: give it context"
---

# 1.4 Step 2: give it context

<div class="clip" data-period="9" role="img" aria-label="format_ticket builds the first user message line by line: today's date from the store, the customer id from the signed-in session, the channel, then the customer's words.">
<svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">step 2 of 4 · format_ticket()</text>
  <text x="24" y="70" class="mono" data-at="0.3">store.TODAY</text>
  <text x="24" y="100" class="mono" data-at="1.5">signed-in session</text>
  <text x="24" y="130" class="mono" data-at="2.7">the ticket</text>
  <text x="24" y="184" class="mono" data-at="3.9">the customer</text>
  <path d="M170 66 L236 66" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="0.5"/>
  <path d="M170 96 L236 96" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="1.7"/>
  <path d="M170 126 L236 126" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="2.9"/>
  <path d="M170 180 L236 180" stroke="#111414" stroke-width="1.3" class="draw" data-at="4.1"/>
  <g class="pop" data-at="0.1"><rect x="236" y="44" width="300" height="164" rx="12" class="box"/></g>
  <text x="252" y="71" class="mono-dark" data-at="0.7" data-type="0.7">Today's date: 2026-11-07</text>
  <text x="252" y="101" class="mono-dark" data-at="1.9" data-type="0.7">Customer id: C-1006</text>
  <text x="252" y="131" class="mono-dark" data-at="3.1" data-type="0.5">Channel: chat</text>
  <text x="252" y="185" class="body" data-at="4.3" data-type="0.9">Is my order ORD-10427 late?</text>
  <path d="M536 126 L590 126" stroke="#111414" stroke-width="1.3" class="draw" data-at="5.6"/>
  <g class="pop" data-at="5.9"><rect x="590" y="98" width="100" height="56" rx="12" class="model"/><text x="640" y="131" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text></g>
  <text x="696" y="196" class="mono-dark" text-anchor="end" data-at="6.8">today = 2026-11-07</text>
  <text x="696" y="218" class="mono" text-anchor="end" style="fill:#1D7581" data-at="7.4">now "late" means something</text>
</svg>
</div>

<span class="build-tag">Build step 2 of 4</span>

A customer asks "Is my order late?". The model can't know: it has **no clock**, and every conversation starts blank. **Context** is everything the model sees on a call. Here you write the part that describes the situation. Toggle the pieces and watch what the model loses:

<div class="w" data-w="context-1-4"></div>

??? repo "Before you start"
    In your **awesome-engineering-course** folder, activate the environment and `cd chapters/01-harness-engineering` ([setup](../../setup.md)). Code: [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-harness-engineering/starter/agent.py). Video: part of [Lesson 1.2](1-3-your-first-tool.md#watch).

## Build it

Write `format_ticket(ticket)` in [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-harness-engineering/starter/agent.py). A ticket from `shared/store/inbox.json` looks like `{"id": "T-01", "customer_id": "C-1001", "channel": "chat", "text": "..."}`. Return the first user message: **today's date** from `store.TODAY`, **the customer id** (or `unknown (not signed in)` when it's `None`), **the channel**, a blank line, then **the customer's words**.

??? example "Show the solution"
    ```python
    def format_ticket(ticket: dict) -> str:
        who = ticket.get("customer_id") or "unknown (not signed in)"
        return (f"Today's date: {store.TODAY}\nCustomer id: {who}\n"
                f"Channel: {ticket.get('channel', 'chat')}\n\n{ticket['text']}")
    ```

**Check it:** `pytest -k step2`.

## System prompt or message?

| Changes on every request? | Put it in | Why |
|---|---|---|
| No: your rules, tool definitions | the **system prompt** | It stays identical, so it can be cached and billed at a fraction of the price (Chapter 3) |
| Yes: date, customer, ticket | the **message** | A changing value at the top would break the cache for everything after it |

The customer id comes from **your system** (the signed-in session), not from what the customer typed. Remember that for Chapter 7.

<div class="quiz" data-quiz="1-4"></div>

[Next: 1.5 Step 3: the agent loop →](1-5-the-agent-loop.md){ .next-locked-target .md-button }
