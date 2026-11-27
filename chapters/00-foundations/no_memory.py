"""An LLM remembers nothing between calls. You have to send the conversation.

    python chapters/00-foundations/no_memory.py

Three experiments:
  1. Tell it your name in one call, ask for it in the next. It doesn't know.
  2. Send the whole conversation in the second call. Now it knows.
  3. Ask it today's date. It can only guess.
"""

import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"


def ask(messages: list[dict]) -> str:
    response = client.messages.create(model=MODEL, max_tokens=1000, messages=messages)
    return "".join(b.text for b in response.content if b.type == "text").strip()


print("1. Two separate calls")
print("   you:", "Hi, my name is Maya.")
print("   llm:", ask([{"role": "user", "content": "Hi, my name is Maya."}]))
print("   you:", "What's my name?")
print("   llm:", ask([{"role": "user", "content": "What's my name?"}]))

print("\n2. The same question, with the conversation sent along")
history = [
    {"role": "user", "content": "Hi, my name is Maya."},
    {"role": "assistant", "content": "Nice to meet you, Maya! How can I help?"},
    {"role": "user", "content": "What's my name?"},
]
print("   llm:", ask(history))

print("\n3. What day is it?")
print("   llm:", ask([{"role": "user", "content": "What is today's date? Answer in one line."}]))
