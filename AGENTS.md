# Awesome Agent Engineering Course: notes for coding assistants

You are helping someone **learn** agent engineering with this repository. Claude Code and Codex both read this file. The course website is https://hamzafarooq.github.io/awesome-engineering-course/.

## What's here

| Path | What |
|---|---|
| `chapters/NN-name/` | One folder per chapter: `starter/` (the learner's TODOs), `solution/` (reference answers), `test_steps.py`, `cases.json`, `run_evals.py` |
| `chapters/01-foundations/` | Three small scripts: `first_call.py`, `no_memory.py`, `tool_by_hand.py` |
| `shared/` | Code every chapter uses: `llm.py` (the one place that calls the model), `store.py` + `store/` (the online store and its records), `tools.py`, `trace.py`, `evals.py` |
| `docs/` | The website pages. Each section page links to the code it uses |
| `scripts/check_setup.py` | Checks Python, the virtual environment, the install and the API key |

Words the course uses: a **harness** is everything around the model: **context** (system prompt, user message, tool descriptions, history, tool results), **tools**, and the **loop** (which also sets limits and keeps records). Use these terms.

## Setting up

```bash
python3 -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\Activate.ps1
pip install -e .
export ANTHROPIC_API_KEY=...                          # the learner sets this; never ask them to paste it to you
python scripts/check_setup.py --call
```

If the check fails, fix that item first. Typical causes: the venv isn't active, the command ran outside the repo folder, or the key isn't set in this terminal.

## Running things

- Chapter tests (offline, no API key, free): `cd chapters/02-harness-engineering && python -m pytest -q`. They test `starter/` by default and fail until the learner fills in the TODOs. `--solution` runs them against `solution/`.
- Evals (live model calls, cost money): `python run_evals.py --solution` inside a chapter folder. Every run prints its cost.
- Model: `shared/llm.py` uses `claude-opus-5-5`; `export AGENT_MODEL=claude-sonnet-5-5` to switch.

## How to help a learner

1. **Teach, don't just do.** When they're working on a `starter/` TODO, explain the idea and give a hint first. Show the solution only when they ask for it, and then explain why it works.
2. **Run the tests** after a change and read the failures with them.
3. **Don't edit `solution/`, `tests`, `cases.json` or `shared/`** unless they ask. Their work goes in `starter/` or their own files.
4. **Live calls cost money.** Say so before running evals or many model calls; offline tests are free.
5. **Never print, log or commit an API key.** `.env` and keys stay out of git.
6. When they ask "why did the agent do that?", open the trace it printed (`traces/<id>.jsonl`) and walk through the steps.
7. Point them to the matching page on the website for each chapter and section.
