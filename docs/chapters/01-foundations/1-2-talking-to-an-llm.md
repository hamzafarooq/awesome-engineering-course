---
title: "1.2 Talking to an LLM from code"
---

# 1.2 Talking to an LLM from code

<div class="clip" data-period="9.5" role="img" aria-label="Your code tells the model a name in call 1. In call 2 it asks for the name, and the model doesn't know it: each call starts from nothing, so your code must send the conversation every time.">
<svg viewBox="0 0 720 270" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">1.2 · two calls, no memory</text>
  <g class="pop" data-at="0.2"><rect x="40" y="46" width="150" height="40" rx="10" class="box store"/><text x="115" y="71" class="mono-dark" text-anchor="middle">your code</text></g>
  <g class="pop" data-at="0.4"><rect x="530" y="46" width="150" height="40" rx="10" class="model"/><text x="605" y="71" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text></g>
  <text x="40" y="126" class="mono" data-at="0.8">call 1</text>
  <text x="96" y="126" class="body" font-size="14" data-at="0.9" data-type="1.0">"Hi, my name is Maya."</text>
  <circle cx="330" cy="121" r="6" class="good travel" style="--dx: 150px" data-at="2.0"/>
  <text x="500" y="126" class="body" font-size="14" data-at="2.9" data-type="0.6">"Hi Maya!"</text>
  <text x="40" y="172" class="mono" data-at="3.8">call 2</text>
  <text x="96" y="172" class="body" font-size="14" data-at="3.9" data-type="0.8">"What's my name?"</text>
  <circle cx="330" cy="167" r="6" class="good travel" style="--dx: 150px" data-at="4.8"/>
  <text x="500" y="172" class="body" font-size="14" style="fill:#C2412B" data-at="5.7" data-type="1.0">"I don't know your name."</text>
  <g class="stamp" data-at="6.9"><rect x="40" y="196" width="300" height="36" rx="8" fill="#FFE9E3"/><text x="190" y="219" class="mono-dark" text-anchor="middle" style="fill:#C2412B">each call starts from nothing</text></g>
  <text x="696" y="252" class="mono-dark" text-anchor="end" style="fill:#1D7581" data-at="7.6">fix: send the conversation every time</text>
</svg>
</div>

In a chat app, the app keeps your conversation for you. In your own software there's no app. Your code talks to the model directly through an **API** (a way for one program to call another), so your code does that job.

Here's the whole of [`first_call.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/first_call.py):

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

- **`model`**: which model to use.
- **`max_tokens`**: a ceiling on the reply's length.
- **`messages`**: the conversation so far. Each message has a **role**: `user` for the person, `assistant` for the model.

The reply is a list of **content blocks**, plus `usage`: the tokens each way, which tells you the cost.

Now build requests yourself. Ask for the name with and without the earlier messages:

<div class="w" data-w="request-0-2"></div>

Two things to keep: **the model has no memory between calls**, and **it doesn't know the date** unless your code tells it.

??? repo "Run it for real (needs your API key)"
    From your **awesome-engineering-course** folder, with the environment active (`source .venv/bin/activate`, Windows: `.venv\Scripts\Activate.ps1`) and your API key set ([setup](../../setup.md)):

    ```bash
    python chapters/01-foundations/first_call.py
    python chapters/01-foundations/no_memory.py
    ```

    Code: [`first_call.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/first_call.py) · [`no_memory.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/01-foundations/no_memory.py). Example output of `no_memory.py`:

    ```text
    1. Two separate calls
       you: Hi, my name is Maya.
       llm: Hi Maya! It's nice to meet you. How can I help you today?
       you: What's my name?
       llm: I don't know your name. You haven't told me in this conversation.

    2. The same question, with the conversation sent along
       llm: Your name is Maya.

    3. What day is it?
       llm: I don't have access to real-time information, so I can't know today's date.
    ```

    Your wording and token counts will differ a little each run.

??? info "What does a call cost?"
    Prices are per million tokens. At Claude Opus 5.5's list price of $4 per million input tokens and $20 per million output tokens, a short call like `first_call.py` costs about a tenth of a cent. An agent may make several calls per question, and a business may get thousands of questions a day, so watch tokens from the first call. Every call in a conversation also gets bigger, because the whole history goes along each time.

<div class="quiz" data-quiz="0-2"></div>

[Next: 1.3 What an LLM can't do on its own →](1-3-what-an-llm-cant-do.md){ .next-locked-target .md-button }
