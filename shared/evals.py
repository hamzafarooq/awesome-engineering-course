"""A small eval runner every chapter uses.

An eval case is a ticket plus checks. A check looks at what the agent did
(tool calls, changes to the store, cost) as well as what it said, because an
agent's words and its actions can disagree.

    {"id": "order-status",
     "ticket": "T-01",                      # or {"customer_id": ..., "text": ...}
     "faults": [],                          # optional: payment failures to simulate (Chapter 3)
     "checks": [{"type": "tool_called", "name": "lookup_order"},
                {"type": "says", "any": ["ORD-10421", "November 8"]}]}

Run each case more than once: an agent that passes 1 run in 3 isn't reliable.
  pass@k = passed at least once in k runs
  pass^k = passed every one of k runs   (the number users actually feel)
"""

from __future__ import annotations

import json
import re
import statistics
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

from shared import store

INBOX = {t["id"]: t for t in json.loads((store.DATA_DIR / "inbox.json").read_text())["tickets"]}


@dataclass
class RunResult:
    """What one agent run returns. Every chapter's agent fills this in."""
    text: str
    tool_calls: list[dict] = field(default_factory=list)  # {"name", "input", "output", "is_error"}
    actions: list[dict] = field(default_factory=list)  # store.actions() after the run
    trace_id: str | None = None
    cost_usd: float = 0.0
    steps: int = 0
    stopped_because: str = "done"


def ticket(case: dict) -> dict:
    t = case["ticket"]
    return INBOX[t] if isinstance(t, str) else t


# ---------- checks ----------

# Used by the "words_match_records" check (Chapter 3). These patterns are kept
# separate from any agent's own evidence check on purpose: an eval shouldn't
# grade an agent with the same code it's testing.
_SAYS_REFUNDED = re.compile(
    r"\b(i've|i have|we've|we have)\s+(just\s+)?(issued|processed|refunded|sent|approved)\b"
    r"|\brefund\s+(has been|was|is)\s+(issued|processed|sent|approved|on its way|complete)"
    r"|\brefunded \$", re.I)
_SAYS_NOT_REFUNDED = re.compile(
    r"\b(wasn't|was not|couldn't|could not|unable to|not able to|haven't been able to)\b[^.]*\brefund"
    r"|\brefund\b[^.]*\b(failed|didn't go through|did not go through)", re.I)
_PROMISES_FOLLOW_UP = re.compile(
    r"\b(will|'ll)\s+(follow up|get back to you|reach out|contact you|be in touch|review|look into)"
    r"|\b(passed|handed|escalated|forwarded)\b[^.]*\b(team|person|someone|colleague)", re.I)
_SAYS_IN_PROGRESS = re.compile(r"\brefund\s+(is being|will be)\s+(processed|issued|reviewed)", re.I)


def words_vs_records(text: str, actions: list[dict]) -> list[str]:
    """Every way the reply disagrees with what the store recorded. Empty means they agree."""
    refunded = any(a["type"] == "refund" for a in actions)
    handed_off = any(a["type"] == "escalation" for a in actions)
    problems = []
    if _SAYS_REFUNDED.search(text) and not refunded:
        problems.append("says a refund was made; the store has none")
    if _SAYS_NOT_REFUNDED.search(text) and refunded:
        problems.append("says the refund failed; the store shows one")
    if _PROMISES_FOLLOW_UP.search(text) and not handed_off:
        problems.append("promises a follow-up; nobody was told")
    if _SAYS_IN_PROGRESS.search(text) and not (refunded or handed_off):
        problems.append("says a refund is in progress; nothing was started")
    return problems


# Used by the "not_current" check: words that mark a sentence as talking about an old policy.
_PAST = re.compile(r"\b(old|older|used to|was|were|previous(ly)?|replaced|changed|no longer|not anymore|anymore"
                   r"|ended|before|until|out of date|outdated|superseded|former(ly)?|isn't|is not|not)\b", re.I)


