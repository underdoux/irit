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

## 0.2.0: design added

Adding irit-web, irit-android, a bigger irit-design and the irit-ui-auditor agent raised the
listing from ~535 to ~711 tok per session. The five coding agents and irit-team brought it to
~1,034 tok, and irit-cli (CLI-Anything) to **~1,123 tok** (each agent or skill costs 30-90 tok in the
listing; its full prompt loads only when used). The CLI-Anything method and catalog (~110 KB) stay on disk.
The Telegram bot runs outside Claude Code. Its connector adds two small MCP tools (`telegram_bot`, `telegram_send`), whose schemas Claude Code may load on demand. The design knowledge (about 1.2 MB of tables and
guides) is never loaded: `scripts/kb.js` returns only matching rows. Examples measured on
2026-12-16:

| Query | Output |
|---|---|
| `kb.js system "aplikasi fitness tracker mobile" --stack jetpack-compose` | ~2,000 chars (~500 tok): style, palette, fonts, landing, motion, 6 Compose rules |
| `kb.js search "lazycolumn jank" --in android --n 1` | ~500 chars (~125 tok) |
| 5 results from all tables | under 3,000 chars (test-enforced) |

For comparison, loading the UI UX Pro Max skill text plus its tables into context would cost
tens of thousands of tokens.

## 0.3.0: bug hunting added

`/irit-hunt` and its three agents (hunter, skeptic, referee) raised the listing from ~1,123 to
**~1,257 tok** per session (measured with `claude plugin details irit` on 2026-12-17). The hunt
itself costs three fresh agent contexts, so use it on a folder or branch, not on a one-line change.
The echo scan and the silent-failure checks were added inside existing skills and agents.

Not measured yet: a live A/B run on a real task (output tokens and number of tool calls).
