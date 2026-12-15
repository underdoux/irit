---
name: irit-build
description: Build a feature, change or planned ticket: scope, reuse first, test-first slices, verify, stop.
---

1. **Scope.** Restate the goal in one line. Ask one question only if a wrong guess changes what you build; otherwise pick the default and say which. Name what you skip.
2. **Look.** Check `.irit/map.md` and existing helpers before writing anything. Use irit-scout for broad searches.
3. **Plan.** Small task: 3-6 numbered lines in chat. Several modules: use /irit-plan first. With a plan file, work its tickets in order and tick each when its check passes.
4. **Test-first for non-trivial logic:** write the test, watch it fail for the right reason, write the minimum code, watch it pass, then tidy. Trivial wiring needs no test.
5. **Independent tickets** (no shared files): run them in parallel subagents, each with the ticket text, the files, and the check; review each result before merging it.
6. **Reach everything:** callers, config, exports, docs.
7. **Verify:** run tests, typecheck, lint, build (commands in `.irit/notes.md`). Paste the decisive line.
8. **Stop.** Report what changed, what you skipped, any risk. No polish nobody asked for.
