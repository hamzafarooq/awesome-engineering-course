"""Run Chapter 2's eval cases against your agent (and optionally the one-call baseline).

    python run_evals.py                      # your starter/agent.py, 1 run per case
    python run_evals.py --runs 3             # 3 runs per case: shows pass@3 and pass^3
    python run_evals.py --baseline           # also run the one-call baseline
    python run_evals.py --solution           # the finished solution instead of yours
"""

import argparse
import importlib.util
from pathlib import Path

import baseline
from shared.evals import load_cases, run_suite

HERE = Path(__file__).parent
parser = argparse.ArgumentParser()
parser.add_argument("--runs", type=int, default=1)
parser.add_argument("--baseline", action="store_true")
parser.add_argument("--solution", action="store_true")
args = parser.parse_args()

which = "solution" if args.solution else "starter"
spec = importlib.util.spec_from_file_location("agent", HERE / which / "agent.py")
agent = importlib.util.module_from_spec(spec)
spec.loader.exec_module(agent)

cases = load_cases(HERE / "cases.json")
if args.baseline:
    run_suite(baseline.run, cases, runs=args.runs, label="ch01-baseline")
run_suite(agent.run, cases, runs=args.runs, label=f"ch01-{which}")
