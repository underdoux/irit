---
name: irit-design
description: Design or critique UI so it looks deliberate, not AI-generated: pick a design system, build, then check against an anti-slop list.
---

**Before building:** name the product type, audience and one adjective for the feel. Pick and write down tokens: 1 brand color + neutrals + 1 accent with contrast ≥ 4.5:1 for text; one font pair (display + text) with a type scale; spacing on a 4/8 px grid; radius and shadow style; motion rule (150-250 ms, respects `prefers-reduced-motion`). Reuse the project's existing tokens/components if any.

**While building:** real content, not lorem ipsum; one clear primary action per screen; consistent alignment; empty, loading and error states; keyboard focus visible; responsive at 390, 768, 1440 px.

**AI-slop check** (fix every hit): purple-to-blue gradients by default; glassmorphism everywhere; emoji as icons; centered everything; three identical feature cards; vague hero copy ("Unlock the power of…"); random rounded pill badges; inconsistent spacing; low-contrast gray text; stock 3D blobs; decorative animation with no purpose.

**Critique mode:** score hierarchy, typography, color, spacing, consistency, accessibility, copy 0-10 each, then list the 5 fixes with the biggest gain. If a browser or screenshot tool is available, look at the real render before judging.
