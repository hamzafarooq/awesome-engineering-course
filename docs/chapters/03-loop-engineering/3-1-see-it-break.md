---
title: "3.1 See it break"
---

# 3.1 See it break

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Show why a loop that trusts the model's last message tells customers the wrong thing about their money.</p>
<span class="outcome-meta">1.5 min video · 3 min try it</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-3-1-poster.jpg">
  <source src="../../assets/video/clip-3-1.mp4" type="video/mp4">
</video>
</div>

The agent gets two new tools that act: **`issue_refund`** and **`escalate_to_human`**. Then the payment service times out. Run it, compare the reply with the records, then switch on this chapter's checks.

<div class="sim" data-sim="loop-2-1"></div>

??? repo "Run it for real (needs your API key)"
    ```bash
    cd chapters/03-loop-engineering
    python naive_agent.py --ticket T-02 --fault timeout_after_commit
    python naive_agent.py --ticket T-02 --fault unavailable
    python naive_agent.py --ticket T-03
    ```
    Code: [`naive_agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/naive_agent.py) · [`system_prompt.md`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/03-loop-engineering/system_prompt.md). Real runs vary, so run each three times.

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>Nothing compares the reply with the store's <b>records</b>.</li>
<li><b>"Timed out"</b> doesn't say whether money moved, so the model guesses.</li>
<li>Nothing in the loop <b>limits actions</b>: only the store's own check stopped a second refund.</li>
</ul>
</div>


[Next: 3.2 How loops go wrong →](3-2-how-loops-go-wrong.md){ .md-button }
