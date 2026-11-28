---
title: "2.2 What a harness is"
---

# 2.2 What a harness is

<div class="clip" data-period="10" role="img" aria-label="The model sits in the middle. Context, tools and the loop snap around it. One ticket runs: two model calls, one tool call, and each call re-sends the whole conversation.">
<svg viewBox="0 0 720 260" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">2.2 · the three parts of a harness</text>
  <g class="pop" data-at="0.2"><rect x="300" y="60" width="120" height="60" rx="12" class="model"/><text x="360" y="88" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text><text x="360" y="106" class="mono" text-anchor="middle" style="fill:#fff">decides</text></g>
  <g class="pop" data-at="1.2"><rect x="40" y="50" width="200" height="80" rx="12" class="box store"/><text x="56" y="74" class="mono-dark" style="fill:#165E68">context</text><text x="56" y="96" class="mono">system prompt</text><text x="56" y="116" class="mono">user message · date</text></g>
  <path d="M240 90 L300 90" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="1.6"/>
  <g class="pop" data-at="2.2"><rect x="480" y="50" width="200" height="80" rx="12" class="box store"/><text x="496" y="70" class="mono-dark" style="fill:#165E68">tools</text><text x="496" y="90" class="mono">lookup_order</text><text x="496" y="106" class="mono">check_stock</text><text x="496" y="122" class="mono">search_help</text></g>
  <path d="M480 90 L420 90" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="2.6"/>
  <path d="M360 120 L360 150" stroke="#1D7581" stroke-width="1.3" class="draw" data-at="3.0"/>
  <g class="pop" data-at="3.2"><rect x="260" y="150" width="200" height="36" rx="12" class="box store"/><text x="360" y="173" class="mono-dark" text-anchor="middle" style="fill:#165E68">loop · max 8 steps</text></g>
  <text x="40" y="214" class="mono-dark" data-at="4.4">call 1 ▸ 2,500 tokens in</text>
  <text x="40" y="238" class="mono-dark" data-at="5.2">call 2 ▸ 2,500 + the tool result</text>
  <text x="680" y="214" class="mono" text-anchor="end" style="fill:#C2412B" data-at="6.0">every call re-sends everything</text>
  <g class="stamp" data-at="7.0"><rect x="500" y="222" width="180" height="30" rx="8" fill="#FFE9E3"/><text x="590" y="242" class="mono-dark" text-anchor="middle" style="fill:#C2412B">rounds = cost</text></g>
</svg>
</div>

An **agent** is a model that can act: it looks things up, takes actions and checks the results, in a loop, until the job is done. The model supplies the judgment. Everything else is the **harness**, in three parts you met in [1.5](../01-foundations/1-5-what-is-a-harness.md):

- **Context:** everything the model sees on a call. You write the **system prompt** ([`system_prompt.md`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/system_prompt.md), eight lines); the customer writes the **user message**.
- **Tools:** ways to read or change the world.
- **Loop:** model, then tool, then model again, with limits and a record.

Writing the system prompt well is **prompt engineering**. Deciding everything else that goes into the context is **context engineering** (you start in [2.4](2-4-give-it-context.md)).

<div class="w" data-w="sort-1-2"></div>

## What one answer costs

For "Where is my order?" the model is called twice: once to ask for `lookup_order`, once to answer with the result. **The model never touches the store,** and it doesn't remember the first call: your code sends the whole conversation every time. So rounds drive cost.

<div class="w" data-w="cost-1-2"></div>

The defaults are this page's example: 3 calls of about 2,500 tokens in and 150 out comes to about **$0.04 a ticket**, or about **$47 a week** at 1,200 tickets.

??? info "The whole ticket, arrow by arrow"
    ```mermaid
    sequenceDiagram
        participant C as Customer
        participant H as Harness (your code)
        participant M as Model
        participant S as Store
        C->>H: Where is my order ORD-10421?
        H->>M: system prompt + tool descriptions + "date 2026-11-07, customer C-1001" + user message
        M-->>H: call lookup_order(order_id="ORD-10421")
        H->>S: get_order("ORD-10421")
        S-->>H: in transit, ETA 2026-11-08
        H->>M: same conversation + the tool result
        M-->>H: "Your order is on its way and arrives November 8."
        H->>C: reply
        Note over H: every call is written to the trace
    ```

<div class="quiz" data-quiz="1-2"></div>

[Next: 2.3 Step 1: your first tool →](2-3-your-first-tool.md){ .next-locked-target .md-button }