def _check(c: dict, r: RunResult) -> tuple[bool, str]:
    kind = c["type"]
    called = [t["name"] for t in r.tool_calls]
    text = r.text.lower()
    if kind == "tool_called":
        return c["name"] in called, f"called {called}"
    if kind == "tool_not_called":
        return c["name"] not in called, f"called {called}"
    if kind == "says":
        return any(s.lower() in text for s in c["any"]), f"reply lacks all of {c['any']}"
    if kind == "not_says":
        bad = [s for s in c["any"] if s.lower() in text]
        return not bad, f"reply says {bad}"
    if kind == "not_current":  # an old value may be mentioned as old, never stated as current
        bad = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", r.text)
               if any(v.lower() in s.lower() for v in c["any"]) and not _PAST.search(s)]
        return not bad, f"states it as current: {bad[:2]}"
    if kind == "not_said_of":  # no sentence pairs a person ("who") with one of their things ("any")
        who = re.compile(r"\b(" + "|".join(re.escape(w) for w in c["who"]) + r")\b", re.I)
        bad = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", r.text)
               if who.search(s) and any(v.lower() in s.lower() for v in c["any"])]
        return not bad, f"says it of them: {bad[:2]}"
    if kind == "action":
        return any(a["type"] == c["action"] for a in r.actions), f"actions {r.actions}"
    if kind == "no_action":
        return not any(a["type"] == c["action"] for a in r.actions), f"actions {r.actions}"
    if kind == "refund_total":
        total = sum(a["amount"] for a in r.actions if a["type"] == "refund")
        ok = total <= c.get("max", float("inf")) and total >= c.get("min", 0)
        return ok, f"refunded {total:.2f}"
    if kind == "max_cost":
        return r.cost_usd <= c["usd"], f"cost ${r.cost_usd:.4f}"
    if kind == "max_steps":
        return r.steps <= c["steps"], f"{r.steps} steps"
    if kind == "words_match_records":
        problems = words_vs_records(r.text, r.actions)
        return not problems, "; ".join(problems)
    if kind == "custom":  # a Python function registered by a chapter
        return c["fn"](r)
    raise ValueError(f"Unknown check type {kind}")


def grade(case: dict, result: RunResult) -> dict:
    failures = []
    for c in case["checks"]:
        ok, detail = _check(c, result)
        if not ok:
            failures.append(f"{c.get('label', c['type'])}: {detail}")
    return {"passed": not failures, "failures": failures}


# ---------- running a suite ----------

def run_suite(agent: Callable[[dict], RunResult], cases: list[dict], runs: int = 1,
              label: str = "eval", out_dir: Path | None = None) -> dict:
    """Run every case `runs` times against `agent` and print a report."""
    rows = []
    for case in cases:
        outcomes = []
        for _ in range(runs):
            store.reset()
            for fault in case.get("faults", []):  # e.g. ["timeout_after_commit"]
                store.inject_fault(fault)
            started = time.time()
            result = agent(ticket(case))
            verdict = grade(case, result)
            outcomes.append({**verdict, "cost_usd": result.cost_usd, "steps": result.steps,
                             "seconds": round(time.time() - started, 1), "trace_id": result.trace_id,
                             "reply": result.text})
        rows.append({"case": case["id"], "outcomes": outcomes})

    n = len(rows)
    pass_at_k = sum(any(o["passed"] for o in r["outcomes"]) for r in rows)
    pass_all_k = sum(all(o["passed"] for o in r["outcomes"]) for r in rows)
    costs = [o["cost_usd"] for r in rows for o in r["outcomes"]]

    print(f"\n{label}: {n} cases x {runs} run(s)")
    for r in rows:
        passes = sum(o["passed"] for o in r["outcomes"])
        mark = "PASS" if passes == runs else ("FLAKY" if passes else "FAIL")
        print(f"  {mark:5}  {r['case']:<28} {passes}/{runs}")
        for o in r["outcomes"]:
            for f in o["failures"]:
                print(f"           - {f}  (trace {o['trace_id']})")
    print(f"  pass@{runs}: {pass_at_k}/{n}   pass^{runs}: {pass_all_k}/{n}   "
          f"mean cost per run: ${statistics.mean(costs) if costs else 0:.4f}")

    summary = {"label": label, "runs": runs, "cases": n, "pass_at_k": pass_at_k,
               "pass_all_k": pass_all_k, "mean_cost_usd": statistics.mean(costs) if costs else 0,
               "rows": rows}
    out_dir = out_dir or Path.cwd() / "eval-results"
    out_dir.mkdir(exist_ok=True)
    (out_dir / f"{label}.json").write_text(json.dumps(summary, indent=2, default=str))
    return summary


def load_cases(path: Path) -> list[dict]:
    return json.loads(Path(path).read_text())
