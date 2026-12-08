---
'@qti-components/associate-interaction': major
'@qti-components/base': major
'@qti-components/choice-interaction': major
'@qti-components/custom-interaction': major
'@qti-components/elements': major
'@qti-components/end-attempt-interaction': major
'@qti-components/extended-text-interaction': major
'@qti-components/gap-match-interaction': major
'@qti-components/graphic-associate-interaction': major
'@qti-components/graphic-gap-match-interaction': major
'@qti-components/graphic-order-interaction': major
'@qti-components/hotspot-interaction': major
'@qti-components/hottext-interaction': major
'@qti-components/inline-choice-interaction': major
'@qti-components/interactions': major
'@qti-components/interactions-core': major
'@qti-components/item': major
'@qti-components/loader': major
'@qti-components/match-interaction': major
'@qti-components/media-interaction': major
'@qti-components/order-interaction': major
'@qti-components/portable-custom-interaction': major
'@qti-components/position-object-interaction': major
'@qti-components/processing': major
'@qti-components/select-point-interaction': major
'@qti-components/slider-interaction': major
'@qti-components/test': major
'@qti-components/text-entry-interaction': major
'@qti-components/transformers': major
'@qti-components/upload-interaction': major
'@qti-components/utilities': major
'@citolab/qti-components': major
'@qti-components/corrections': patch
---

**Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

- `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
- `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
- `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.
