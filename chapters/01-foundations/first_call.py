"""Your first call to a large language model.

Run it from the repo root:
    python chapters/01-foundations/first_call.py

It sends one question to Claude and prints the answer, then shows how many
tokens the question and the answer used. Run it a few times: the wording of
the answer changes from run to run.

(This file talks to the Anthropic SDK directly so you can see the whole request.
Later chapters go through shared/llm.py, which adds model switching, cost
tracking and a fallback model for the rare request the main model declines.)
"""

import anthropic

client = anthropic.Anthropic()  # reads your API key from the ANTHROPIC_API_KEY environment variable

question = "In two sentences, what is a large language model?"

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=2000,
    messages=[{"role": "user", "content": question}],
)

# The reply is a list of content blocks. We only want the text ones.
for block in response.content:
    if block.type == "text":
        print(block.text)

usage = response.usage
print("\nTokens in: ", usage.input_tokens)
print("Tokens out:", usage.output_tokens)
