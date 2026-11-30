---
title: Set up your computer
description: Clone the course repository, install the code, add your API key, and start Claude Code or Codex inside it. About fifteen minutes, once.
---

# Set up your computer

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Run every program in the course, with Claude Code or Codex open in the repo to help you.</p>
<span class="outcome-meta">About 15 minutes · once</span>
</div>

You need **Python 3.10+**, **git**, and an **Anthropic API key** ([create one](https://console.anthropic.com/)). Most runs cost a fraction of a cent, and from Chapter 2 on every run prints its cost.

## 1. Clone the repo

```bash
git clone https://github.com/hamzafarooq/awesome-engineering-course.git
cd awesome-engineering-course
```

Every command in the course runs from inside this folder.

## 2. Install the code

=== "macOS and Linux"

    ```bash
    python3 -m venv .venv
    source .venv/bin/activate
    pip install -e .
    ```

=== "Windows (PowerShell)"

    ```powershell
    python -m venv .venv
    .venv\Scripts\Activate.ps1
    pip install -e .
    ```

Your prompt now starts with `(.venv)`. Activate again in every new terminal.

## 3. Add your API key

=== "macOS and Linux"

    ```bash
    export ANTHROPIC_API_KEY=paste-your-key-here
    ```

=== "Windows (PowerShell)"

    ```powershell
    $env:ANTHROPIC_API_KEY="paste-your-key-here"
    ```

Never paste the key into code or commit it.

## 4. Start your coding assistant

Pick one. Both read the course's instructions file in the repo ([`AGENTS.md`](https://github.com/hamzafarooq/awesome-engineering-course/blob/main/AGENTS.md)), so they know how the course works: they explain, give hints on the exercises before answers, and run the tests for you.

=== "Claude Code"

    ```bash
    curl -fsSL https://claude.ai/install.sh | bash      # Windows: irm https://claude.ai/install.ps1 | iex
    claude
    ```

    [Claude Code docs](https://code.claude.com/docs/en/quickstart)

=== "Codex"

    ```bash
    npm install -g @openai/codex     # needs Node.js 22+
    codex
    ```

    [Codex on GitHub](https://github.com/openai/codex)

Run it **inside** `awesome-engineering-course`, then ask it:

```text
Check my setup for the course and fix anything that fails.
```

## 5. Check it works

```bash
python scripts/check_setup.py --call
```

```text
  ✓ Python 3.10 or newer
  ✓ A virtual environment is active
  ✓ You're in the awesome-engineering-course folder
  ✓ The course code and its packages are installed
  ✓ An API key is set (ANTHROPIC_API_KEY)
  ✓ A coding assistant is installed (claude or codex)
  ✓ The API answered ('ready')
```

Any ✗ line says how to fix it.

??? info "If something goes wrong"
    | You see | Do this |
    |---|---|
    | `command not found: python3` | Install Python from [python.org](https://www.python.org/downloads/), open a new terminal |
    | `ModuleNotFoundError` | `cd awesome-engineering-course`, activate `.venv`, `pip install -e .` |
    | `AuthenticationError` | Set `ANTHROPIC_API_KEY` again in this terminal |
    | `command not found: claude` / `codex` | Open a new terminal; the installer adds it to your PATH |

??? info "Keep your copy up to date"
    New chapters land in the repo over time: run `git pull` inside the folder. Do your exercise work in the `starter/` files or your own copies.

[Start: Chapter 1 Foundations →](chapters/01-foundations/index.md){ .md-button .md-button--primary }
