---
title: "2.3 Step 1: your first tool"
---

# 2.3 Step 1: your first tool

<div class="video-block" id="watch" markdown>
<div class="card-label">Watch first · Lesson 2.2 · 6 min 21 s</div>

<video controls preload="metadata" poster="../../assets/video/lesson-2-2-poster.jpg">
  <source src="../../assets/video/lesson-2-2.mp4" type="video/mp4">
</video>

<p class="video-note">Lesson 2.2, Build the harness: a tool, context, a loop, covers sections 2.3, 2.4 and 2.5. Draft: the voice is a placeholder until the final recording.</p>
</div>

<span class="build-tag">Build step 1 of 4</span>

The order question failed because the model couldn't reach the order system. A **tool** fixes that. It has two halves: a **definition** the model reads (name, description, input shape), and a **function** your harness runs. The model only sees the first half.

??? repo "Before you start"
    In your **awesome-engineering-course** folder, activate the environment (`source .venv/bin/activate`, Windows: `.venv\Scripts\Activate.ps1`) and `cd chapters/02-harness-engineering`. New here? [Set up your computer](../../setup.md).

    You'll edit [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/starter/agent.py). Tests: [`test_steps.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/test_steps.py). Stuck? [`solution/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/solution/agent.py).

## 1a. Describe the tool

Fill in `LOOKUP_ORDER`. Write the description for a reader who knows nothing about your store: **what it does**, **what an order id looks like** (`ORD-12345`), **what comes back**. Then declare one required string input, `order_id`.

```python
LOOKUP_ORDER = {
    "name": "lookup_order",
    "description": "TODO",
    "input_schema": {
        "type": "object",
        "properties": {},
        "required": [],
        "additionalProperties": False,
    },
}
```

<div class="w" data-w="desc-1-3"></div>

??? example "Show the solution"
    ```python
    LOOKUP_ORDER = {
        "name": "lookup_order",
        "description": (
            "Look up one order by its order id (looks like ORD-12345). Returns status, items, "
            "carrier, tracking number, delivery date or estimate, total and amount already refunded."
        ),
        "input_schema": {
            "type": "object",
            "properties": {"order_id": {"type": "string", "description": "Order id, e.g. ORD-10421"}},
            "required": ["order_id"],
            "additionalProperties": False,
        },
    }
    ```

## 1b. Write the function

`lookup_order(order_id)` returns `store.get_order(order_id)`. No such order? Raise a `ValueError` that says what a valid id looks like.

## 1c. Run tools safely

`run_tool(name, tool_input)` never crashes. It returns `(json.dumps(result, default=str), False)` on success and `(f"Error: {exc}", True)` on any exception or unknown tool. The error goes back to the model, which can usually fix its own mistake. Try being the model:

<div class="w" data-w="tool-1-3"></div>

??? example "Show the solution"
    ```python
    def lookup_order(order_id: str) -> dict:
        order = store.get_order(order_id)
        if order is None:
            raise ValueError(f"No order found with id '{order_id}'. Order ids look like ORD-12345.")
        return order

    def run_tool(name: str, tool_input: dict) -> tuple[str, bool]:
        if name not in FUNCTIONS:
            return f"Error: there is no tool called '{name}'.", True
        try:
            return json.dumps(FUNCTIONS[name](**tool_input), default=str), False
        except Exception as exc:
            return f"Error: {exc}", True
    ```
    The solution file also adds each item's product name to the order.

**Check it:** `pytest -k step1` (5 tests: the description, a known order, a bad id, a good call, an unknown tool).

<div class="quiz" data-quiz="1-3"></div>

[Next: 2.4 Step 2: give it context →](2-4-give-it-context.md){ .next-locked-target .md-button }
