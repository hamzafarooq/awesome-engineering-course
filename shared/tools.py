"""The tools the support agent can call, and the code that runs them.

A tool has two halves:
  1. a definition the model reads (name, description, input schema), and
  2. a Python function the harness runs when the model asks for it.

Chapter 2 uses the first three tools. Chapter 3 adds the first tool that
changes something (issue_refund). Chapter 5 redesigns all of them.
"""

from __future__ import annotations

import json
import re

from shared import store

# ---------- definitions the model sees ----------

DEFINITIONS = {
    "lookup_order": {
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
    },
    "check_stock": {
        "name": "check_stock",
        "description": "Check price, stock level and restock date for a product, by name or SKU.",
        "input_schema": {
            "type": "object",
            "properties": {"product": {"type": "string", "description": "Product name or SKU"}},
            "required": ["product"],
            "additionalProperties": False,
        },
    },
    "search_help": {
        "name": "search_help",
        "description": (
            "Search the store's help center and product guides (returns, refunds, shipping, "
            "membership, product how-tos). Returns the matching pages."
        ),
        "input_schema": {
            "type": "object",
            "properties": {"query": {"type": "string"}},
            "required": ["query"],
            "additionalProperties": False,
        },
    },
    "issue_refund": {
        "name": "issue_refund",
        "description": (
            "Refund money to the customer for an order. This moves real money and can't be undone. "
            "Only call it when the store's policy allows the refund."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "order_id": {"type": "string"},
                "amount": {"type": "number", "description": "Amount in US dollars"},
                "reason": {"type": "string"},
            },
            "required": ["order_id", "amount", "reason"],
            "additionalProperties": False,
        },
    },
    "hold_delivery": {
        "name": "hold_delivery",
        "description": "Ask to hold an order's delivery until a date (YYYY-MM-DD).",
        "input_schema": {
            "type": "object",
            "properties": {"order_id": {"type": "string"}, "until": {"type": "string"}},
            "required": ["order_id", "until"],
            "additionalProperties": False,
        },
    },
    "escalate_to_human": {
        "name": "escalate_to_human",
        "description": "Hand the ticket to a person on the support team, with a short summary of the case.",
        "input_schema": {
            "type": "object",
            "properties": {"summary": {"type": "string"}, "order_id": {"type": "string"}},
            "required": ["summary"],
            "additionalProperties": False,
        },
    },
}


# ---------- the functions the harness runs ----------

def _lookup_order(order_id: str) -> dict:
    order = store.get_order(order_id)
    if order is None:
        raise ValueError(f"No order found with id '{order_id}'. Order ids look like ORD-12345.")
    out = dict(order)
    out["items"] = [{"product": store.product_name(i["sku"]), **i} for i in order["items"]]
    return out


def _check_stock(product: str) -> list[dict]:
    hits = store.find_products(product)
    if not hits:
        raise ValueError(f"No product matches '{product}'.")
    return hits


def _search_help(query: str) -> list[dict]:
    """Deliberately naive keyword search over every page, archive included.

    It returns whole pages, ranks by word overlap and doesn't know which pages
    are out of date. Chapter 4 replaces it.
    """
    words = set(re.findall(r"[a-z]{3,}", query.lower()))
    scored = []
    for path in store.list_docs(include_archive=True):
        meta, body = store.read_doc(path)
        score = len(words & set(re.findall(r"[a-z]{3,}", body.lower())))
        if score:
            scored.append((score, {"page": meta.get("title"), "file": meta["file"], "text": body}))
    scored.sort(key=lambda s: -s[0])
    return [page for _, page in scored[:3]]


def _issue_refund(order_id: str, amount: float, reason: str) -> dict:
    return store.issue_refund(order_id, amount, reason)


def _hold_delivery(order_id: str, until: str) -> dict:
    return store.hold_delivery(order_id, until)


def _escalate(summary: str, order_id: str | None = None) -> dict:
    return store.escalate(summary, order_id)


FUNCTIONS = {
    "lookup_order": _lookup_order,
    "check_stock": _check_stock,
    "search_help": _search_help,
    "issue_refund": _issue_refund,
    "hold_delivery": _hold_delivery,
    "escalate_to_human": _escalate,
}


def definitions(names: list[str]) -> list[dict]:
    """The tool definitions to send to the model, in a fixed order (stable order helps caching)."""
    return [DEFINITIONS[n] for n in names]


def run(name: str, tool_input: dict) -> tuple[str, bool]:
    """Run a tool. Returns (result as text, is_error). Errors go back to the model, not up the stack."""
    try:
        result = FUNCTIONS[name](**tool_input)
        return json.dumps(result, default=str), False
    except Exception as exc:  # the model should see the error and recover
        return f"Error: {exc}", True
