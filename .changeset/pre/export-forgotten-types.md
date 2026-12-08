---
'@citolab/qti-components': minor
'@qti-components/elements': minor
'@qti-components/test': minor
'@qti-components/processing': minor
'@qti-components/extended': minor
'@qti-components/interactions': minor
'@qti-components/interactions-core': patch
'@qti-components/graphic-order-interaction': patch
'@qti-components/inline-choice-interaction': patch
'@qti-components/portable-custom-interaction': patch
'@qti-components/base': patch
'@qti-components/corrections': patch
'@qti-components/utilities': patch
---

Export the types that public signatures use, so the published types are whole
([host-api.md → Types that public signatures use](../plans/host-api.md)).

- `@qti-components/elements`: the outcome and interaction event details (`OutcomeEntry`,
  `OutcomeChangedDetails`, `OutcomesChangedDetails`, `SetOutcomesDetails`,
  `InteractionChangedDetails`) and `PublicEventDeclaration`.
- `@qti-components/test`: `ItemVariableValue`, `PostLoadTransformCallback`,
  `PostLoadTestTransformCallback`, `StoredValue` and `Condition`. `@qti-components/test/plugin-api`
  also exports the state types it uses and re-exports the `base` and `elements` types they name,
  so a plugin needs no other import.
- `@qti-components/processing` exports `QtiRule` and the `QtiCondition*Base` classes, and
  `@qti-components/extended` exports `TestZoomControl` and `TtsButtonBase`, as types only; they are
  not for subclassing.
- `@qti-components/interactions` re-exports `Choice`, `ChoiceInterface` and `ChoicesInterface`.
- Signatures that named a local alias now write the type out. The types are the same.
