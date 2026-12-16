---
name: irit-review
description: Review a diff, branch or PR for bugs that pass CI, security holes and needless code. One line per finding.
---

1. Get the change: `git diff`, `git diff <base>...HEAD`, or the PR diff. Read the changed hunks plus the code they call.
2. Check, worst first: wrong logic and edge cases; security at trust boundaries (injection, auth, secrets, unsafe deserialization, path traversal); data loss; silent failures (empty catch, catch that only logs and goes on, a default or fallback returned on error with no log, broad catch, `?.` skipping work that must happen); broken callers; concurrency; risky logic without a test; slow paths on real data; code that can be deleted; repo conventions in CLAUDE.md or `.irit/notes.md`.
3. For a big or risky diff, also ask the irit-reviewer agent for an independent pass and merge its findings. For a deep bug pass with false positives filtered out, use `/irit-hunt -b <branch>`.
4. Output one line per finding: `path:line: <critical|major|minor>: <problem>. <fix>.` No praise, no style nits unless they change meaning. Nothing found: `No findings.` plus what you checked.
5. Fix the obvious ones only if the user asked for fixes; ask about the rest.

Receiving review: check each point against the code first; push back with evidence when it is wrong; fix the valid ones one at a time with a test.
