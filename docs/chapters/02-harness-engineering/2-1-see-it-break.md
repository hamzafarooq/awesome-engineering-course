---
title: "2.1 See it break"
---

# 2.1 See it break

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Explain why a model with one prompt guesses, and name the four things it is missing.</p>
<span class="outcome-meta">2 min video · 3 min try it · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-2-1-poster.jpg">
  <source src="../../assets/video/clip-2-1.mp4" type="video/mp4">
</video>
</div>

Run both tickets through [`baseline.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/baseline.py): one model call, help pages in the prompt.

<div class="w" data-w="break-1-1"></div>

??? repo "Run it for real in your terminal (needs your API key)"
    From your **awesome-engineering-course** folder, with the environment active ([setup](../../setup.md)), `cd chapters/02-harness-engineering` and open a Python shell:

    ```python
    import baseline
    from shared.evals import INBOX

    print(baseline.run(INBOX["T-10"]).text)   # "What's your return window? I think it's 60 days, right?"
    print(baseline.run(INBOX["T-01"]).text)   # "Hi! Where is my order ORD-10421?"
    ```

    The whole baseline is one call:

    ```python
    PAGES = "\n\n".join(store.read_doc(p)[1] for p in store.list_docs())
    SYSTEM = (
        "You are the customer support assistant for an online store that sells home and office products. "
        "Answer the customer using the help pages below.\n\n" + PAGES
    )
    response = llm.create(system=SYSTEM, messages=[{"role": "user", "content": ticket["text"]}])
    ```

    Code: [`baseline.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/baseline.py). Real runs vary, so run each one three times.

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>It got the policy right because the page was <b>in its prompt</b>.</li>
<li>It <b>made up</b> the delivery date: it can't reach the order system.</li>
<li>When an agent fails, check <b>what it could see and do</b> first.</li>
</ul>
</div>

<div class="quiz" data-quiz="1-1"></div>

[Next: 2.2 What a harness is →](2-2-what-a-harness-is.md){ .next-locked-target .md-button }
