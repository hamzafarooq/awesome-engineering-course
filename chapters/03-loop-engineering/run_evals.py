"""Run Chapter 3's eval cases, and measure how often the reply disagrees with the store's records.

    python run_evals.py                      # your starter/agent.py, 1 run per case
    python run_evals.py --runs 3             # 3 runs per case: shows pass@3 and pass^3
    python run_evals.py --naive --runs 3     # also the naive agent from 3.1, for before and after
    python run_evals.py --solution           # the finished solution instead of yours
"""

import argparse
import importlib.util
import sys
from pathlib import Path

from shared.evals import load_cases, run_suite

HERE = Path(__file__).parent
MATCH_LABEL = "reply matches the store's records"


def load(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module  # dataclasses need the module registered
    spec.loader.exec_module(module)
    return module


def mismatch_rate(summary: dict) -> tuple[int, int]:
    """How many runs had a reply that disagreed with the store's records, out of all runs."""
    outcomes = [o for row in summary["rows"] for o in row["outcomes"]]
    bad = sum(any(f.startswith(MATCH_LABEL) for f in o["failures"]) for o in outcomes)
    return bad, len(outcomes)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--runs", type=int, default=1)
    parser.add_argument("--naive", action="store_true", help="also run naive_agent.py (before)")
    parser.add_argument("--solution", action="store_true", help="run solution/ instead of starter/")
    args = parser.parse_args()

    cases = load_cases(HERE / "cases.json")
    which = "solution" if args.solution else "starter"
    agents = []
    if args.naive:
        agents.append(("ch02-naive", load("naive_agent", HERE / "naive_agent.py")))
    agents.append((f"ch02-{which}", load(f"agent_{which}", HERE / which / "agent.py")))

    rates = []
    for label, agent in agents:
        summary = run_suite(agent.run, cases, runs=args.runs, label=label)
        rates.append((label, *mismatch_rate(summary)))

    print("\nReply disagrees with the store's records:")
    for label, bad, total in rates:
        print(f"  {label:<16} {bad}/{total} runs ({100 * bad / total:.0f}%)")


if __name__ == "__main__":
    main()
