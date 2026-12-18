---
'@qti-components/interactions-core': major
'@qti-components/portable-custom-interaction': major
'@qti-components/corrections': major
'@qti-components/elements': major
'@qti-components/extended': major
'@qti-components/interactions': major
'@qti-components/item': major
'@qti-components/processing': major
'@qti-components/test': major
'@qti-components/transformers': major
'@qti-components/loader': minor
'@citolab/qti-components': major
---

Each package's root entry exports only its public API, the names `plans/host-api.md` lists, as `@qti-components/base` already does. **Breaking:** these internal names leave the roots, and with them the umbrella's:

- `interactions-core`: `ActiveElementMixin`, `ChoicesMixin`, `dragDropContext` and their types. They are still reachable through their module paths, which the interactions use.
- `corrections`: `CorrectResponseMixin`, `CandidateCorrectionMixin`, `ChoiceCorrectionMixin`, `correctionPart`, `CorrectionConfig`, `CorrectResponseMode`.
- `elements`: `dispatchDeclared`, `listenDeclared`, `PUBLIC_ITEM_EVENTS` (`/public-events` keeps them), `QtiAssessmentStimulusRefConnectedEvent`.
- `extended`: the registration lists, `lockState`, `ttsContext`, `zoomLevel`, `bookmarkedItems`, `formatVariableValue`.
- `interactions`: `qtiInteractionElements` (`/elements` keeps it).
- `item`: `ItemViewMixin`.
- `processing`: `qtiAndMixin`, `qtiSubtractMixin`, `QtiSumExpression` and the `QtiSet*Rule` classes.
- `test`: `pluginElements`, `QTI_TEST_STATE_VERSION`, `ItemRefTemplateModel`, `QtiOutcomeProcessingProcessor`, `QtiTestVariablesExpression`.
- `transformers`: `qtiTransformManifest`.
- `portable-custom-interaction`: `inlineScriptText`, `inlineStyleText`.

Three of them other packages use, so they move to a new `./internal` entry, which carries no compatibility promise: `@qti-components/elements/internal`, `@qti-components/test/internal` and `@qti-components/transformers/internal`. `@qti-components/transformers` gets an `exports` map (`.`, `./internal`, `./*`). No day-one host imports any of these names (host survey, 2026-12-07).

`getItemByUri` in `@qti-components/loader` is public now, as the site's packages page already presented it.
