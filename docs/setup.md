---
title: Set up your computer
description: Step-by-step setup for the course - install Python and git, clone the course repository, create a virtual environment, install the code, add your API key and check that everything works.
---

# Set up your computer

Every chapter in this course comes with code you'll read, run and change. All of it lives in one place: the course repository on GitHub, **[github.com/hamzafarooq/awesome-engineering-course](https://github.com/hamzafarooq/awesome-engineering-course)**. This page walks you through getting that code onto your computer and ready to run. It takes about fifteen minutes, and you only do it once.

If you've set up Python projects before, the short version is at the bottom of the page. If you haven't, don't worry: every step explains what it does and how to tell it worked.

## Step 1: Check you have Python and git

You need two programs:

- **Python 3.10 or newer**, the programming language the course uses.
- **git**, the tool that copies the course repository to your computer and keeps it up to date.

Open a terminal (on macOS, the Terminal app; on Windows, PowerShell) and type:

```bash
python3 --version
git --version
```

You should see something like `Python 3.12.4` and `git version 2.45.0`. On Windows, try `python --version` if `python3` isn't recognised.

If either command says "not found", install it first: Python from [python.org/downloads](https://www.python.org/downloads/) and git from [git-scm.com/downloads](https://git-scm.com/downloads). Then close the terminal, open a new one, and check again.

## Step 2: Clone the course repository

**Cloning** means making your own complete copy of the repository, with every file and folder in it, on your computer. Your copy is yours: you can change anything in it without affecting anyone else.

First, move to the folder where you keep projects (your home folder is fine), then clone:

```bash
cd ~
git clone https://github.com/hamzafarooq/awesome-engineering-course.git
```

git prints a few lines as it downloads, ending with `done`. You now have a folder called `awesome-engineering-course`. Move into it:

```bash
cd awesome-engineering-course
```

Take a look at what's inside:

```text
awesome-engineering-course/
├── chapters/        one folder of code per chapter
├── shared/          code the chapters share
├── docs/            the pages of this website
├── scripts/         helpers, like the setup check
└── pyproject.toml   the packages the course needs
```

**From now on, every command in the course is run from inside this `awesome-engineering-course` folder** unless a page says otherwise.

## Step 3: Create a virtual environment

A **virtual environment** is a private space for this project's Python packages, so that what you install for the course doesn't clash with anything else on your computer. Create one inside the course folder:

```bash
python3 -m venv .venv
```

This makes a hidden folder called `.venv`. Now **activate** it, which tells your terminal to use it:

=== "macOS and Linux"

    ```bash
    source .venv/bin/activate
    ```

=== "Windows (PowerShell)"

    ```powershell
    .venv\Scripts\Activate.ps1
    ```

You'll know it worked because your prompt now starts with `(.venv)`.

!!! warning "You'll do this every time"
    Activation only lasts for the terminal window you ran it in. **Every time you open a new terminal to work on the course, `cd` into `awesome-engineering-course` and activate again.** If a command fails with `ModuleNotFoundError`, a forgotten activation is the usual reason. Each section of the course reminds you at the top.

## Step 4: Install the course code

With the environment active, install everything the course needs:

```bash
pip install -e .
```

This reads `pyproject.toml` and installs the packages listed there, including Anthropic's Python library, which your code uses to talk to the model. The `-e .` part installs the course's own `shared` folder too, so every chapter can use it. It takes a minute and ends with `Successfully installed ...`.

## Step 5: Add your API key

To call a model, your code needs an **API key**: a long secret string that identifies your account and lets Anthropic bill your usage. Most examples cost a fraction of a cent per run, and from Chapter 1 on, your code prints the exact cost of every run so you always know what you're spending.

1. Sign in at the [Anthropic Console](https://console.anthropic.com/) and create a key under **API keys**.
2. Copy it, and make it available to your programs as an environment variable called `ANTHROPIC_API_KEY`:

=== "macOS and Linux"

    ```bash
    export ANTHROPIC_API_KEY=paste-your-key-here
    ```

    Like activation, this lasts only for the current terminal. To set it permanently, add that same line to the end of `~/.zshrc` (macOS) or `~/.bashrc` (Linux) and open a new terminal.

=== "Windows (PowerShell)"

    ```powershell
    $env:ANTHROPIC_API_KEY="paste-your-key-here"
    ```

    To set it permanently, run `setx ANTHROPIC_API_KEY "paste-your-key-here"` once and open a new terminal.

!!! danger "Keep your key secret"
    Treat your API key like a password. Never paste it into code, never commit it to git, and never share it in a screenshot. If it leaks, delete it in the Console and create a new one.

## Step 6: Check that everything works

The repository includes a small script that checks each of the steps above. Run it:

```bash
python scripts/check_setup.py
```

```text
Checking your setup...

  ✓ Python 3.10 or newer (you have 3.12.4)
  ✓ A virtual environment is active
  ✓ You're in the awesome-engineering-course folder
  ✓ The course code and its packages are installed
  ✓ An API key is set (ANTHROPIC_API_KEY)

All set. Head to section 0.1.
```

If any line shows ✗, it tells you how to fix it. When everything passes, you can also check that your key works with one tiny real call:

```bash
python scripts/check_setup.py --call
```

## Keeping your copy up to date

New chapters are added to the repository over time. To get them, run this from inside `awesome-engineering-course`:

```bash
git pull
```

If you've changed course files yourself, git may ask you to save or set aside your changes first. A simple habit that avoids this: do your exercises in new files, or make a copy of a chapter's starter file before changing it.

## If something goes wrong

| What you see | What it usually means | What to do |
|---|---|---|
| `command not found: python3` | Python isn't installed, or isn't on your path | Install it (step 1), then open a new terminal |
| `ModuleNotFoundError: No module named 'anthropic'` or `'shared'` | The environment isn't active, or step 4 didn't run | `cd awesome-engineering-course`, activate (step 3), then `pip install -e .` |
| `AuthenticationError` or "could not resolve authentication method" | The API key isn't set in this terminal, or is wrong | Set it again (step 5) and rerun the check |
| `No such file or directory: chapters/...` | You're not in the `awesome-engineering-course` folder | `cd awesome-engineering-course` and try again |

## The short version

For readers who've done this before:

```bash
git clone https://github.com/hamzafarooq/awesome-engineering-course.git
cd awesome-engineering-course
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
export ANTHROPIC_API_KEY=your-key
python scripts/check_setup.py
```

**You're ready. Start with [Chapter 0: Foundations](chapters/00-foundations/index.md).**
