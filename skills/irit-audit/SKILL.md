---
name: irit-audit
description: Audit a whole repo: bugs, security, scaling risks, untested risky code, slow paths, dead code, architecture. Ranked report.
---

1. Map it: `.irit/map.md` (refresh with `node "${CLAUDE_SKILL_DIR}/../../scripts/map.js" .`), entry points, dependencies, tests, CI.
2. Fan out with irit-scout for searches; read only the hot spots. For a verified bug list on the riskiest folders, run `/irit-hunt <path>` on them.
3. Look for: security (secrets in repo, injection, authz gaps, unsafe deps; run the ecosystem's audit command such as `npm audit` or `pip-audit` if installed), bugs, what breaks under real load, risky code without tests, slow paths, duplicated or dead code, shallow modules that should be merged, agent config risks (overbroad permissions, hooks running remote scripts, MCP servers with secrets in plain text).
4. Report the top 10 at most, ranked by risk × effort: `#. [severity] area — problem — fix — effort (S/M/L)`. Then one line: what you did not check.
5. Change nothing unless the user picks items to fix.
