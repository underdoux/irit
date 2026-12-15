---
name: irit-fix
description: Fix a bug, failing test, regression or QA finding: reproduce, root cause, failing test, smallest fix, proof.
---

1. **Reproduce.** Run the failing command, or exercise the app/API/CLI as a user would, or write the smallest test that fails for the reported reason. Read the whole error. No repro: gather evidence (logs, `git log -p` on the area, `git bisect` for regressions) before touching code.
2. **Feedback loop.** Make the check fast and repeatable before investigating further.
3. **Root cause.** Trace the bad value back to where it starts. Compare with a working path. One hypothesis at a time, tested with one small change or print. Three failed hypotheses: stop and tell the user what you ruled out.
4. **Fix once, at the shared layer.** Grep every caller first. Smallest diff that fixes the cause. Keep existing validation and error handling.
5. **Prove it.** The repro now passes, a regression test stays in the suite, the full suite passes. Paste the decisive output line.
6. **Report:** cause, fix, proof, in one line each, plus anything unchecked.

Never: patch the symptom, weaken or skip a test, add sleeps or retries to hide timing, or claim fixed before step 5.
