---
'@qti-components/theme': minor
'@citolab/qti-components': minor
---

The theme's tier-1 inputs (`--qc-*`) now have one source, `qc.tokens.json`, in the W3C Design Tokens
Format 2025.10. Both packages publish it, as `@qti-components/theme/tokens.json` and
`@citolab/qti-components/tokens.json`: every input with its default, its description and its old
name. The colours, `px`/`rem` lengths, numbers and border style are format tokens a design tool can
take; the inputs whose default is CSS the format cannot hold (`em`, `url()`, `calc()`, `color-mix()`,
`inherit`) carry it as a string. The theme's CSS is generated from it and declares the same values as
before: no input, default or old `--cito-*` name changes. See `CONTRACT.md` §8.
