# @qti-components/interactions

## 2.0.0-next.13

### Major Changes

- [#487](https://github.com/Citolab/qti-components/pull/487) [`c999541`](https://github.com/Citolab/qti-components/commit/c999541f87d84fb517e5245df1698f42a6bffe53) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-order-interaction`'s response is QTI's ordered response: the placed choices in slot order, without the slots left open (`['A']`, not `['', '', 'A']`; `[]` when nothing is placed). A slot left open before a placed choice is the interaction's state: the positions as JSON (`'["","","A"]'`, `null` without a gap) in the item's `state` under the response identifier and in `interactionState` of `qti-test`'s `state`, so a resume shows the gaps again. A 9.x state with `['', '', 'A']` still restores with its gaps. The drag-drop mixin's `saveResponse` takes the interaction state as a second argument. Host migration: the "An order's response has no gaps" entries in [CitoTestUit](plans/host-migration/citotestuit.md), [Examenkompas](plans/host-migration/examenkompas.md), [Kennisnet](plans/host-migration/kennisnet.md), [PeilingLezen](plans/host-migration/peilinglezen.md) and [qti-player](plans/host-migration/qti-player.md). Decision: `plans/qti-decisions.md` Q-1.

### Patch Changes

- Updated dependencies [[`c999541`](https://github.com/Citolab/qti-components/commit/c999541f87d84fb517e5245df1698f42a6bffe53)]:
  - @qti-components/order-interaction@3.0.0-next.11
  - @qti-components/interactions-core@3.0.0-next.13

## 2.0.0-next.12

### Minor Changes

- [#479](https://github.com/Citolab/qti-components/pull/479) [`95af3ee`](https://github.com/Citolab/qti-components/commit/95af3eec8cd785580b674a7060115b48c546353d) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-order-interaction` reads QTI's `min-choices` and `max-choices` (info model §5.97), as `minChoices` and `maxChoices`. Without `min-choices` every choice must be ordered for a valid response and `max-choices` is ignored; before, an order was valid once one choice was placed. `min-associations`, `max-associations` and their `data-*-associations-message` attributes are no longer read on order, with no alias; the messages are `data-min-selections-message` and `data-max-selections-message`. The drag-drop mixin gets `validityMessageAttributes(kind)` so an interaction can name its own message attributes. Host migration: the "Order reads only `min-choices` and `max-choices`" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen, qti-player).

### Patch Changes

- Updated dependencies [[`95af3ee`](https://github.com/Citolab/qti-components/commit/95af3eec8cd785580b674a7060115b48c546353d)]:
  - @qti-components/order-interaction@3.0.0-next.9
  - @qti-components/interactions-core@3.0.0-next.12

## 2.0.0-next.11

### Minor Changes

- [#463](https://github.com/Citolab/qti-components/pull/463) [`4f1a68e`](https://github.com/Citolab/qti-components/commit/4f1a68e5ee7fda9617614f8b6e9ff93e870e17c3) Thanks [@herrKlein](https://github.com/herrKlein)! - Export the types that public signatures use, so the published types are whole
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

### Patch Changes

- Updated dependencies [[`4f1a68e`](https://github.com/Citolab/qti-components/commit/4f1a68e5ee7fda9617614f8b6e9ff93e870e17c3)]:
  - @qti-components/interactions-core@3.0.0-next.11
  - @qti-components/graphic-order-interaction@2.0.0-next.8
  - @qti-components/inline-choice-interaction@3.0.0-next.9
  - @qti-components/portable-custom-interaction@2.0.0-next.15
  - @qti-components/base@3.0.0-next.25

## 2.0.0-next.10

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/associate-interaction@2.0.0-next.8
  - @qti-components/base@3.0.0-next.24
  - @qti-components/choice-interaction@2.0.0-next.7
  - @qti-components/custom-interaction@2.0.0-next.6
  - @qti-components/end-attempt-interaction@2.0.0-next.7
  - @qti-components/extended-text-interaction@2.0.0-next.8
  - @qti-components/gap-match-interaction@2.0.0-next.8
  - @qti-components/graphic-associate-interaction@2.0.0-next.7
  - @qti-components/graphic-gap-match-interaction@2.0.0-next.9
  - @qti-components/graphic-order-interaction@2.0.0-next.7
  - @qti-components/hotspot-interaction@2.0.0-next.6
  - @qti-components/hottext-interaction@2.0.0-next.6
  - @qti-components/inline-choice-interaction@3.0.0-next.8
  - @qti-components/interactions-core@3.0.0-next.10
  - @qti-components/match-interaction@3.0.0-next.8
  - @qti-components/media-interaction@2.0.0-next.6
  - @qti-components/order-interaction@3.0.0-next.8
  - @qti-components/portable-custom-interaction@2.0.0-next.14
  - @qti-components/position-object-interaction@2.0.0-next.7
  - @qti-components/select-point-interaction@2.0.0-next.7
  - @qti-components/slider-interaction@2.0.0-next.8
  - @qti-components/text-entry-interaction@2.0.0-next.8
  - @qti-components/upload-interaction@2.0.0-next.7

## 2.0.0-next.9

### Major Changes

- [#460](https://github.com/Citolab/qti-components/pull/460) [`8026cf3`](https://github.com/Citolab/qti-components/commit/8026cf3575e7eb63a475a706c102ea43c47ff2d2) Thanks [@herrKlein](https://github.com/herrKlein)! - Each package's root entry exports only its public API, the names `plans/host-api.md` lists, as `@qti-components/base` already does. **Breaking:** these internal names leave the roots, and with them the umbrella's:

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

### Patch Changes

- Updated dependencies [[`8026cf3`](https://github.com/Citolab/qti-components/commit/8026cf3575e7eb63a475a706c102ea43c47ff2d2)]:
  - @qti-components/interactions-core@3.0.0-next.9
  - @qti-components/portable-custom-interaction@2.0.0-next.13

## 1.10.5-next.8

### Patch Changes

- Updated dependencies [[`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa)]:
  - @qti-components/interactions-core@3.0.0-next.7
  - @qti-components/order-interaction@3.0.0-next.5
  - @qti-components/associate-interaction@2.0.0-next.5
  - @qti-components/gap-match-interaction@2.0.0-next.5
  - @qti-components/match-interaction@3.0.0-next.5
  - @qti-components/graphic-gap-match-interaction@2.0.0-next.7
  - @qti-components/inline-choice-interaction@3.0.0-next.6
  - @qti-components/select-point-interaction@2.0.0-next.5
  - @qti-components/upload-interaction@1.2.0-next.5
  - @qti-components/graphic-associate-interaction@2.0.0-next.5
  - @qti-components/graphic-order-interaction@2.0.0-next.5
  - @qti-components/extended-text-interaction@2.0.0-next.6
  - @qti-components/base@3.0.0-next.6
  - @qti-components/choice-interaction@2.0.0-next.5
  - @qti-components/slider-interaction@2.0.0-next.6
  - @qti-components/text-entry-interaction@2.0.0-next.5
  - @qti-components/position-object-interaction@2.0.0-next.5
  - @qti-components/portable-custom-interaction@1.3.0-next.7

## 1.10.5-next.7

### Patch Changes

- Updated dependencies [[`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8)]:
  - @qti-components/interactions-core@3.0.0-next.6
  - @qti-components/base@3.0.0-next.5
  - @qti-components/match-interaction@3.0.0-next.4
  - @qti-components/gap-match-interaction@1.2.1-next.4
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.6
  - @qti-components/associate-interaction@1.1.7-next.4
  - @qti-components/choice-interaction@1.2.0-next.4
  - @qti-components/custom-interaction@1.2.1-next.4
  - @qti-components/end-attempt-interaction@2.0.0-next.5
  - @qti-components/extended-text-interaction@2.0.0-next.5
  - @qti-components/graphic-associate-interaction@1.1.6-next.4
  - @qti-components/graphic-order-interaction@1.2.2-next.4
  - @qti-components/hotspot-interaction@1.1.6-next.4
  - @qti-components/hottext-interaction@1.2.1-next.4
  - @qti-components/inline-choice-interaction@3.0.0-next.5
  - @qti-components/media-interaction@1.2.1-next.4
  - @qti-components/order-interaction@2.0.1-next.4
  - @qti-components/portable-custom-interaction@1.3.0-next.6
  - @qti-components/position-object-interaction@1.1.6-next.4
  - @qti-components/select-point-interaction@1.1.6-next.4
  - @qti-components/slider-interaction@1.1.6-next.5
  - @qti-components/text-entry-interaction@1.1.7-next.4
  - @qti-components/upload-interaction@1.2.0-next.4

## 1.10.5-next.6

### Patch Changes

- Updated dependencies [[`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53), [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53), [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53)]:
  - @qti-components/base@3.0.0-next.4
  - @qti-components/end-attempt-interaction@2.0.0-next.4
  - @qti-components/inline-choice-interaction@3.0.0-next.4
  - @qti-components/interactions-core@2.2.0-next.5

## 1.10.5-next.5

### Patch Changes

- Updated dependencies [[`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6)]:
  - @qti-components/inline-choice-interaction@3.0.0-next.3
  - @qti-components/base@3.0.0-next.3
  - @qti-components/associate-interaction@1.1.7-next.3
  - @qti-components/choice-interaction@1.2.0-next.3
  - @qti-components/interactions-core@2.2.0-next.4
  - @qti-components/custom-interaction@1.2.1-next.3
  - @qti-components/end-attempt-interaction@1.1.6-next.3
  - @qti-components/extended-text-interaction@2.0.0-next.4
  - @qti-components/gap-match-interaction@1.2.1-next.3
  - @qti-components/graphic-associate-interaction@1.1.6-next.3
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.5
  - @qti-components/graphic-order-interaction@1.2.2-next.3
  - @qti-components/hotspot-interaction@1.1.6-next.3
  - @qti-components/hottext-interaction@1.2.1-next.3
  - @qti-components/match-interaction@2.1.0-next.3
  - @qti-components/media-interaction@1.2.1-next.3
  - @qti-components/order-interaction@2.0.1-next.3
  - @qti-components/portable-custom-interaction@1.3.0-next.5
  - @qti-components/position-object-interaction@1.1.6-next.3
  - @qti-components/select-point-interaction@1.1.6-next.3
  - @qti-components/slider-interaction@1.1.6-next.4
  - @qti-components/text-entry-interaction@1.1.7-next.3
  - @qti-components/upload-interaction@1.2.0-next.3

## 1.10.5-next.4

### Patch Changes

- Updated dependencies [[`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd)]:
  - @qti-components/interactions-core@2.2.0-next.3
  - @qti-components/match-interaction@2.1.0-next.2
  - @qti-components/select-point-interaction@1.1.6-next.2
  - @qti-components/choice-interaction@1.2.0-next.2
  - @qti-components/upload-interaction@1.2.0-next.2
  - @qti-components/associate-interaction@1.1.7-next.2
  - @qti-components/custom-interaction@1.2.1-next.2
  - @qti-components/end-attempt-interaction@1.1.6-next.2
  - @qti-components/extended-text-interaction@2.0.0-next.3
  - @qti-components/gap-match-interaction@1.2.1-next.2
  - @qti-components/graphic-associate-interaction@1.1.6-next.2
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.4
  - @qti-components/graphic-order-interaction@1.2.2-next.2
  - @qti-components/hotspot-interaction@1.1.6-next.2
  - @qti-components/hottext-interaction@1.2.1-next.2
  - @qti-components/inline-choice-interaction@2.0.2-next.2
  - @qti-components/media-interaction@1.2.1-next.2
  - @qti-components/order-interaction@2.0.1-next.2
  - @qti-components/portable-custom-interaction@1.3.0-next.4
  - @qti-components/position-object-interaction@1.1.6-next.2
  - @qti-components/slider-interaction@1.1.6-next.3
  - @qti-components/text-entry-interaction@1.1.7-next.2

## 1.10.5-next.3

### Patch Changes

- Updated dependencies [[`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a), [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a)]:
  - @qti-components/portable-custom-interaction@1.3.0-next.2
  - @qti-components/base@2.5.0-next.2

## 1.10.5-next.2

### Patch Changes

- Updated dependencies [[`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd)]:
  - @qti-components/base@2.5.0-next.1
  - @qti-components/associate-interaction@1.1.7-next.1
  - @qti-components/choice-interaction@1.1.6-next.1
  - @qti-components/interactions-core@2.1.4-next.1
  - @qti-components/custom-interaction@1.2.1-next.1
  - @qti-components/end-attempt-interaction@1.1.6-next.1
  - @qti-components/extended-text-interaction@2.0.0-next.2
  - @qti-components/gap-match-interaction@1.2.1-next.1
  - @qti-components/graphic-associate-interaction@1.1.6-next.1
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.2
  - @qti-components/graphic-order-interaction@1.2.2-next.1
  - @qti-components/hotspot-interaction@1.1.6-next.1
  - @qti-components/hottext-interaction@1.2.1-next.1
  - @qti-components/inline-choice-interaction@2.0.2-next.1
  - @qti-components/match-interaction@2.0.1-next.1
  - @qti-components/media-interaction@1.2.1-next.1
  - @qti-components/order-interaction@2.0.1-next.1
  - @qti-components/portable-custom-interaction@1.2.1-next.1
  - @qti-components/position-object-interaction@1.1.6-next.1
  - @qti-components/select-point-interaction@1.1.6-next.1
  - @qti-components/slider-interaction@1.1.6-next.2
  - @qti-components/text-entry-interaction@1.1.7-next.1
  - @qti-components/upload-interaction@1.1.6-next.1

## 1.10.5-next.1

### Patch Changes

- Updated dependencies [[`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7)]:
  - @qti-components/base@2.4.1-next.0
  - @qti-components/associate-interaction@1.1.7-next.0
  - @qti-components/choice-interaction@1.1.6-next.0
  - @qti-components/interactions-core@2.1.4-next.0
  - @qti-components/custom-interaction@1.2.1-next.0
  - @qti-components/end-attempt-interaction@1.1.6-next.0
  - @qti-components/extended-text-interaction@2.0.0-next.1
  - @qti-components/gap-match-interaction@1.2.1-next.0
  - @qti-components/graphic-associate-interaction@1.1.6-next.0
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.1
  - @qti-components/graphic-order-interaction@1.2.2-next.0
  - @qti-components/hotspot-interaction@1.1.6-next.0
  - @qti-components/hottext-interaction@1.2.1-next.0
  - @qti-components/inline-choice-interaction@2.0.2-next.0
  - @qti-components/match-interaction@2.0.1-next.0
  - @qti-components/media-interaction@1.2.1-next.0
  - @qti-components/order-interaction@2.0.1-next.0
  - @qti-components/portable-custom-interaction@1.2.1-next.0
  - @qti-components/position-object-interaction@1.1.6-next.0
  - @qti-components/select-point-interaction@1.1.6-next.0
  - @qti-components/slider-interaction@1.1.6-next.1
  - @qti-components/text-entry-interaction@1.1.7-next.0
  - @qti-components/upload-interaction@1.1.6-next.0

## 1.10.5-next.0

### Patch Changes

- Updated dependencies [[`8984eab`](https://github.com/Citolab/qti-components/commit/8984eab2eacc6b7d7a9b9454c3c21334cb18dfc3), [`4476095`](https://github.com/Citolab/qti-components/commit/4476095f7cb1939ce780980f3a7a3317fc86c5c0), [`0fb1914`](https://github.com/Citolab/qti-components/commit/0fb19146d8015e6b76a576671adea0d92051d891)]:
  - @qti-components/extended-text-interaction@2.0.0-next.0
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.0
  - @qti-components/slider-interaction@1.1.6-next.0
