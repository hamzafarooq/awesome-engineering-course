---
title: "1.1 See it break"
---

# 1.1 See it break

<div class="video-block" id="watch" markdown>
<div class="card-label">Watch first · Lesson 1.1 · 5 min 36 s</div>

<video controls preload="metadata" poster="../../assets/video/lesson-1-1-poster.jpg">
  <source src="../../assets/video/lesson-1-1.mp4" type="video/mp4">
</video>

<p class="video-note">Lesson 1.1, Why a bare model fails your customers, covers sections 1.1 and 1.2. Draft: the voice is a placeholder until the final recording.</p>
</div>

Most teams start here: take a capable model, paste the store's help pages into its prompt, and let it answer customers. [`baseline.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-harness-engineering/baseline.py) does exactly that, in **one model call**. Try it on two tickets, then try the harness you're about to build.

<div class="w" data-w="break-1-1"></div>

**Run T-01 with one call a few times.** The wording changes, and so does whether it guesses. The real answer, November 8, isn't anywhere it can see.

## Why it breaks

Nothing is wrong with the model. It's missing four things:

1. **It can't look anything up.** No way to reach the order system.
2. **It doesn't know the situation.** No clock, no idea who's asking.
3. **Nothing checks its answer.** A guess goes straight to the customer.
4. **Nobody can see what happened.** No record of what it read.

You build all four around the model. That code is the **harness**.

??? repo "Run it for real in your terminal (needs your API key)"
    From your **awesome-engineering-course** folder, with the environment active ([setup](../../setup.md)), `cd chapters/01-harness-engineering` and open a Python shell:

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

    Code: [`baseline.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-harness-engineering/baseline.py). Real runs vary, so run each one three times.

<div class="quiz" data-quiz="1-1"></div>

[Next: 1.2 What a harness is →](1-2-what-a-harness-is.md){ .next-locked-target .md-button }
