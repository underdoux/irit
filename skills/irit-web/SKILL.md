---
name: irit-web
description: Build or improve a website or web app UI end to end (landing page, SaaS, dashboard, store, portfolio) with a design system, stack-specific rules, accessibility, Core Web Vitals and a real-browser check.
---

`KB="${CLAUDE_SKILL_DIR}/../../scripts/kb.js"`. Query, never load whole guides.

1. **Context.** Detect the stack from `package.json`/config (Next.js, Vue/Nuxt, Svelte, Astro, Laravel, plain HTML + Tailwind…) and existing components/tokens. Reuse before adding. No stack yet: propose the lightest one that fits and ask once.
2. **Direction.** Use irit-design step 1-2 (`node "$KB" system "<brief>" --stack <name> --save`). For a landing page also `node "$KB" search "<goal>" --in landing`.
3. **Build in slices.** Layout and tokens first (CSS variables or Tailwind theme), then sections/components with every state, then content. Stack rules when unsure: `node "$KB" search "<topic>" --in stack:<name>`. Guides: `node "$KB" search "<topic>" --in web` (typography, color, layout, components, accessibility, motion, performance, copy, dashboards).
4. **Quality floor.** Semantic HTML, keyboard and visible focus, alt text, contrast ≥ 4.5:1, `prefers-reduced-motion`, no layout shift (sized media), LCP < 2.5 s, CLS < 0.1, INP < 200 ms. No horizontal scroll at 360 px.
5. **Verify.** Run the dev server or build (through squeeze for long logs). Screenshot 390 and 1440 px: with Playwright MCP if enabled (docs/INTEGRATIONS.md), otherwise `npx playwright screenshot` when Playwright is installed, otherwise ask the user for screenshots. Check the console for errors, click the main flow.
6. **Review.** Send screenshots, changed paths and the `$KB` path to the irit-ui-auditor agent; fix its top findings; re-check. Report what you saw, with the screenshot paths.
