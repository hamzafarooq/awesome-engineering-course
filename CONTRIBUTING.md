# Help improve the course

Found a typo, a broken link, a confusing sentence or a bug in the code? Fixes from learners make this course better for everyone. You don't need to clone anything to send one.

## Fix something on a page (two minutes)

1. On any course page, scroll to the end and click **Suggest a change**.
2. GitHub opens that page's text in its editor. Sign in if asked; GitHub makes your own copy (a fork) for you.
3. Make the edit, then click **Commit changes…** and **Propose changes**.
4. Click **Create pull request**. That's it: we review it and reply there.

Lesson pages are Markdown files in [`docs/`](docs/), so you can also browse there and click the pencil icon on any file.

## Report a problem instead

Not sure what the fix is? Click **Report a problem** at the end of the page, or [open an issue](https://github.com/hamzafarooq/awesome-engineering-course/issues/new/choose). Say which page and what's wrong or unclear. Screenshots help.

## Change the code

For a bug in `chapters/` or `shared/`, or a bigger change to a lesson, [open an issue](https://github.com/hamzafarooq/awesome-engineering-course/issues/new/choose) first so we can agree on the fix. Then:

```bash
git clone https://github.com/<you>/awesome-engineering-course && cd awesome-engineering-course
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
cd chapters/02-harness-engineering && python -m pytest -q --solution   # offline, free
```

Run the tests for the chapter you changed (`--solution` tests the reference answers) and say in the pull request what you ran.

## What we merge

- Fixes to mistakes, broken links, unclear wording and bugs: yes, gladly.
- New sections, chapters or tools: open an issue first; the course follows one plan and one voice.
- Never commit API keys or `.env` files.

By sending a pull request you agree that code you add is under the [Apache License 2.0](LICENSE) and lesson text under [CC BY-NC 4.0](LICENSE-CONTENT), like the rest of the course.
