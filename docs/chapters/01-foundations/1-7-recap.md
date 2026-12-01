---
title: "1.7 Recap and what's next"
---

# 1.7 Recap and what's next

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Explain, in your own words, how a model becomes an agent, and try it on your own code.</p>
<span class="outcome-meta">2 min review · 5 to 10 min per exercise · chapter quiz (7 questions)</span>
</div>

Flip each card. Say the answer before you look.

<div class="w" data-w="flip-0-7"></div>

**Try it yourself**

<div class="w" data-w="checklist-0-7"></div>

??? info "Exercise details"
    Change a copy of each file (for example `cp chapters/01-foundations/first_call.py chapters/01-foundations/my_first_call.py`), so `git pull` stays simple.

    - **Watch the tokens.** In [`first_call.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/first_call.py), ask for two paragraphs instead of two sentences. How do the token counts and the cost change?
    - **Give it a memory.** In [`no_memory.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/no_memory.py), keep a `history` list, send it every call, add each reply. That's the core of a chat app.
    - **Break the tool description.** In [`tool_by_hand.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/tool_by_hand.py), shorten the description to "Gets time." Does the model still pass a valid time zone?
    - **Add a second tool.** Add `convert_time` and ask "When it's 9am in London, what time is it in Tokyo?". What would you change so it can use two tools in a row?
    - **Make the call.** Pick three tasks from your work: plain code, one call, or an agent? One sentence each.

<div class="recap">
<span class="recap-label">Recap of Chapter 1</span>
<ul>
<li>An LLM <b>predicts the next token</b>, and <b>each call stands alone</b>.</li>
<li>With a tool, <b>the model asks and your code acts</b>.</li>
<li><b>Agent = model + harness</b>: context, tools and the loop. Next, Chapter 2 builds that loop.</li>
</ul>
</div>

<div class="quiz" data-quiz="0-1,0-2,0-3,0-4,0-5,0-6,0-7" data-quiz-key="ch1"></div>

<div class="live-card">
<span class="live-card-k">Learn it live</span>
<p class="live-card-t">Want to build this with Hamza, live?</p>
<p class="live-card-s">The Forward Deployed Engineering Bootcamp is Hamza's live course: learn in real time and ask questions as you go.</p>
<a class="md-button md-button--primary" href="https://maven.com/boring-bot/ai-system-design" target="_blank" rel="noopener">See the live course ↗</a>
</div>

[Next: Chapter 2 Harness Engineering →](../02-harness-engineering/index.md){ .next-locked-target .md-button }
