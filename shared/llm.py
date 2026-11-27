"""One place that talks to the model.

Every chapter calls `create()` instead of the SDK directly, so model choice,
refusal fallbacks and cost accounting live here and nowhere else.

Set AGENT_MODEL to switch models, for example:
    export AGENT_MODEL=claude-sonnet-5-5
"""

from __future__ import annotations

import os

import anthropic

MODEL = os.environ.get("AGENT_MODEL", "claude-opus-5-5")
MAX_TOKENS = 16000

# If the model's safety checks decline a request, the API re-runs it on a
# fallback model inside the same call instead of returning a refusal.
_FALLBACK_BETA = "server-side-fallback-2026-07-01"

# US dollars per million tokens: (input, output, cache read).
# Check current prices at https://www.anthropic.com/pricing before you rely on them.
PRICES = {
    "claude-opus-5-5": (4.00, 20.00, 0.20),
    "claude-sonnet-5-5": (2.00, 10.00, 0.20),
    "claude-haiku-5-5": (0.10, 0.50, 0.01),
}

_client: anthropic.Anthropic | None = None


def client() -> anthropic.Anthropic:
    """Create the client on first use, so importing this module needs no API key."""
    global _client
    if _client is None:
        _client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from the environment
    return _client


def create(*, model: str | None = None, max_tokens: int = MAX_TOKENS, **kwargs):
    """Send one request to the Messages API and return the response."""
    return client().beta.messages.create(
        model=model or MODEL,
        max_tokens=max_tokens,
        betas=[_FALLBACK_BETA],
        fallbacks="default",
        **kwargs,
    )


def cost_usd(usage, model: str) -> float:
    """Approximate dollar cost of one response from its usage block."""
    price_in, price_out, price_cache = PRICES.get(model, PRICES["claude-opus-5-5"])
    cache_read = getattr(usage, "cache_read_input_tokens", 0) or 0
    cache_write = getattr(usage, "cache_creation_input_tokens", 0) or 0
    return (
        usage.input_tokens * price_in
        + cache_write * price_in * 1.25
        + cache_read * price_cache
        + usage.output_tokens * price_out
    ) / 1_000_000


def text_of(response) -> str:
    """Join the text blocks of a response."""
    return "".join(b.text for b in response.content if b.type == "text").strip()
