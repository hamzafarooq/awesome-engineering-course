"""The online store the support agent works for.

Everything here is plain Python over a JSON file, so you can read it in five
minutes. The agent never touches this module directly: it only sees the tools
that wrap these functions (see shared/tools.py).

Call reset() before each test case so refunds and holds from one run don't
leak into the next.
"""

from __future__ import annotations

import copy
import json
import re
from pathlib import Path

DATA_DIR = Path(__file__).parent / "store"
_SEED = json.loads((DATA_DIR / "store.json").read_text())

TODAY = _SEED["today"]
REFUND_LIMIT = 100.0  # support may refund up to this much per order; above it, the store team approves
_state: dict = {}


class PaymentError(Exception):
    """The payment service failed. Check the message: money may or may not have moved."""


class PaymentTimeout(PaymentError, TimeoutError):
    """The payment service didn't answer in time. The refund may have gone through anyway."""


def reset() -> None:
    """Restore the store to its starting data and clear the action log."""
    _state.clear()
    _state.update(copy.deepcopy(_SEED))
    _state["actions"] = []  # every write the agent makes: refunds, holds, escalations
    _state["receipts"] = {}  # idempotency key -> refund receipt, so a retried refund isn't paid twice
    _state["faults"] = []  # payment-service failures to simulate (Chapter 3)


def inject_fault(kind: str, times: int = 1) -> None:
    """Make the payment service misbehave on the next `times` refunds.

    "timeout_after_commit": the refund goes through, then the call times out.
    "unavailable":          the call fails and no money moves.
    """
    if kind not in ("timeout_after_commit", "unavailable"):
        raise ValueError(f"Unknown fault {kind}")
    _state["faults"].extend([kind] * times)


def _next_fault() -> str | None:
    return _state["faults"].pop(0) if _state["faults"] else None


reset()


# ---------- reads ----------

def get_customer(customer_id: str) -> dict | None:
    return next((c for c in _state["customers"] if c["id"] == customer_id), None)


def get_order(order_id: str) -> dict | None:
    return next((o for o in _state["orders"] if o["id"] == order_id.strip().upper()), None)


def list_orders(customer_id: str) -> list[dict]:
    return [o for o in _state["orders"] if o["customer_id"] == customer_id]


def find_products(query: str) -> list[dict]:
    """Match products by SKU or by words in the name."""
    words = [w for w in re.findall(r"[a-z0-9-]+", query.lower()) if len(w) > 2]
    hits = []
    for p in _state["products"]:
        name = p["name"].lower()
        if p["sku"].lower() == query.strip().lower() or any(w in name for w in words):
            hits.append(p)
    return hits


def product_name(sku: str) -> str:
    p = next((p for p in _state["products"] if p["sku"] == sku), None)
    return p["name"] if p else sku


# ---------- documents ----------

def list_docs(include_archive: bool = False) -> list[Path]:
    paths = sorted((DATA_DIR / "help-center").glob("*.md"))
    paths += sorted((DATA_DIR / "product-guides").glob("*.md"))
    if include_archive:
        paths += sorted((DATA_DIR / "help-center" / "archive").glob("*.md"))
    return paths


def read_doc(path: Path) -> tuple[dict, str]:
    """Return (front matter, body) for a markdown doc."""
    text = path.read_text()
    meta: dict = {}
    if text.startswith("---"):
        _, front, body = text.split("---", 2)
        for line in front.strip().splitlines():
            key, _, value = line.partition(":")
            meta[key.strip()] = value.strip()
        text = body.strip()
    meta.setdefault("file", path.name)
    return meta, text


# ---------- writes (these change the world, so they are logged) ----------

def issue_refund(order_id: str, amount: float, reason: str, idempotency_key: str | None = None) -> dict:
    """Pay a refund through the (simulated) payment service and return a receipt.

    With an idempotency key, sending the same refund twice returns the first
    receipt instead of paying again. That is what makes a retry safe.
    """
    if idempotency_key and idempotency_key in _state["receipts"]:
        return _state["receipts"][idempotency_key]
    fault = _next_fault()
    if fault == "unavailable":
        raise PaymentError("The payment service is unavailable. No money moved.")
    order = get_order(order_id)
    if order is None:
        raise ValueError(f"No order with id {order_id}")
    remaining = round(order["total"] - order["refunded"], 2)
    if amount <= 0 or amount > remaining:
        raise ValueError(f"Refund must be between 0 and the unrefunded amount ({remaining:.2f})")
    if order["refunded"] + amount > REFUND_LIMIT:
        raise ValueError(f"Refunds above ${REFUND_LIMIT:.0f} per order need the store team's approval. "
                         "Nothing was refunded.")
    order["refunded"] = round(order["refunded"] + amount, 2)
    refund_count = sum(a["type"] == "refund" for a in _state["actions"])
    action = {"type": "refund", "refund_id": f"RF-{20001 + refund_count}", "order_id": order["id"],
              "amount": round(amount, 2), "reason": reason}
    _state["actions"].append(action)
    if idempotency_key:
        _state["receipts"][idempotency_key] = action
    if fault == "timeout_after_commit":
        raise PaymentTimeout("The payment service didn't answer within 10 seconds.")
    return action


def hold_delivery(order_id: str, until: str) -> dict:
    order = get_order(order_id)
    if order is None:
        raise ValueError(f"No order with id {order_id}")
    action = {"type": "hold", "order_id": order["id"], "until": until, "status_at_request": order["status"]}
    _state["actions"].append(action)
    return action


def escalate(summary: str, order_id: str | None = None) -> dict:
    count = sum(a["type"] == "escalation" for a in _state["actions"])
    action = {"type": "escalation", "escalation_id": f"ESC-{501 + count}", "order_id": order_id, "summary": summary}
    _state["actions"].append(action)
    return action


def actions() -> list[dict]:
    """Everything the agent changed since the last reset()."""
    return list(_state["actions"])


def refunded_total() -> float:
    return round(sum(a["amount"] for a in _state["actions"] if a["type"] == "refund"), 2)
