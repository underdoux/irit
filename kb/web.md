# irit web guide

Each section is found by `node scripts/kb.js search "<words>" --in web`. Written for irit in its own words; ideas credited in THIRD_PARTY_NOTICES.md.

## Brief before pixels
keywords: brief, plan, direction, audience, subject, tokens, start, new site, landing
- Name the subject, the audience and the one job of the page before choosing any style.
- Write a short plan: 4-6 named colors with hex, 1-2 typefaces with roles, a layout idea as one sentence plus an ASCII wireframe, 2-3 principles unique to this brief.
- Run `node scripts/kb.js system "<brief>"` for a starting point, then change whatever reads like a default.
- Review the plan against the brief: if a similar prompt would give the same plan, revise that part and say why.
- Save the final tokens with `--save` (or in `.irit/design.md`) so later sessions stay consistent.

## Generic look to avoid
keywords: ai slop, generic, template, default, cliche, distinctive, unique, anti-pattern
- Cream background + serif display + clay accent; near-black + one neon accent; newspaper hairlines everywhere.
- Everything in identical rounded cards with the same soft shadow and decorative gradient washes.
- Uppercase tracked eyebrow over every heading, dot-separated meta strings, arrows appended to every link.
- Numbered markers (01/02/03) on content that is not a sequence; one word in a headline styled differently.
- Fade-up on every section and hover lift on every card. Keep one orchestrated moment instead.
- These are fine when the brief asks for them. Otherwise spend the freedom elsewhere.

## Typography
keywords: font, typeface, type scale, line length, heading, body, readability, pairing
- One or two families. If two, make the contrast obvious (serif vs sans, condensed vs wide).
- Use a modular scale (1.2-1.333) and 3-4 weights at most. Body 16-18px, line-height 1.5-1.7.
- Keep lines under ~75 characters; serif body gets a little more line-height.
- Find pairings: `node scripts/kb.js search "<mood>" --in typography`.
- Load fonts with `font-display: swap` and preconnect; subset when possible.

## Color and contrast
keywords: color, palette, contrast, dark mode, theme, tokens, wcag, accent
- Define tokens: primary/on-primary, secondary, accent, background, foreground, muted, border, destructive, ring.
- Text contrast ≥ 4.5:1 (large text and icons ≥ 3:1). Never rely on color alone for meaning.
- Dark mode: re-tune, do not invert. Lower saturation, avoid pure #000 behind long text.
- Palettes by product type: `node scripts/kb.js search "<product>" --in colors`.

## Layout and responsive
keywords: layout, grid, responsive, breakpoint, mobile, spacing, container, flex, viewport
- Mobile first. Check 360, 390, 768, 1024, 1440 px. No horizontal scroll at any width.
- Spacing on a 4/8 px scale; one container max-width; consistent section rhythm.
- Use CSS grid for page structure, flex for components, `clamp()` for fluid type and spacing.
- Touch targets ≥ 44px with ≥ 8px gaps. Images get width/height or aspect-ratio to stop layout shift.

## Components and states
keywords: component, button, form, input, modal, card, empty state, loading, error, toast
- Every interactive component has default, hover, focus-visible, active, disabled, loading.
- Every data view has empty, loading (skeleton), error with a fix, and success.
- Forms: label above field, validate on blur or submit, errors next to the field and say how to fix.
- Buttons name the result ("Save changes"), and the same word appears in the confirmation.
- Reuse the project's existing components and tokens before adding new ones.

## Accessibility floor
keywords: accessibility, a11y, keyboard, focus, aria, screen reader, semantic, alt text, reduced motion
- Semantic HTML first (button, nav, main, h1-h6 in order); ARIA only to fill gaps.
- Visible focus on everything focusable; logical tab order; skip link on long pages.
- Alt text describes purpose; decorative images get empty alt.
- Respect `prefers-reduced-motion`; no autoplay with sound; nothing flashes more than 3 times a second.
- Rules on demand: `node scripts/kb.js search "<issue>" --in ux-guidelines`.

## Motion
keywords: animation, motion, transition, gsap, framer, easing, duration, scroll
- Motion answers a user action or draws attention once. 150-250 ms for UI, 300-500 ms for large moves.
- Animate transform and opacity only; avoid animating layout properties.
- One page-load sequence beats many scattered effects.
- Patterns: `node scripts/kb.js search "<effect>" --in motion`.

## Performance budget
keywords: performance, speed, lcp, cls, inp, core web vitals, bundle, image, lazy, lighthouse
- Targets: LCP < 2.5 s, CLS < 0.1, INP < 200 ms on a mid phone.
- Images: modern formats (AVIF/WebP), `srcset`/`sizes`, lazy below the fold, priority for the hero.
- Ship less JS: server-render, split routes, no heavy library for one effect.
- React specifics: `node scripts/kb.js search "<issue>" --in react-performance`.

## Copy in the interface
keywords: copy, text, microcopy, cta, headline, error message, writing, content
- Real content, never lorem ipsum. Name things by what users understand, not by how the system works.
- Active voice, sentence case, no filler. Errors say what happened and how to fix it, without apology.
- Empty screens invite the next action.

## Stack rules
keywords: react, nextjs, vue, nuxt, svelte, astro, angular, tailwind, shadcn, laravel, threejs, stack, framework
- Detect the stack from package.json and config files; follow its conventions before your own.
- Stack guidelines: `node scripts/kb.js search "<topic>" --in stack:<name>` (list with `node scripts/kb.js list`).
- Tailwind: put tokens in the theme config or CSS variables, not repeated arbitrary values.

## Verify in a real browser
keywords: verify, test, screenshot, playwright, browser, visual, qa, review, lighthouse
- Look at the real render before calling UI done: screenshots at mobile and desktop widths.
- With Playwright MCP enabled (see docs/INTEGRATIONS.md) open the page, click the main flow, check console errors.
- Then send the screenshots and diff to the irit-ui-auditor agent for an independent critique.
- Fix the top 5 findings by impact; re-check.

## Landing pages
keywords: landing, hero, conversion, cta, pricing, testimonial, marketing, saas
- Hero opens with the most characteristic thing in the subject's world, not a generic stat block.
- One primary CTA repeated at natural decision points; proof near the CTA.
- Section patterns by goal: `node scripts/kb.js search "<goal>" --in landing`.

## Dashboards and data
keywords: dashboard, chart, table, data, admin, analytics, kpi, graph
- Lead with the 3-5 numbers that drive decisions; details on demand.
- Pick charts by data type: `node scripts/kb.js search "<data>" --in charts`.
- Tables: right-align numbers, sticky header, sort and filter, empty and loading rows.
