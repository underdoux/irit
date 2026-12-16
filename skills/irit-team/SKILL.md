---
name: irit-team
description: Split a larger coding job across irit's agents (architect, scout, builder, tester, debugger, reviewer, security, ui-auditor, bug hunters) so the main context stays small. Use for multi-step features, big bugs, or "use agents / work in parallel".
---

Each agent starts with an empty context and returns a short report. Give it everything it needs in the prompt: goal, paths, acceptance check, and the irit scripts path (`${CLAUDE_SKILL_DIR}/../../scripts`).

| Need | Agent | Runs in parallel? |
|---|---|---|
| Where is X, who calls Y | `irit-scout` (cheap model) | Yes, one per question |
| Design before code | `irit-architect` | No, first |
| Implement one ticket (1-3 files) | `irit-builder` | Yes, only if tickets touch different files |
| Test gaps, edge cases | `irit-tester` | Yes |
| Root cause of a failure | `irit-debugger` | Yes, one per distinct failure |
| Second-opinion review | `irit-reviewer` | After build |
| Security review | `irit-security` | After build, for code at trust boundaries |
| UI critique from screenshots | `irit-ui-auditor` | After UI work |
| Verified bug hunt | `irit-hunter` → `irit-skeptic` → `irit-referee` (see `/irit-hunt`) | No, in that order |

**Flow for a feature:** architect → split the plan into tickets → builder per ticket (parallel only when files do not overlap) → run the full suite yourself → reviewer + security in parallel → fix critical/high findings → irit-ship.

**Flow for a bug:** debugger (parallel per failure) → builder with the debugger's fix and test → echo scan (`/irit-fix` step 6) → reviewer.

**Flow for finding unknown bugs:** `/irit-hunt` → user picks → builder per `safe` item → full suite.

Rules: do small jobs yourself (an agent costs a fresh context); never let two builders edit the same file; check each report's claims (rerun the test command) before building on them; keep only the conclusions in your context.
