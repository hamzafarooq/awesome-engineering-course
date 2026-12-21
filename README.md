# Awesome Agent Engineering Course

**Build the skills of a Forward Deployed Engineer.** A free, interactive course on building production-ready AI systems. Learn agent engineering from first principles, from your first model call to deploying reliable multi-agent systems: one support agent, grown one idea at a time into a team running a complete customer support system. You write every line yourself, in plain Python with no framework, with a test for every step, evals that measure your work and a trace of every run.

<a href="https://hamzafarooq.github.io/awesome-engineering-course/?film"><img src="docs/assets/video/course-film-email.jpg" width="720" alt="Watch the 60-second course film"></a>

**[Take the course →](https://hamzafarooq.github.io/awesome-engineering-course/)** · [Watch the 60 s film](https://hamzafarooq.github.io/awesome-engineering-course/?film) · [Set up your computer](docs/setup.md)

By [Hamza Farooq](https://www.linkedin.com/in/hamzafarooq/), founder of [Traversaal.ai](https://traversaal.ai) and adjunct professor at UCLA and UMN, who has taught AI engineering to 20K+ learners.

<br>

## What you'll build

Each chapter gives the same support agent one more ability. From Chapter 2 on, each one starts by watching the agent fail.

**1 · Foundations.** What an LLM is, your first call, and why a model needs tools: on its own it's a friend with no watch.

<a href="https://hamzafarooq.github.io/awesome-engineering-course/chapters/01-foundations/1-4-from-model-to-agent.html"><img src="docs/assets/readme/ch1-tools.jpg" width="100%" alt="A model is a friend with no watch: it can't tell the time in Tokyo without a tool"></a>

**2 · Harness Engineering.** Context, tools and a loop around the model: a working agent that looks up orders.

<a href="https://hamzafarooq.github.io/awesome-engineering-course/chapters/02-harness-engineering/2-5-the-agent-loop.html"><img src="docs/assets/readme/ch2-loop.jpg" width="100%" alt="The agent loop: call the model, run every tool it asks for, send all the results back, stop when it answers"></a>

**3 · Loop Engineering.** Let it move money, safely: receipts, budgets, an evidence check and safe retries.

<a href="https://hamzafarooq.github.io/awesome-engineering-course/chapters/03-loop-engineering/3-2-how-loops-go-wrong.html"><img src="docs/assets/readme/ch3-write-tools.jpg" width="100%" alt="Write tools move money: no undo, running twice can pay twice, and the proof is a receipt"></a>

<br>

## Table of contents

The course is ten chapters in four modules, plus a capstone. Module 1 is open; the next modules open one at a time.

<img src="docs/assets/readme/roadmap.jpg" width="100%" alt="The roadmap: Module 1 Build your harness from scratch (chapters 1-3), Module 2 What it knows and what it can do (4-6), Module 3 From one agent to a team (7-8), Module 4 Ship it (9, 10 and the capstone)">

| Chapter | Lessons | Main code | All code |
|---|---|---|---|
| 1. Foundations | [1.1 – 1.7](https://hamzafarooq.github.io/awesome-engineering-course/chapters/01-foundations/index.html) | [`first_call.py`](chapters/01-foundations/first_call.py), [`tool_by_hand.py`](chapters/01-foundations/tool_by_hand.py) | [`chapters/01-foundations/`](chapters/01-foundations/) |
| 2. Harness Engineering | [2.1 – 2.9](https://hamzafarooq.github.io/awesome-engineering-course/chapters/02-harness-engineering/index.html) | [`starter/agent.py`](chapters/02-harness-engineering/starter/agent.py) | [`chapters/02-harness-engineering/`](chapters/02-harness-engineering/) |
| 3. Loop Engineering | [3.1 – 3.9](https://hamzafarooq.github.io/awesome-engineering-course/chapters/03-loop-engineering/index.html) | [`starter/agent.py`](chapters/03-loop-engineering/starter/agent.py) | [`chapters/03-loop-engineering/`](chapters/03-loop-engineering/) |
| 4. Context Engineering | 🔒 coming next | | |
| 5. Tool Design | 🔒 | | |
| 6. Memory Architecture | 🔒 | | |
| 7. Orchestration Patterns | 🔒 | | |
| 8. Guardrails & Human Approval | 🔒 | | |
| 9. Evals for Agents | 🔒 | | |
| 10. Observability & Tracing | 🔒 | | |
| Capstone: Ship the Support Team | 🔒 | | |

Every lesson page is a Markdown file in [`docs/`](docs/), so you can read the course right here on GitHub too.

<br>

## How every chapter works

<img src="docs/assets/readme/evals.jpg" width="100%" alt="An eval run: every case three times, pass@3 means it passed at least once in three runs">

1. **Watch** a short video lesson for each section (2 to 4 minutes).
2. **Try** the idea in the browser: break it before you build it.
3. **Build** it in [`starter/`](chapters/02-harness-engineering/starter/), where the TODOs are. A finished [`solution/`](chapters/02-harness-engineering/solution/) is there if you get stuck.
4. **Prove** it works: offline tests for every build step (free, no API key), then evals that run the real model several times and report pass@k and the cost.
5. **Unlock** the next chapter with the quiz at the end.

<br>

## Quick start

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

Then run a chapter's tests, which fail until you fill in the TODOs:

```bash
cd chapters/02-harness-engineering
python -m pytest -q              # your code in starter/ (offline, free)
python run_evals.py --solution   # the reference agent on the real model (live calls cost money; it prints the cost)
```

**Learn with a coding assistant.** Open Claude Code or Codex *inside this folder*. Both read [`AGENTS.md`](AGENTS.md), which tells them to teach rather than hand you answers: they explain the idea, give a hint, run the tests with you and walk through traces.

```bash
claude      # Claude Code: curl -fsSL https://claude.ai/install.sh | bash
codex       # Codex: npm install -g @openai/codex
```

<br>

## What's in this repo

```
chapters/NN-name/   starter/ (your TODOs), solution/, test_steps.py, cases.json, run_evals.py
shared/             code every chapter uses
docs/               the course website: one Markdown file per lesson
scripts/            check_setup.py and the local site preview
```

| Shared file | What it does |
|---|---|
| [`shared/llm.py`](shared/llm.py) | The one place that calls the model: model choice, refusal fallback, cost |
| [`shared/trace.py`](shared/trace.py) | A small tracer: every run writes `traces/<id>.jsonl` |
| [`shared/evals.py`](shared/evals.py) | The eval runner: checks on what the agent said and did, pass@k and pass^k |
| [`shared/tools.py`](shared/tools.py) | Ready-made tools used from Chapter 2 on |
| [`shared/store/`](shared/store/) | Synthetic data for the online store the agent supports |

To run the website locally: `pip install mkdocs-material && mkdocs serve`, then open http://127.0.0.1:8000. The live site is built from `docs/` with `mkdocs build` and served by GitHub Pages from the `gh-pages` branch.

<br>

## Go deeper

**[FDE Build Series: Demo to Production](https://www.youtube.com/playlist?list=PLYqzmxXfTr4Q).** Long conversations with people who ship AI: evals, retrieval, inference, spec-driven development.

<a href="https://www.youtube.com/watch?v=r8qN4S7e2io&list=PLYqzmxXfTr4Q"><img src="docs/assets/img/fde-series/r8qN4S7e2io.jpg" width="24%" alt="Proving your AI works, with Hamza Farooq"></a>
<a href="https://www.youtube.com/watch?v=wdcUdIhBD_0&list=PLYqzmxXfTr4Q"><img src="docs/assets/img/fde-series/wdcUdIhBD_0.jpg" width="24%" alt="Spec-driven development, with Gayathri Keerthana"></a>
<a href="https://www.youtube.com/watch?v=Dm4kJ9Usx0I&list=PLYqzmxXfTr4Q"><img src="docs/assets/img/fde-series/Dm4kJ9Usx0I.jpg" width="24%" alt="Wormhole vectors for search, with Trey Grainger"></a>
<a href="https://www.youtube.com/watch?v=X9jtc7Cbwfg&list=PLYqzmxXfTr4Q"><img src="docs/assets/img/fde-series/X9jtc7Cbwfg.jpg" width="24%" alt="GPU inference, with Abi Aryan"></a>

- **[The Production Gap](https://boringbot.substack.com):** a weekly newsletter on taking AI from demo to production.
- **[FDEBench](https://fdebench.ai):** interview practice for AI and forward deployed engineers, with full rubrics.
- **Books:** [Forward Deployed Engineering Playbook](https://www.amazon.com/dp/1808820797) (Packt) · [Build an Advanced RAG Application (From Scratch)](https://www.manning.com/books/build-an-advanced-rag-application-from-scratch) (Manning) · [Claude Code: A Practitioner's Approach](https://traversaal.ai/academy/books/claude-code-a-practitioners-approach) (free web book)
- **Learn it live:** [the Forward Deployed Engineering Bootcamp](https://maven.com/boring-bot/ai-system-design), Hamza's live course.

<br>

## Questions, feedback and contributing

Spotted a mistake or a confusing bit? Every course page has a 💡 **Suggest a change** link: it opens that page in GitHub's editor and turns your edit into a pull request, with no setup. Or [report a problem](https://github.com/hamzafarooq/awesome-engineering-course/issues/new/choose) and we'll fix it. Details in [CONTRIBUTING.md](CONTRIBUTING.md).

If the course helps you, a ⭐ on the repo helps other people find it.

<br>

## Citation

If you use this course or its code in your own work, please cite it:

```bibtex
@misc{farooq2026agentengineering,
  author       = {Hamza Farooq},
  title        = {Awesome Agent Engineering Course},
  year         = {2026},
  publisher    = {GitHub},
  howpublished = {\url{https://github.com/hamzafarooq/awesome-engineering-course}}
}
```

## License

- **Code** (everything in `chapters/`, `shared/` and `scripts/`): [Apache License 2.0](LICENSE). Use it, change it, ship it, including commercially.
- **Lessons** (the text, videos, illustrations and diagrams in `docs/`): [Creative Commons Attribution-NonCommercial 4.0](LICENSE-CONTENT). Share and adapt them with credit to Hamza Farooq, but don't sell them or use them in paid training.

Copyright 2026 Hamza Farooq and Traversaal.ai.
