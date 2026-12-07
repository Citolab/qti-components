---
'@qti-components/test': minor
'@qti-components/item': minor
'@qti-components/elements': minor
'@qti-components/extended': minor
'@citolab/qti-components': minor
---

`setOutcomes(outcomes, itemId?)` on `qti-test` and `setOutcomes(outcomes)` on `qti-item` and on the item element apply scores from a backend or a human scorer, in the shape `qc-item-outcomes-changed` sends (`[{ identifier, value }]`).

On `qti-test` without `itemId` they set the test's own outcomes. With `itemId` they set that item's: the item on screen takes them and reports them, and an item that is not on screen gets them in the test state.

A plugin sends the `qc-test-set-outcomes` request, which `qti-test` handles; `<test-scoring-buttons>` now sends it.

`itemData` on `qti-test` carries your own per-item fields under `data` on each computed item.

Deprecated until 11, each warns once:

- `test-navigation.initContext`: an alias of `itemData`.
- `updateOutcomeVariable` on the test and the item, and `setOutcomeVariable` on the item.
- The `qc-test-update-outcome` request.

Host migration: `plans/host-migration/` (citotestuit, examenkompas, kennisnet, peilinglezen and qti-player, roadmap 5 phase 6).
