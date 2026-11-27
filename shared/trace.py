"""A tiny tracer: every run of the agent leaves a record you can read.

Each span is one step (a model call, a tool call, a sub-agent run) written as a
line of JSON to traces/<trace_id>.jsonl. Field names follow the OpenTelemetry
shape (trace_id, span_id, parent_id, attributes), so Chapter 10 can export the
same spans to a real tracing backend without changing the agent.

Read a trace:
    python -m shared.trace traces/<trace_id>.jsonl
"""

from __future__ import annotations

import json
import sys
import time
import uuid
from contextlib import contextmanager
from pathlib import Path

TRACE_DIR = Path.cwd() / "traces"


class Tracer:
    def __init__(self, name: str, attributes: dict | None = None, trace_dir: Path | None = None):
        self.trace_id = uuid.uuid4().hex[:16]
        self.dir = trace_dir or TRACE_DIR
        self.dir.mkdir(parents=True, exist_ok=True)
        self.path = self.dir / f"{self.trace_id}.jsonl"
        self.spans: list[dict] = []
        self._stack: list[str] = []
        self._root = self.span(name, kind="run", **(attributes or {}))
        self.root = self._root.__enter__()

    @contextmanager
    def span(self, name: str, kind: str = "step", **attributes):
        record = {
            "trace_id": self.trace_id,
            "span_id": uuid.uuid4().hex[:8],
            "parent_id": self._stack[-1] if self._stack else None,
            "name": name,
            "kind": kind,  # run | model | tool | agent | check | step
            "start": time.time(),
            "attributes": dict(attributes),
        }
        self._stack.append(record["span_id"])
        try:
            yield record["attributes"]
        except Exception as exc:
            record["attributes"]["error"] = f"{type(exc).__name__}: {exc}"
            raise
        finally:
            self._stack.pop()
            record["duration_ms"] = round((time.time() - record["start"]) * 1000)
            self.spans.append(record)
            with self.path.open("a") as f:
                f.write(json.dumps(record, default=str) + "\n")

    def finish(self, **attributes) -> None:
        self.root.update(attributes)
        self.root["cost_usd"] = round(self.total("cost_usd"), 6)
        self.root["input_tokens"] = self.total("input_tokens")
        self.root["output_tokens"] = self.total("output_tokens")
        self._root.__exit__(None, None, None)

    def total(self, key: str) -> float:
        return sum(s["attributes"].get(key, 0) or 0 for s in self.spans if s["kind"] == "model")


def show(path: str) -> None:
    """Print a trace as an indented tree with time, tokens and cost."""
    spans = [json.loads(line) for line in Path(path).read_text().splitlines()]
    children: dict = {}
    for s in spans:
        children.setdefault(s["parent_id"], []).append(s)

    def walk(parent, depth):
        for s in sorted(children.get(parent, []), key=lambda s: s["start"]):
            a = s["attributes"]
            bits = [f"{s['duration_ms']} ms"]
            if "cost_usd" in a:
                bits.append(f"${a['cost_usd']:.4f}")
            if "input_tokens" in a:
                bits.append(f"{a['input_tokens']} in / {a.get('output_tokens', 0)} out")
            if "error" in a:
                bits.append(f"ERROR {a['error']}")
            if a.get("blocked"):
                bits.append("BLOCKED")
            elif a.get("is_error"):
                bits.append("tool error")
            if a.get("problems"):  # the evidence check (Chapter 2)
                bits.append(f"{len(a['problems'])} problem(s): {'; '.join(a['problems'])}")
            elif "problems" in a:
                bits.append("passed")
            print(f"{'  ' * depth}{s['kind']:>6}  {s['name']}  ({', '.join(bits)})")
            walk(s["span_id"], depth + 1)

    walk(None, 0)


if __name__ == "__main__":
    show(sys.argv[1])
