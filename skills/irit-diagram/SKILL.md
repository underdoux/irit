---
name: irit-diagram
description: Turn an idea, plan or codebase into a clear diagram (architecture, flow, sequence, state, ERD, timeline) as Mermaid or one HTML file.
---

1. Pick the type from the question: architecture (components, boundaries), workflow/flowchart (steps, branches), sequence (calls over time), data flow (sources → transforms → stores), state/lifecycle (states, events, retries), ERD (tables, keys, cardinality), timeline/gantt, mind map.
2. For a codebase, build it from facts: `.irit/map.md`, imports, routes, schema files. Label anything inferred.
3. Default output: a Mermaid block (renders on GitHub). When the user wants something polished or interactive, write one self-contained `diagrams/<name>.html` (inline SVG/CSS, no build step, light and dark).
4. Rules: 12 nodes or fewer per view (split into levels otherwise); left-to-right or top-to-bottom, not both; verbs on edges; one accent color for the main path; legend only when shapes or colors carry meaning; title states what the reader should learn.
