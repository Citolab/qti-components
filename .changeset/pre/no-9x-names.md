---
'@citolab/qti-components': major
'@qti-components/base': major
'@qti-components/elements': major
'@qti-components/test': major
'@qti-components/corrections': major
'@qti-components/extended': major
'@qti-components/theme': major
'@qti-components/utilities': major
'@qti-components/interactions-core': major
'@qti-components/associate-interaction': major
'@qti-components/choice-interaction': major
'@qti-components/gap-match-interaction': major
'@qti-components/graphic-gap-match-interaction': major
'@qti-components/graphic-order-interaction': major
'@qti-components/inline-choice-interaction': major
'@qti-components/match-interaction': major
'@qti-components/order-interaction': major
'@qti-components/select-point-interaction': major
---

10.0 ships without the 9.x names (roadmap 5 phase 26 part A). Every name that was kept "for one
major" is gone, with no alias, fallback or warning; `plans/host-api.md` → Removed in 10.0 maps each
to its replacement.

- Events: the `cito-*` names, `qti-test-context-updated`, `qti-stamp-context-updated`, and the
  prerelease names `qc-feedback-show`, `qc-feedback-hide`, `qc-item-rubric-placement`,
  `qc-test-update-outcome`.
- `qti-test` and its controls: `test-url` / `testURL` (use `src`), `test-navigation`'s
  `configContext`, `initContext`, `qtiContext` and `auto-score-items`, `test-end-attempt`'s
  `require-answer`, `navigate = null`, `postLoadTransformCallback` and
  `postLoadTestTransformCallback` (listen to `qc-item-transform` / `qc-test-transform`).
- Options and outcomes: `reportValidityAfterScoring`, `disableAfterIfMaxChoicesReached`,
  `disableAfterMaxReached`, `updateOutcomeVariable` and `setOutcomeVariable` (use `setOutcomes`).
- Gone from `qti-test`: `testContext` and `sessionContext` (the test keeps them under internal keys;
  reading gives `undefined`, assigning sets a plain property the test ignores). Internal now:
  the item's `processResponse()` and `resetResponses()` (use `endAttempt()` / `reset()` on
  `qti-item` or `qti-test`). The types `TestContext`, `ItemContext` and `SessionContext` stay
  exported. `SessionContext.navItemLoading` / `navTestLoading` are gone.
- Removed: the item's `responses` setter (use `variables`), `IInteraction`, `filterArgsForSpread`,
  `isDroppableAtCapacity`, `countTotalAssociations`, `collectResponseData`.
- Theme: the `--cito-*` token fallbacks and the `--test-button-*` slot fallbacks; the 9.x part and
  state names set next to the CONTRACT §3 ones (`::part(drags)`, `:state(drag)`,
  `:state(correct-response)`, `correction-correct`, …), the hotspot's `aria-ordervalue` /
  `aria-ordercorrectvalue` and `data-drop-placeholder`. Look: unchanged (VRT baselines did not move).

Host migration: `plans/host-migration/citotestuit.md`, `kennisnet.md`, `examenkompas.md`,
`peilinglezen.md`, `qti-player.md` and `qti-editor.md`, each under "10.0 without the 9.x names".
