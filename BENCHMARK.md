# Token overhead: irit vs the plugins it replaces

Measured 2026-12-15 with Claude Code 2.1.347 (`claude plugin details`) plus the size of each
SessionStart hook's injected text (characters / 4 ≈ tokens). Only plugins installed on the test
machine were measured; the other 17 would add more.

| Setup | Skill/agent listing | SessionStart text | Per prompt | Fixed cost per session |
|---|---|---|---|---|
| caveman + ponytail + superpowers + impeccable | ~2,880 tok | ~2,760 tok (11,025 chars) | ~120 tok (caveman tracker) | **~5,640 tok** + 120 per prompt |
| irit | ~535 tok | ~460 tok (1,845 chars) | 0 | **~1,000 tok** |

About 82% less fixed overhead, before counting the other 17 plugins (ECC alone lists 328 skills
and 72 agents in its README).

On-invoke cost (paid when a skill fires), largest examples:

| Job | Before | irit |
|---|---|---|
| Brainstorm/spec | superpowers brainstorming ~4.4k | irit-spec ~220 |
| Plan | superpowers writing-plans ~2.5k | irit-plan ~210 |
| Execute plan | superpowers executing-plans ~4.9k | irit-build ~260 |
| Debug | superpowers systematic-debugging ~2.3k | irit-fix ~270 |

In a project with `.irit/`, session start also injects notes, map and last-session (capped at
about 1,000 tokens together). That spends tokens up front to avoid repeated searches and
re-discovery of build and test commands.

Not measured yet: a live A/B run on a real task (output tokens and number of tool calls).
