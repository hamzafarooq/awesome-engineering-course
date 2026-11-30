# Awesome Agent Engineering Course

*Ten concepts, from one agent to multi-agent systems.*

**Take the course at [learn.fdebench.ai](https://learn.fdebench.ai).**

**A free, hands-on course on building AI agents.** It starts from the very beginning, with what a large language model is and a model connected to a single tool, and builds up one idea at a time to a team of agents running a complete customer support system. You write the code yourself, with tests for every step, evals to measure your work, and a trace of every run.

By [Hamza Farooq](https://www.linkedin.com/in/hamzafarooq/), founder of [Traversaal.ai](https://traversaal.ai), adjunct professor at UCLA and UMN.

## Course map

Every page of the course website is a Markdown file in [`docs/`](docs/), and every program is in [`chapters/`](chapters/).

### 1. Foundations ([code](chapters/01-foundations/))

| Section | Code |
|---|---|
| [Overview and setup](docs/chapters/01-foundations/index.md) | |
| [1.1 What is a large language model?](docs/chapters/01-foundations/1-1-what-is-an-llm.md) | |
| [1.2 Talking to an LLM from code](docs/chapters/01-foundations/1-2-talking-to-an-llm.md) | [`first_call.py`](chapters/01-foundations/first_call.py), [`no_memory.py`](chapters/01-foundations/no_memory.py) |
| [1.3 What an LLM can't do on its own](docs/chapters/01-foundations/1-3-what-an-llm-cant-do.md) | |
| [1.4 From model to agent: tools](docs/chapters/01-foundations/1-4-from-model-to-agent.md) | [`tool_by_hand.py`](chapters/01-foundations/tool_by_hand.py) |
| [1.5 What is a harness?](docs/chapters/01-foundations/1-5-what-is-a-harness.md) | |
| [1.6 Should this be an agent at all?](docs/chapters/01-foundations/1-6-should-this-be-an-agent.md) | |
| [1.7 Recap and what's next](docs/chapters/01-foundations/1-7-recap.md) | |

### 2. Harness Engineering ([code](chapters/02-harness-engineering/))

| Section | Code |
|---|---|
| [Overview](docs/chapters/02-harness-engineering/index.md) | |
| [2.1 See it break](docs/chapters/02-harness-engineering/2-1-see-it-break.md) | [`baseline.py`](chapters/02-harness-engineering/baseline.py) |
| [2.2 What a harness is](docs/chapters/02-harness-engineering/2-2-what-a-harness-is.md) | [`system_prompt.md`](chapters/02-harness-engineering/system_prompt.md) |
| [2.3 Step 1: your first tool](docs/chapters/02-harness-engineering/2-3-your-first-tool.md) | [`starter/agent.py`](chapters/02-harness-engineering/starter/agent.py) |
| [2.4 Step 2: give it context](docs/chapters/02-harness-engineering/2-4-give-it-context.md) | [`starter/agent.py`](chapters/02-harness-engineering/starter/agent.py) |
| [2.5 Step 3: the agent loop](docs/chapters/02-harness-engineering/2-5-the-agent-loop.md) | [`starter/agent.py`](chapters/02-harness-engineering/starter/agent.py) |
| [2.6 Step 4: record every step](docs/chapters/02-harness-engineering/2-6-record-every-step.md) | [`shared/trace.py`](shared/trace.py) |
| [2.7 Measure it](docs/chapters/02-harness-engineering/2-7-measure-it.md) | [`cases.json`](chapters/02-harness-engineering/cases.json), [`run_evals.py`](chapters/02-harness-engineering/run_evals.py), [`shared/evals.py`](shared/evals.py) |
| [2.8 In production](docs/chapters/02-harness-engineering/2-8-in-production.md) | |
| [2.9 Exercises and project](docs/chapters/02-harness-engineering/2-9-exercises-and-project.md) | [`solution/agent.py`](chapters/02-harness-engineering/solution/agent.py), [`test_steps.py`](chapters/02-harness-engineering/test_steps.py) |

### Chapters being written

| Chapter | Outline |
|---|---|
| 3. Loop Engineering | [overview](docs/chapters/03-loop-engineering/index.md) · [3.1](docs/chapters/03-loop-engineering/3-1-see-it-break.md) [`naive_agent.py`](chapters/03-loop-engineering/naive_agent.py) · [3.2](docs/chapters/03-loop-engineering/3-2-how-loops-go-wrong.md) · [3.3](docs/chapters/03-loop-engineering/3-3-a-write-tool-with-receipts.md) · [3.4](docs/chapters/03-loop-engineering/3-4-budgets.md) · [3.5](docs/chapters/03-loop-engineering/3-5-the-evidence-check.md) · [3.6](docs/chapters/03-loop-engineering/3-6-safe-retries.md) · [3.7](docs/chapters/03-loop-engineering/3-7-measure-it.md) [`cases.json`](chapters/03-loop-engineering/cases.json) [`run_evals.py`](chapters/03-loop-engineering/run_evals.py) · [3.8](docs/chapters/03-loop-engineering/3-8-in-production.md) · [3.9](docs/chapters/03-loop-engineering/3-9-exercises-and-project.md): [`starter/agent.py`](chapters/03-loop-engineering/starter/agent.py), [`solution/agent.py`](chapters/03-loop-engineering/solution/agent.py), [`test_steps.py`](chapters/03-loop-engineering/test_steps.py), [`system_prompt.md`](chapters/03-loop-engineering/system_prompt.md) |
| 4. Context Engineering | [outline](docs/chapters/04-context-engineering.md) |
| 5. Tool Design | [outline](docs/chapters/05-tool-design.md) |
| 6. Memory Architecture | [outline](docs/chapters/06-memory-architecture.md) |
| 7. Orchestration Patterns | [outline](docs/chapters/07-orchestration-patterns.md) |
| 8. Guardrails & Human Approval | [outline](docs/chapters/08-guardrails-and-human-approval.md) |
| 9. Evals for Agents | [outline](docs/chapters/09-evals-for-agents.md) |
| 10. Observability & Tracing | [outline](docs/chapters/10-observability-and-tracing.md) |
| Capstone: Ship the Support Team | [outline](docs/chapters/capstone.md) |
| Interview prep (optional) | [page](docs/interview-prep.md) |

## Get started

Step by step, with fixes for common problems: [Set up your computer](docs/setup.md). The short version:

```bash
git clone https://github.com/hamzafarooq/awesome-engineering-course.git
cd awesome-engineering-course
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
export ANTHROPIC_API_KEY=...

python scripts/check_setup.py --call                 # check everything is ready
python chapters/01-foundations/first_call.py         # your first LLM call
```

Then open a coding assistant **inside this folder**, so it can explain the code, give hints on the exercises and run the tests with you. Both read [`AGENTS.md`](AGENTS.md):

```bash
claude      # Claude Code: curl -fsSL https://claude.ai/install.sh | bash
codex       # Codex: npm install -g @openai/codex
```

## Shared code

| File | What it is |
|---|---|
| [`shared/llm.py`](shared/llm.py) | One place that calls the model: model choice, refusal fallback, cost |
| [`shared/trace.py`](shared/trace.py) | A small tracer: every run writes `traces/<id>.jsonl` |
| [`shared/evals.py`](shared/evals.py) | The eval runner: checks on what the agent said and did, pass@k and pass^k |
| [`shared/tools.py`](shared/tools.py) | Ready-made tools used from Chapter 2 on |
| [`shared/store/`](shared/store/) | Synthetic data for the later chapters' online store |

## Run the course website locally

```bash
pip install mkdocs-material
mkdocs serve        # http://127.0.0.1:8000
```

Pushing to `main` publishes the site to GitHub Pages ([`.github/workflows/site.yml`](.github/workflows/site.yml)).

## Go deeper

- [The Production Gap](https://boringbot.substack.com): weekly newsletter on taking AI from demo to production.

## License

- **Code** (everything in `chapters/`, `shared/` and `scripts/`): [Apache License 2.0](LICENSE). Use it, change it, ship it, including commercially.
- **Lessons** (the text, videos, illustrations and diagrams in `docs/`): [Creative Commons Attribution-NonCommercial 4.0](LICENSE-CONTENT). Share and adapt them with credit to Hamza Farooq, but don't sell them or use them in paid training.

Copyright 2026 Hamza Farooq and Traversaal.ai.
