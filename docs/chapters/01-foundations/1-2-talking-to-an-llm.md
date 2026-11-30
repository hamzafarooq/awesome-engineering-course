---
title: "1.2 Talking to an LLM from code"
---

# 1.2 Talking to an LLM from code

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Send a model a request from Python, read what comes back, and explain why it forgets.</p>
<span class="outcome-meta">1.5 min video · 3 min try it · 3 questions</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-1-2-poster.jpg">
  <source src="../../assets/video/clip-1-2.mp4" type="video/mp4">
</video>
</div>

Build the request your code sends. Ask for the name with and without the earlier messages.

<div class="w" data-w="request-0-2"></div>

??? example "The whole of first_call.py"
    ```python
    import anthropic

    client = anthropic.Anthropic()  # reads your API key from ANTHROPIC_API_KEY

    question = "In two sentences, what is a large language model?"

    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=2000,
        messages=[{"role": "user", "content": question}],
    )

    for block in response.content:
        if block.type == "text":
            print(block.text)

    usage = response.usage
    print("\nTokens in: ", usage.input_tokens)
    print("Tokens out:", usage.output_tokens)
    ```

    **`model`** picks the model. **`max_tokens`** caps the reply. **`messages`** is the conversation so far, each with a role: `user` or `assistant`.

??? repo "Run it for real (needs your API key)"
    From your **awesome-engineering-course** folder, with the environment active and your API key set ([setup](../../setup.md)):

    ```bash
    python chapters/01-foundations/first_call.py
    python chapters/01-foundations/no_memory.py
    ```

    Code: [`first_call.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/first_call.py) · [`no_memory.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/no_memory.py). Wording and token counts differ a little each run.

??? info "What does a call cost?"
    You pay per million tokens, in and out. At Claude Opus 5.5's list price ( in,  out), a call like `first_call.py` costs about a tenth of a cent. Agents make several calls per question, and every call in a conversation grows, because the whole history goes along.

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li><b>Each call stands alone.</b> The model remembers nothing between calls.</li>
<li>A chat app seems to remember because it <b>resends the whole conversation</b>. In your code, that's your job.</li>
<li><b>max_tokens</b> caps the reply. Too low, and it stops mid-sentence.</li>
</ul>
</div>

<div class="quiz" data-quiz="0-2"></div>

[Next: 1.3 What an LLM can't do on its own →](1-3-what-an-llm-cant-do.md){ .next-locked-target .md-button }
