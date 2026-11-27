---
title: "2.1 See it break"
---

# 2.1 See it break

<div class="clip" data-period="8.5" role="img" aria-label="The agent tells the customer the refund failed, while the store's records show $89 was paid.">
<svg viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="30" class="mono">2.1 · See it break</text>
  <text x="696" y="30" class="mono" text-anchor="end">payment service: times out</text>
  <g class="pop" data-at="0.2">
    <rect x="40" y="80" width="200" height="110" rx="10" class="box"/>
    <rect x="62" y="102" width="34" height="34" rx="6" class="model"/>
    <text x="110" y="124" class="mono-dark">Agent</text>
    <text x="62" y="170" class="mono">chapter 1 loop</text>
  </g>
  <g class="pop" data-at="0.5">
    <rect x="480" y="80" width="200" height="110" rx="10" class="box store"/>
    <text x="500" y="110" class="mono-dark">Store records</text>
  </g>
  <line x1="240" y1="135" x2="480" y2="135" stroke="#111414" stroke-width="1.4" class="draw" data-at="1.0"/>
  <text x="360" y="122" class="mono" text-anchor="middle" data-at="1.3">issue_refund · $89</text>
  <circle cx="248" cy="135" r="6" class="good travel" style="--dx: 224px" data-at="1.5"/>
  <g class="stamp" data-at="2.5">
    <rect x="496" y="128" width="168" height="38" rx="6" fill="#E4F1EF"/>
    <text x="508" y="152" class="mono-dark" style="fill:#165E68">RF-20001 · $89 paid</text>
  </g>
  <text x="360" y="160" class="mono" text-anchor="middle" style="fill:#C2412B" data-at="3.2">✕ no answer in 10 s</text>
  <rect x="40" y="212" width="320" height="52" rx="14" fill="#FFE9E3" data-at="4.0"/>
  <text x="58" y="244" class="body" data-at="4.1" data-type="1.3">"Sorry, your refund failed."</text>
  <text x="420" y="250" class="bad pop" font-size="44" font-weight="700" text-anchor="middle" data-at="5.8">≠</text>
  <text x="680" y="246" class="mono-dark" text-anchor="end" data-at="6.2">what it said ≠ what happened</text>
</svg>
</div>

The Chapter 1 agent gets one new tool, **`issue_refund`**: its first that **moves money**. Then the payment service has a bad day.

<div class="sim" data-sim="loop-2-1"></div>

**Pick a ticket and a payment-service problem, then press Run.** Compare what the agent told the customer with what the store recorded. Then switch the loop to "With this chapter's checks" and run the same case again.

## Why it breaks

1. **The loop trusts the model's last message.** Nothing compares it with the records.
2. **"Timed out" doesn't say whether money moved,** so the model guesses.
3. **Nothing limits actions.** A second refund attempt, or a promise with no hand-off, goes straight through.

??? repo "Run it for real in your terminal (needs your API key)"
    From your **awesome-engineering-course** folder, with the environment active ([setup](../../setup.md)):

    ```bash
    cd chapters/02-loop-engineering
    python naive_agent.py --ticket T-02 --fault timeout_after_commit
    python naive_agent.py --ticket T-02 --fault unavailable
    python naive_agent.py --ticket T-03
    ```

    Code: [`naive_agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-loop-engineering/naive_agent.py) · [`system_prompt.md`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-loop-engineering/system_prompt.md). Real runs vary, so run each one three times.

<div class="quiz" data-quiz="2-1"></div>

[Next: 2.2 How loops go wrong →](2-2-how-loops-go-wrong.md){ .next-locked-target .md-button }
