---
'@qti-components/theme': minor
'@qti-components/test': minor
'@citolab/qti-components': minor
---

Tokens for the button box and for feedback (#571). Five new `--button-*` slots: `--button-padding-inline`, `--button-border-width` and `--button-min-inline-size` on every button, and `--button-justify-content` and `--button-gap` on the test controls, so a question-list row can put its content at the start. Three new optional inputs for feedback: `--qc-color-feedback` (the fill), `--qc-color-feedback-accent` (a bar on the start side) and `--qc-shadow-feedback` (the shadow), which a host can set per feedback element through the item's own class for a colour per verdict. Every default is today's look. Host migration: [qti-player](../plans/host-migration/qti-player.md) → "Tokens for the button box and for feedback".
