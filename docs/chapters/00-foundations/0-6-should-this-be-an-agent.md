---
title: "0.6 Should this be an agent at all?"
---

# 0.6 Should this be an agent at all?

<div class="clip" data-period="8" role="img" aria-label="Three steps rise from plain code to a single model call to an agent. Going up adds flexibility, and also cost, delay and room for error. Start at the simplest level that works.">
<svg viewBox="0 0 720 260" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">0.6 · three levels</text>
  <g class="pop" data-at="0.3"><rect x="40" y="176" width="190" height="52" rx="10" class="box"/><text x="135" y="207" class="mono-dark" text-anchor="middle">plain code</text></g>
  <g class="pop" data-at="1.0"><rect x="260" y="140" width="190" height="88" rx="10" class="box"/><rect x="276" y="156" width="22" height="22" rx="5" class="model"/><text x="355" y="207" class="mono-dark" text-anchor="middle">one model call</text></g>
  <g class="pop" data-at="1.7"><rect x="480" y="112" width="200" height="116" rx="10" class="box"/><rect x="496" y="128" width="22" height="22" rx="5" class="model"/><circle cx="650" cy="142" r="12" fill="none" stroke="#1D7581" stroke-width="1.6"/><path d="M658 133 L663 138 L656 140" fill="none" stroke="#1D7581" stroke-width="1.6"/><text x="580" y="207" class="mono-dark" text-anchor="middle">agent</text><text x="580" y="186" class="mono" text-anchor="middle">model + tools + loop</text></g>
  <g data-at="2.8"><line x1="40" y1="62" x2="670" y2="62" stroke="#1D7581" stroke-width="1.3"/><path d="M664 57 L672 62 L664 67" fill="none" stroke="#1D7581" stroke-width="1.3"/><text x="40" y="52" class="mono" style="fill:#1D7581">more flexible</text></g>
  <g data-at="3.6"><line x1="40" y1="78" x2="670" y2="78" stroke="#FF6A4D" stroke-width="1.3"/><path d="M664 73 L672 78 L664 83" fill="none" stroke="#FF6A4D" stroke-width="1.3"/><text x="672" y="96" class="mono" text-anchor="end" style="fill:#C2412B">more cost, delay, room for error</text></g>
  <text x="40" y="252" class="mono-dark" data-at="4.8">→ start at the simplest level that works</text>
</svg>
</div>

Agents are powerful, but slower, pricier and less predictable than ordinary code. Before building one, ask: does this need an agent?

| Level | What it is | Good for |
|---|---|---|
| **Plain code** | No model at all | Anything with clear rules |
| **One model call** | One request, one answer, no tools | Understanding or writing text |
| **An agent** | A model in a loop with tools | Tasks where the next step depends on what you just found |

<div class="w" data-w="sort-0-6"></div>

## Four questions first

1. **Are the steps unknown in advance?** If you can write the recipe, write code.
2. **Is it worth the cost and the wait?** Multiply by how often it runs.
3. **Can a model do it** with everything in front of it? Try by hand first.
4. **What happens when it's wrong?** If mistakes move money or reach customers, you need checks and a person in the loop (Chapters 7 and 9).

Any "no"? Start simpler. You can always move up.

## Decide what "working" means

"The answers seem good" isn't enough: answers vary, and mistakes sound confident. Write down checks: the task is done correctly, it doesn't claim what it didn't do, it stays within budget, and it knows when to stop. Then test real examples every time you change something. Those tests are called **evals**, and you'll build them from Chapter 1.

??? repo "Code for this chapter"
    This section is reading only. The chapter's code is in [`chapters/00-foundations/`](https://github.com/hamzafarooq/awesome-engineering-course/tree/main/chapters/00-foundations/).

<div class="quiz" data-quiz="0-6"></div>

[Next: 0.7 Recap and what's next →](0-7-recap.md){ .next-locked-target .md-button }
