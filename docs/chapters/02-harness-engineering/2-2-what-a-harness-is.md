---
title: "2.2 What a harness is"
---

# 2.2 What a harness is

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Sort any piece of an agent into context, tools or loop, and estimate what one answer costs.</p>
<span class="outcome-meta">2 min video · 4 min try it · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-2-2-poster.jpg">
  <source src="../../assets/video/clip-2-2.mp4" type="video/mp4">
</video>
</div>

<div class="w" data-w="sort-1-2"></div>

Every call re-sends the whole conversation, so rounds drive cost. Try it:

<div class="w" data-w="cost-1-2"></div>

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

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>The model only <b>asks</b>. Your harness runs the tool.</li>
<li>One order question takes <b>two model calls</b>.</li>
<li>More rounds, <b>more cost</b>: every call re-sends everything.</li>
</ul>
</div>

<div class="quiz" data-quiz="1-2"></div>

[Next: 2.3 Step 1: your first tool →](2-3-your-first-tool.md){ .next-locked-target .md-button }
