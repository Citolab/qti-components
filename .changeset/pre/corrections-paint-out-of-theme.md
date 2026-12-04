---
'@citolab/qti-components': major
'@qti-components/corrections': major
'@qti-components/theme': major
---

The correction paint leaves the theme (roadmap 5 phase 3, #245). `item.css` no longer paints the
candidate's verdicts, the answer key or the correction badges; the corrections package ships them
as its own sheet, `@qti-components/corrections/corrections-css` (a string) and `/corrections.css`
(a file), also exported by the umbrella as `@citolab/qti-components/corrections-css` and
`/corrections.css`. The theme still declares the `qti-components.interactions.corrections` layer,
so the sheet ranks where the paint did.

A host that shows corrections loads the sheet in the container's `<template><style>`, next to its
own CSS; without it corrections work but are not painted. The rules are the same as before, rule
for rule. Host migration: `plans/host-migration/kennisnet.md`, `citotestuit.md`, `examenkompas.md`
(→ "The correction paint is the corrections package's own sheet").
