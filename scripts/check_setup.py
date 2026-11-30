"""Check that your computer is ready for the course.

Run it from the awesome-engineering-course folder, with your virtual environment active:

    python scripts/check_setup.py           # quick checks, no API call
    python scripts/check_setup.py --call    # also make one tiny API call (costs a fraction of a cent)

It never prints your API key.
"""

import os
import sys
from pathlib import Path

ok = True


def check(label: str, passed: bool, fix: str = "") -> None:
    global ok
    print(f"  {'✓' if passed else '✗'} {label}")
    if not passed:
        ok = False
        if fix:
            print(f"      Fix: {fix}")


print("Checking your setup...\n")

check(f"Python 3.10 or newer (you have {sys.version.split()[0]})", sys.version_info >= (3, 10),
      "Install Python 3.10+ from python.org, then recreate the virtual environment.")

in_venv = sys.prefix != sys.base_prefix
check("A virtual environment is active", in_venv,
      "Run `source .venv/bin/activate` (Windows: `.venv\\Scripts\\activate`) from the awesome-engineering-course folder.")

root = Path.cwd()
check("You're in the awesome-engineering-course folder", (root / "shared").is_dir() and (root / "chapters").is_dir(),
      "Run `cd awesome-engineering-course` (the folder `git clone` created).")

try:
    import anthropic  # noqa: F401
    import shared  # noqa: F401
    installed = True
except ImportError:
    installed = False
check("The course code and its packages are installed", installed, "Run `pip install -e .` from the awesome-engineering-course folder.")

has_key = bool(os.environ.get("ANTHROPIC_API_KEY"))
check("An API key is set (ANTHROPIC_API_KEY)", has_key,
      "Run `export ANTHROPIC_API_KEY=your-key` (Windows PowerShell: `$env:ANTHROPIC_API_KEY=\"your-key\"`).")

# A coding assistant is recommended, not required: report it without failing the check.
import shutil
assistant = next((name for name in ("claude", "codex") if shutil.which(name)), None)
print(f"  {'✓' if assistant else '·'} A coding assistant is installed ({assistant or 'claude or codex'})")
if not assistant:
    print("      Optional: install Claude Code (curl -fsSL https://claude.ai/install.sh | bash)")
    print("      or Codex (npm install -g @openai/codex), then run it in this folder.")

if "--call" in sys.argv and ok:
    try:
        import anthropic
        reply = anthropic.Anthropic().messages.create(
            model="claude-opus-5-5", max_tokens=200,
            messages=[{"role": "user", "content": "Reply with the single word: ready"}],
        )
        text = "".join(b.text for b in reply.content if b.type == "text").strip()
        check(f"The API answered ({text!r})", True)
    except Exception as exc:  # show the error type, never the key
        check(f"The API call failed ({type(exc).__name__})", False,
              "Check that your key is correct and active in the Anthropic Console.")

print("\nAll set. Head to section 1.1." if ok else "\nFix the items marked ✗ and run this again.")
sys.exit(0 if ok else 1)
