---
name: irit-cli
description: CLI-Anything inside irit. Find a ready agent CLI for a piece of software (GIMP, Blender, LibreOffice, OBS, Zotero, n8n and 100 more), or build a stateful, tested CLI harness for any software from its source so agents can drive it. Use for "control <app> from the terminal", "make <app> agent-usable", "CLI for <software>".
---

The CLI-Anything method and catalog live on disk; pull only what the current step needs.

```
KB="${CLAUDE_SKILL_DIR}/../../scripts/kb.js"
node "$KB" search "<software or task>" --in cli:catalog --n 3   # ready CLIs
node "$KB" search "<topic>" --in cli --n 3                      # method sections
node "$KB" show cli:harness <No>                                # one section in full
```

Harness sections: 3 analysis, 4 design, 5 implementation, 6 test plan, 7 tests, 8 test results, 9 SKILL.md, 10 packaging, 12 use the real software, 17 output checks, 18 test layers, 19 rules, 21 directory layout. Guides: `cli:mcp-backend`, `cli:auto-save-dry-run`, `cli:session-locking`, `cli:preview-methodology`, `cli:skill-generation`, `cli:pypi-publishing`.

## Use a ready CLI

1. Search the catalog. Show the user the match: name, what it does, what it needs, and its install command.
2. Installing changes their machine: ask before running the install command, and install only that one CLI. Check prerequisites first (`which <app>`, `python3 --version`).
3. Run it with `--json` and read `<command> --help` once; do not guess flags.

## Build a harness (no ready CLI)

Needs the software's source (local path or repo URL) and Python 3.10+ with `click` and `pytest`.

1. **Analyze** (section 3): find the backend engine, the data model and file formats, existing CLIs (`ffmpeg`, `melt`, `soffice`), and the undo/command system. Write the map to `<software>/agent-harness/<SOFTWARE>.md`.
2. **Design** (4): command groups by domain, project/session state, `--json` on every command, REPL as the default when run without a subcommand.
3. **Build** (5, 12, 21): `cli_anything/<software>/` namespace package (no `__init__.py` in `cli_anything/`). Call the real software for rendering and export; never reimplement it.
4. **Test** (6, 7, 18): `TEST.md` plan first, then `test_core.py` (unit, synthetic data) and `test_full_e2e.py` (real backend, verify output files by format and content, plus subprocess tests of the installed command). Missing software fails the test; it does not skip.
5. **Record** (8): run `pytest -v --tb=no`, append the real results to `TEST.md`.
6. **Skill** (9): write `skills/cli-anything-<software>/SKILL.md` so agents can use the CLI.
7. **Package** (10): `setup.py` with `find_namespace_packages(include=["cli_anything.*"])`, `pip install -e .`, check `which cli-anything-<software>`.

Publishing to PyPI or opening a PR to CLI-Hub is public and permanent: only when the user asks for it, after showing them what will be published.

Report: the CLI's command groups in one line each, the test count and result, and how to run it.
