---
'@qti-components/base': major
'@citolab/qti-components': major
'@qti-components/associate-interaction': patch
'@qti-components/choice-interaction': patch
'@qti-components/interactions-core': patch
'@qti-components/custom-interaction': patch
'@qti-components/end-attempt-interaction': patch
'@qti-components/extended-text-interaction': patch
'@qti-components/gap-match-interaction': patch
'@qti-components/graphic-associate-interaction': patch
'@qti-components/graphic-gap-match-interaction': patch
'@qti-components/graphic-order-interaction': patch
'@qti-components/hotspot-interaction': patch
'@qti-components/hottext-interaction': patch
'@qti-components/match-interaction': patch
'@qti-components/media-interaction': patch
'@qti-components/order-interaction': patch
'@qti-components/portable-custom-interaction': patch
'@qti-components/position-object-interaction': patch
'@qti-components/select-point-interaction': patch
'@qti-components/slider-interaction': patch
'@qti-components/text-entry-interaction': patch
'@qti-components/upload-interaction': patch
'@qti-components/corrections': patch
'@qti-components/elements': patch
'@qti-components/extended': patch
'@qti-components/item': patch
'@qti-components/processing': patch
'@qti-components/test': patch
---

`@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.
