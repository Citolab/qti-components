---
'@qti-components/corrections': patch
'@citolab/qti-components': patch
---

`test-show-correct-response` paints from the `--button-*` slots, as the other test controls do. While the correct response is shown it takes `--button-selected-background-color` and `--button-selected-color`, so a page gives the on state its own look without a selector on the control (a page's `[shown]` rule is not needed any more). The box also reads `--button-background-color`, `--button-color`, `--button-border-color`, `--button-border-radius` and `--button-size`; with no slot set, the look is the same as before. See `plans/host-migration/qti-player.md` (the corrections toggle's selected look).
