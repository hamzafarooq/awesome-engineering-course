---
title: "1.7 Recap and what's next"
---

# 1.7 Recap and what's next

<div class="clip" data-period="8" role="img" aria-label="A checklist of what you now know ticks off one line at a time, then Chapter 2 appears: turn the four hand-written steps into a loop.">
<svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">chapter 1 · what you now know</text>
  <text x="40" y="64" class="mono-dark" data-at="0.3">✓ an llm predicts the next token</text>
  <text x="40" y="92" class="mono-dark" data-at="0.8">✓ each call stands alone</text>
  <text x="40" y="120" class="mono-dark" data-at="1.3">✓ five gaps a model can't close</text>
  <text x="40" y="148" class="mono-dark" data-at="1.8">✓ tools: it asks, your code acts</text>
  <text x="40" y="176" class="mono-dark" data-at="2.3">✓ harness = context + tools + loop</text>
  <text x="40" y="204" class="mono-dark" data-at="2.8">✓ simplest level that works</text>
  <g class="pop" data-at="3.8"><rect x="440" y="62" width="240" height="120" rx="12" fill="#111414"/><text x="460" y="94" class="mono" style="fill:#8A9494">next · chapter 2</text><text x="460" y="124" class="mono" style="fill:#6FD3C3">harness engineering</text><text x="460" y="150" class="mono" style="fill:#E8ECEA">4 steps → 1 loop</text></g>
</svg>
</div>

Flip the cards, then try the exercises.

<div class="w" data-w="flip-0-7"></div>

## Try it yourself

Five to ten minutes each. Change a copy of each file (for example `cp chapters/01-foundations/first_call.py chapters/01-foundations/my_first_call.py`), so `git pull` stays simple.

<div class="w" data-w="checklist-0-7"></div>

??? info "Exercise details"
    - **Watch the tokens.** In [`first_call.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/first_call.py), ask for a two-paragraph answer instead of two sentences. How do the token counts change, and what does that do to the cost?
    - **Give it a memory.** In [`no_memory.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/no_memory.py), write a small loop that reads what you type, adds it to a `history` list, sends the whole list, and adds the reply. You've just built the core of a chat app.
    - **Break the tool description.** In [`tool_by_hand.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/tool_by_hand.py), change the description to just "Gets time." and remove the example time zones. Ask about "Tokyo" again. Does the model still pass a valid time zone name? What happens if it doesn't?
    - **Add a second tool.** Add a `convert_time` tool that converts a time from one time zone to another, and ask "When it's 9am in London, what time is it in Tokyo?". The program only handles one request; what would you change so the model can use two tools in a row? (Chapter 2 answers this.)
    - **Make the call.** Pick three tasks from your own work. For each one, decide: plain code, a single model call, or an agent? Write one sentence explaining why.

??? repo "Code for this chapter"
    From your **awesome-engineering-course** folder, with the environment active (`source .venv/bin/activate`, Windows: `.venv\Scripts\Activate.ps1`). Haven't cloned the course repo yet? Follow [Set up your computer](../../setup.md). All the code is in [`chapters/01-foundations/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/01-foundations/).

## What's next

[`tool_by_hand.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/tool_by_hand.py) handles exactly one tool request. In **Chapter 2: Harness Engineering** you'll turn its four hand-written steps into a real loop: several tools, the conversation kept, errors handled, a stop when it should, and a record of everything. About 150 lines of Python, written by you, one step at a time.

<div class="quiz" data-quiz="0-7"></div>

[Next: Chapter 2 Harness Engineering →](../02-harness-engineering/index.md){ .next-locked-target .md-button }
