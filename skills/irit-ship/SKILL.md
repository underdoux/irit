---
name: irit-ship
description: Get a finished change ready to merge: full checks, review, commit message, PR body. Use for "ship", "commit", "open a PR".
---

1. **Checks:** typecheck, lint, build and the full test suite. Fix and rerun until green, or stop and say exactly what still fails.
2. **Review** the whole diff with /irit-review. Fix criticals before going on.
3. **Docs:** update README, changelog or docs the change makes wrong.
4. **Commit** (only when the user asked): Conventional Commits, `<type>(<scope>): <imperative summary ≤60 chars>`, a 1-3 line why when not obvious, plus any trailers the project requires. Follow the repo's style if `git log --oneline -10` differs.
5. **PR** (only when asked): repo template if any; else a Before/After pair in plain words, what changed, how it was tested (commands + result), risks and rollback.
6. Never force-push, merge, deploy or delete branches without the user's word.
