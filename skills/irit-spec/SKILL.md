---
name: irit-spec
description: Turn a raw idea into a short agreed spec before any code. Use for new features, products or "I want to build X".
---

1. **Look first.** Read the relevant code, `.irit/notes.md`, and existing docs so you ask nothing the repo already answers.
2. **Grill, one question at a time.** Ask only what changes the design: who uses it, the core job, what "done" looks like, constraints (stack, data, deadline), what is out of scope. Offer your recommended answer with each question so the user can just say yes.
3. **Push back on the framing** once: is there a smaller version, or a better problem inside the request?
4. **Play it back** in 5 lines or fewer and get a yes.
5. **Write `docs/specs/<yyyy-mm-dd>-<name>.md`** (skip for small work; keep it in chat): goal, users, must-haves, non-goals, data/interfaces, risks, acceptance checks. Use the project's own terms; add new terms to a glossary section.
6. Hand off: "Run /irit-plan" for multi-step work, or build directly if it fits one sitting.
