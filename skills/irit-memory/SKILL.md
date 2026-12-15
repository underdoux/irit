---
name: irit-memory
description: Project memory: set up .irit/ notes and map, write a handoff for the next session, or find what was done before.
---

**Setup** (`/irit-memory init`): create `.irit/` in the project root; write `.irit/notes.md`, at most ~30 lines, one fact per line: `build:` `test:` `lint:` `run:` with exact commands (run each once to verify), layout, conventions and gotchas you confirmed. Run `node "${CLAUDE_SKILL_DIR}/../../scripts/map.js" .`. Ask whether `.irit/` should be committed or git-ignored.

**Handoff** (`/irit-memory handoff`, or before stopping mid-task): in `.irit/last-session.md`, replace any `## Handoff` section with: goal, done, next step, open questions, files that matter. 10 lines max. The session hooks keep the branch and edited-file lines above it current and inject it next session.

**Recall** ("what did we do about X"): grep `.irit/`, `docs/plans/`, `docs/specs/`, and `git log --oneline -S <term>` / `git log --grep <term>` before answering. Say where the answer came from.

Keep notes true: add a line when you learn a durable fact; fix or delete a line that proved wrong. Never store secrets.
