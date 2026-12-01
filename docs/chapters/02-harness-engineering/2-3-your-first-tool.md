---
title: "2.3 Step 1: your first tool"
---

# 2.3 Step 1: your first tool

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Write a tool the model can read, and a <code>run_tool</code> that never crashes on a bad call.</p>
<span class="outcome-meta">3 min video · 15 min build</span>
</div>

<div class="video-block" id="watch">
<video controls preload="metadata" poster="../../assets/video/clip-2-3-poster.jpg">
  <source src="../../assets/video/clip-2-3.mp4" type="video/mp4">
</video>
</div>

<span class="build-tag">Build step 1 of 4</span>

??? repo "Before you start"
    In your **awesome-engineering-course** folder, activate the environment (`source .venv/bin/activate`, Windows: `.venv\Scripts\Activate.ps1`) and `cd chapters/02-harness-engineering`. New here? [Set up your computer](../../setup.md). You edit [`starter/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/starter/agent.py); stuck? [`solution/agent.py`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/chapters/02-harness-engineering/solution/agent.py).

## 1a. Describe it

Fill in `LOOKUP_ORDER`: what it does, what an id looks like (`ORD-12345`), what comes back.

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

## 1b. Fail clearly

`lookup_order` raises on a bad id, with a message that says what a valid id looks like.

??? example "Show the solution"
    ```python
    def lookup_order(order_id: str) -> dict:
        order = store.get_order(order_id)
        if order is None:
            raise ValueError(f"No order found with id '{order_id}'. Order ids look like ORD-12345.")
        return order
    ```
    The solution file also adds each item's product name to the order.

## 1c. Run it safely

`run_tool` turns any error into `("Error: ...", True)` for the model to read.

<div class="w" data-w="tool-1-3"></div>

??? example "Show the solution"
    ```python
    def run_tool(name: str, tool_input: dict) -> tuple[str, bool]:
        if name not in FUNCTIONS:
            return f"Error: there is no tool called '{name}'.", True
        try:
            return json.dumps(FUNCTIONS[name](**tool_input), default=str), False
        except Exception as exc:
            return f"Error: {exc}", True
    ```

**Check it:** `pytest -k step1`

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>The model sees the <b>name, description and schema</b>, never your code.</li>
<li>A bad call returns an <b>error string</b>, not a crash.</li>
<li>Say what a <b>valid id</b> looks like in the description.</li>
</ul>
</div>


[Next: 2.4 Step 2: give it context →](2-4-give-it-context.md){ .md-button }
