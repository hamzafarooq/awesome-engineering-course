"""The "just put a model on the support page" version: one call, no tools.

We paste every help page into the prompt and ask the model to answer. No order
lookups, no stock checks, no loop. Run the same eval cases against it and
against agent.py to see what the harness adds.
"""

from __future__ import annotations

from shared import llm, store
from shared.evals import RunResult
from shared.trace import Tracer

PAGES = "\n\n".join(store.read_doc(p)[1] for p in store.list_docs())

SYSTEM = (
    "You are the customer support assistant for an online store that sells home and office products. "
    "Answer the customer using the help pages below.\n\n" + PAGES
)


def run(ticket: dict, model: str | None = None) -> RunResult:
    tracer = Tracer("baseline", {"ticket": ticket.get("id")})
    with tracer.span("model call", kind="model") as span:
        response = llm.create(model=model, system=SYSTEM, messages=[{"role": "user", "content": ticket["text"]}])
        span.update(model=response.model, input_tokens=response.usage.input_tokens,
                    output_tokens=response.usage.output_tokens,
                    cost_usd=llm.cost_usd(response.usage, response.model))
    tracer.finish(steps=1)
    return RunResult(text=llm.text_of(response), trace_id=tracer.trace_id,
                     cost_usd=tracer.total("cost_usd"), steps=1)
