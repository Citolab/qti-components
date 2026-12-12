# @qti-components/loader

## 2.0.0-next.6

### Patch Changes

- [#528](https://github.com/Citolab/qti-components/pull/528) [`31b5648`](https://github.com/Citolab/qti-components/commit/31b56489048c0087379ab6c01c4b8cbb2b75758b) Thanks [@herrKlein](https://github.com/herrKlein)! - Every exported name `plans/host-api.md` does not list is tagged `@internal` (roadmap 5, phase 10); nothing changes at runtime, and the published `.d.ts` keeps them: the tag says a host cannot rely on them.

  - `@internal`: the Lit context objects `computedContext`, `configContext`, `qtiContext`, `sessionContext` and `testContext` (a host sets the contexts through the properties of the same name); `getItemByUri`; `dispatchPublic`, `listenPublic`, `PUBLIC_EVENTS`, `pluginState` and `controlStyles` from the plugin API, and the item events' `dispatchPublic` / `listenPublic`.
  - `@qti-components/test` now also exports the details of its public events, `NavigationTarget`, `NavigationFailure` and `StateRefusal`, with `PublicEventMap` and `PublicEventName`. Until now only the plugin API did.
  - `ModuleResolutionConfig` stays public: CitoTestUit imports it for `configurePci`.
  - The mixins QTI-Editor builds on and each interaction's `/styles` entry stay public where they are.

  Host-migration entries: `plans/host-migration/qti-player.md` (`test-color-scheme` and the plugin API).

- Updated dependencies [[`31b5648`](https://github.com/Citolab/qti-components/commit/31b56489048c0087379ab6c01c4b8cbb2b75758b)]:
  - @qti-components/elements@2.0.0-next.18
  - @qti-components/transformers@2.0.0-next.9

## 2.0.0-next.5

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/elements@2.0.0-next.13
  - @qti-components/transformers@2.0.0-next.7

## 1.4.0-next.4

### Minor Changes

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
  - @qti-components/elements@2.0.0-next.12
  - @qti-components/transformers@2.0.0-next.6

## 1.3.4-next.3

### Patch Changes

- Updated dependencies [[`2e1a163`](https://github.com/Citolab/qti-components/commit/2e1a163e16d049ecde28a1d53e30b3f33e2866c7)]:
  - @qti-components/transformers@2.0.0-next.5
  - @qti-components/elements@2.0.0-next.8

## 1.3.4-next.2

### Patch Changes

- Updated dependencies [[`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8)]:
  - @qti-components/elements@2.0.0-next.6
  - @qti-components/transformers@1.8.0-next.0

## 1.3.4-next.1

### Patch Changes

- Updated dependencies [[`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320)]:
  - @qti-components/elements@2.0.0-next.5

## 1.3.4-next.0

### Patch Changes

- Updated dependencies [[`b1ea89b`](https://github.com/Citolab/qti-components/commit/b1ea89b72109f8acc7f73b88fce920cb453c21a3)]:
  - @qti-components/elements@1.10.0-next.0
