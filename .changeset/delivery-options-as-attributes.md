---
'@qti-components/base': major
'@qti-components/test': major
'@qti-components/item': major
'@qti-components/portable-custom-interaction': patch
'@citolab/qti-components': major
---

Delivery options are attributes on `qti-test` and `qti-item`: `validation-display-mode`, `disable-at-max-choices`, `allow-reorder`, `inline-choice-prompt`, `inline-choice-autosize`, `pci-sandbox` and `pci-allow`, plus `info-item-category`, `timing-save-interval` and `pause-when-hidden` on `qti-test`. Each has a camelCase property that reflects to it. `configContext` is now a view over them. Reading it builds the object from the attributes. **Breaking:** assigning it sets only the keys it names (`undefined` removes one) and keeps the others, where it used to replace the whole object. `pciIframe` reads and writes `pci-sandbox` and `pci-allow`. Keys that are no attribute, such as the corrections options, pass through as given.

Deprecated until 11, each warns once:

- `disableAfterMaxReached` and `disableAfterIfMaxChoicesReached`: use `disableAtMaxChoices`.
- `reportValidityAfterScoring`.
- `auto-score-items` on `test-navigation`.
- `require-answer` on `test-end-attempt`.

`test-navigation.configContext` is now a deprecated alias of the test's, so options set there reach the interactions, which they did not before. Host migration: `plans/host-migration/` (citotestuit, kennisnet, examenkompas, peilinglezen and qti-player, "Delivery options are attributes", roadmap 5 phase 6).
