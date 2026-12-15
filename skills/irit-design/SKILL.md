---
name: irit-design
description: Design or critique any UI (web, mobile, dashboard) so it looks deliberate, not AI-generated. Generates a design system from 190+ product types, 89 styles, palettes and font pairings, then builds and checks against an anti-slop list.
---

Knowledge base (never paste whole files; query it): `KB="${CLAUDE_SKILL_DIR}/../../scripts/kb.js"`.

**1. Direction.** Name the subject, audience, primary job and one adjective for the feel. Reuse the project's existing tokens/components and `.irit/design.md` if present. Otherwise run `node "$KB" system "<brief>" [--stack <react|nextjs|vue|svelte|astro|html-tailwind|shadcn|jetpack-compose|flutter|react-native|swiftui|…>]`.

**2. Plan, then challenge it.** Write tokens: 4-6 named hex colors (text contrast ≥ 4.5:1), 1-2 typefaces with roles and a type scale, 4/8 spacing, radius/shadow, motion rule. Sketch the layout as one sentence plus an ASCII wireframe. If a similar brief would give the same plan, change that part and say why. Look up specifics on demand: `node "$KB" search "<words>" --in styles|colors|typography|landing|charts|icons|motion|ux-guidelines|app-interface`. Save the agreed system with `--save` (writes `.irit/design.md`).

**3. Build.** Real content; one primary action per screen; empty/loading/error states; visible focus; responsive (web: 360-1440 px) or adaptive (mobile: compact to expanded). For web follow irit-web, for Android follow irit-android.

**4. Anti-slop check** (fix every hit unless the brief asks for it): default purple-blue gradients; glass on everything; emoji as icons; centered everything; three identical feature cards; vague hero copy; uppercase eyebrow over every heading; numbered markers on non-sequences; the same soft shadow and radius on every element; low-contrast gray text; fade-up on every section; decoration with no job. More: `node "$KB" search "generic template" --in web`.

**Critique mode:** look at the real render (screenshot) first. Score hierarchy, typography, color, spacing, consistency, accessibility, copy 0-10, then the 5 fixes with the biggest gain. For an independent pass, send screenshots, paths and the `$KB` path to the irit-ui-auditor agent.
