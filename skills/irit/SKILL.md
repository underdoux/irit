---
name: irit
description: Switch or check the irit level (lite, full, ultra, off). Use for /irit, "irit status", "normal mode".
---

The rules are already in context from the session hook. This skill only changes the level.

- `/irit <level>`: run `node "${CLAUDE_SKILL_DIR}/../../scripts/mode.js" <level>`. Add `--project <project dir>` when the user says "for this project". Then follow the new level from your next reply on; the hook applies it to new sessions.
- `/irit status` or no argument: report the level named on the `IRIT MODE:` line in context. Change nothing.
- "normal mode" or "stop irit": treat as `/irit off`.

Levels:
- lite: terse output only.
- full: terse output, smallest complete change, root cause first, verify before claiming. Default.
- ultra: full, plus fragments allowed.
- off: no rules injected, read guard off.

Reply with one line naming the new level.
