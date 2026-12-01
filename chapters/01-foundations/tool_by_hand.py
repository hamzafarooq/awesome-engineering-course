"""An LLM connected to one tool, done by hand so you can see every step.

    python chapters/01-foundations/tool_by_hand.py
    python chapters/01-foundations/tool_by_hand.py "What time is it in Tokyo right now?"

The model has no clock (you saw that in no_memory.py). So we give it a tool:
a Python function that returns the current time in any city's time zone.

1. We describe the tool to the model.
2. We ask a question it can't answer alone. It replies with a request to use the tool.
3. Our code runs the function.
4. We send the result back, and the model writes the answer.

Chapter 2 turns these four steps into a loop that can use many tools.
"""

import sys
from datetime import datetime
from zoneinfo import ZoneInfo

import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"


# The tool itself: ordinary Python.
def get_current_time(timezone: str) -> str:
    now = datetime.now(ZoneInfo(timezone))
    return now.strftime("%A %d %B %Y, %H:%M")


# Step 1: describe the tool. This is what the model reads; it never sees the code above.
get_current_time_tool = {
    "name": "get_current_time",
    "description": (
        "Get the current date and time in a time zone. Use an IANA time zone name, "
        "for example Asia/Tokyo, Europe/London or America/New_York."
    ),
    "input_schema": {
        "type": "object",
        "properties": {"timezone": {"type": "string", "description": "IANA time zone name"}},
        "required": ["timezone"],
    },
}

question = sys.argv[1] if len(sys.argv) > 1 else "What time is it in Tokyo right now?"
messages = [{"role": "user", "content": question}]
print(f"You asked: {question}\n")

# Step 2: the model decides whether it needs the tool.
first = client.messages.create(model=MODEL, max_tokens=2000, tools=[get_current_time_tool], messages=messages)
requests = [b for b in first.content if b.type == "tool_use"]
if not requests:
    print("The model answered without the tool:")
    print("".join(b.text for b in first.content if b.type == "text"))
    sys.exit()

request = requests[0]
print(f"Step 2. The model asked to call {request.name} with {request.input}")

# Step 3: our code, not the model, runs the function.
result = get_current_time(**request.input)
print(f"Step 3. Our code ran it and got: {result}")

# Step 4: send the result back so the model can answer.
messages.append({"role": "assistant", "content": first.content})
messages.append({"role": "user", "content": [
    {"type": "tool_result", "tool_use_id": request.id, "content": result},
]})
second = client.messages.create(model=MODEL, max_tokens=2000, tools=[get_current_time_tool], messages=messages)
print("Step 4. The model's answer:")
print("   " + "".join(b.text for b in second.content if b.type == "text"))
