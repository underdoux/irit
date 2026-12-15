---
name: irit-plan
description: Break a spec or big task into small ordered tickets that each fit one fresh context, with checks.
---

1. Read the spec (or the conversation) and `.irit/map.md`. List the files that will change.
2. Cut the work into **vertical slices**: each ticket delivers something testable end to end, blocks or is blocked by named tickets, and fits one session (aim: under ~15 files touched).
3. Group tickets into phases; each phase ends with a working, verifiable state.
4. For each ticket write: goal (1 line), files, interfaces it adds or changes, the test that proves it, and done-when.
5. Self-check: every spec requirement maps to a ticket; names and signatures match across tickets; risky inputs and failure modes each have a test; the plan is shorter than the code it describes.
6. Save to `docs/plans/<yyyy-mm-dd>-<name>.md` with a checkbox per ticket. Large plans: ask the user to approve before building. Then "Run /irit-build".
