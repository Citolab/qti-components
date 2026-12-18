# @qti-components/item

## 2.0.0-next.21

### Major Changes

- [#615](https://github.com/Citolab/qti-components/pull/615) [`193dade`](https://github.com/Citolab/qti-components/commit/193dade0b9cc6022107ca70fb417b5d39135d76c) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `inline-choice-prompt` delivery option (`inlineChoicePrompt`, also as a `configContext` key) is removed from `qti-test` and `qti-item`. An inline choice's prompt is the item's `data-prompt`, else `select`. A host that wants its own prompt sets `data-prompt` in a `qc-item-transform` listener, where the item has none ([#611](https://github.com/Citolab/qti-components/issues/611)). Host-migration entries: `plans/host-migration/{kennisnet,citotestuit}.md` → "No `inline-choice-prompt`", and `plans/host-migration/upgrades.md` → Unreleased.

### Patch Changes

- Updated dependencies [[`193dade`](https://github.com/Citolab/qti-components/commit/193dade0b9cc6022107ca70fb417b5d39135d76c)]:
  - @qti-components/base@3.0.0-next.38

## 2.0.0-next.20

### Major Changes

- [#607](https://github.com/Citolab/qti-components/pull/607) [`7ad1770`](https://github.com/Citolab/qti-components/commit/7ad177082cf470e5742759e947bf478696a5f3bc) Thanks [@herrKlein](https://github.com/herrKlein)! - `<qti-item>` has the shape of `<qti-test>`: `src` and `xml` (which wins) load the item into the `item-container` inside it; `state` and `qc-item-state-changed` save and resume it, with the shuffle seed; `endAttempt()`, `reset()`, `getOutcome()`, `item`, `disabled` and `readonly` on `<qti-item>`; `qc-item-transform`, `qc-item-loaded` and `qc-item-load-failed`. The item sends `qc-item-loaded` and `qc-item-state-changed` itself, so they reach `<qti-test>` too. `<qti-item>` handles `qc-item-set-outcomes` from a plugin beside the item, `qc-item-end-attempt` and `qc-item-switch-view`; the corrections' `<qti-item>` handles `qc-item-show-correct-response` (`{ show, mode? }`) and `qc-item-show-candidate-correction`.

  Breaking, with no alias: `item-url`, `itemURL` and `itemXML` on `item-container` are removed (use `src` / `xml` on `<qti-item>`); the internal requests `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction` and `item-switch-correct-response-mode` are removed; `QtiTestStateItem` is `QtiItemState` from `@qti-components/base`; `ItemTransformDetail` moves from `@qti-components/test` to `@qti-components/elements`. Host-migration entries: `plans/host-migration/{citotestuit,kennisnet,examenkompas,peilinglezen,qti-player,qti-editor}.md` → "`<qti-item>` has the shape of `<qti-test>`" and "`QtiTestStateItem` is `QtiItemState`". QTI-Editor's item preview sets `itemXML` and must move to `xml` on `<qti-item>`.

### Patch Changes

- Updated dependencies [[`7ad1770`](https://github.com/Citolab/qti-components/commit/7ad177082cf470e5742759e947bf478696a5f3bc)]:
  - @qti-components/elements@2.0.0-next.24
  - @qti-components/base@3.0.0-next.36

## 2.0.0-next.19

### Minor Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - The feedback and rubric events have their final names ([#603](https://github.com/Citolab/qti-components/issues/603)): `qc-item-feedback-show`, `qc-item-feedback-hidden` and `qc-item-rubric-place`. The prerelease names `qc-feedback-show`, `qc-feedback-hide` and `qc-item-rubric-placement`, and the `cito-*` names, are sent too until 11; cancelling works under each name.

  **Breaking** for hosts on a 10.0 prerelease: `qc-item-feedback-hidden` (and so `qc-feedback-hide`) comes after the feedback is hidden and cannot be cancelled, it also comes when the candidate closes a modal, and `detail.itemIdentifier` is now `detail.item`. Subclasses of `QtiFeedback` override `feedbackHidden()` instead of `feedbackHiding()`.

  Host migration: `plans/host-migration/qti-player.md` and `plans/host-migration/kennisnet.md`.

### Patch Changes

- Updated dependencies [[`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703), [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703), [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703), [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703)]:
  - @qti-components/base@3.0.0-next.35
  - @qti-components/elements@2.0.0-next.23

## 2.0.0-next.18

### Patch Changes

- [#604](https://github.com/Citolab/qti-components/pull/604) [`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248) Thanks [@herrKlein](https://github.com/herrKlein)! - Docs: every event and property that `plans/host-api.md` lists for `<qti-test>` and `<qti-item>` now has its description in the custom-elements manifest (`@citolab/qti-components/custom-elements.json`), and so in editor hovers and the docs site's API reference: the events `<qti-test>` and `<qti-item>` send are documented on the element, a mixin's members take their text from its interface (`state`, `clock`, `configContext`), and `getOutcome`, `postLoadTransformCallback` and `postLoadTestTransformCallback` are described. No behaviour changes.
- Updated dependencies [[`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248)]:
  - @qti-components/elements@2.0.0-next.22
  - @qti-components/processing@2.0.0-next.16

## 2.0.0-next.17

### Patch Changes

- [#560](https://github.com/Citolab/qti-components/pull/560) [`7d49209`](https://github.com/Citolab/qti-components/commit/7d49209eea907cc18d891e1364bbb4f11b46c1c9) Thanks [@herrKlein](https://github.com/herrKlein)! - Fixes three bugs in 10.0 (`next`):

  - A `qti-outcome-declaration` or `qti-response-declaration` with a `view` is never shown ([#541](https://github.com/Citolab/qti-components/issues/541)). The
    `view` on a declaration says who may read its value. Hosts that hid declarations with a rule of their
    own can drop it: [qti-player](plans/host-migration/qti-player.md).
  - An empty `qti-rubric-block` (no content in its `qti-content-body`) takes no space in the theme
    ([#542](https://github.com/Citolab/qti-components/issues/542)). See [qti-player](plans/host-migration/qti-player.md).
  - A changed answer takes a choice's or text entry's candidate-correction verdicts away, whichever way
    it changed: the candidate, the item's variables, the test's state, or a write to `response` ([#255](https://github.com/Citolab/qti-components/issues/255)).
    The verdicts are not judged again for the new answer; show candidate correction again to do that.
    Drag-and-drop interactions are not covered yet.

- Updated dependencies [[`7d49209`](https://github.com/Citolab/qti-components/commit/7d49209eea907cc18d891e1364bbb4f11b46c1c9)]:
  - @qti-components/theme@3.0.0-next.12

## 2.0.0-next.16

### Patch Changes

- [#527](https://github.com/Citolab/qti-components/pull/527) [`a7fb880`](https://github.com/Citolab/qti-components/commit/a7fb88086a8ec7fb98d2a1f1fbf6ce8456459ef4) Thanks [@herrKlein](https://github.com/herrKlein)! - What the host API shrink (roadmap 5, phase 10) takes out of the public surface, and one field it adds. All of it came in during the 10.0 prereleases, so nothing needs an alias.

  - `ComputedItem.hasCorrectResponse` is typed and documented: true when a response declaration of the item has a correct response, or a mapping or area mapping with an entry. It was already set once the item is fetched; `<test-stamp>` templates read it as `item.hasCorrectResponse`.
  - `computedItemContext` moves from `@qti-components/base` to `@qti-components/base/internal` and leaves the umbrella's root: it is internal, like consuming `computedContext` as a Lit context. Our item plugins import it from there.
  - `--qc-color-order-placed`, `--qc-color-order-placed-content` and `--qc-color-order-placed-border` are no longer tier-1 inputs. A placed order chip keeps the chip's look; tokens only, so a host has no other knob for it (`plans/host-api.md` → Decided, "The shrink").

  Host-migration entries: `plans/host-migration/qti-player.md` (stamp fields).

- Updated dependencies [[`a7fb880`](https://github.com/Citolab/qti-components/commit/a7fb88086a8ec7fb98d2a1f1fbf6ce8456459ef4)]:
  - @qti-components/base@3.0.0-next.30
  - @qti-components/theme@3.0.0-next.11

## 2.0.0-next.15

### Patch Changes

- [#464](https://github.com/Citolab/qti-components/pull/464) [`cb6b8b9`](https://github.com/Citolab/qti-components/commit/cb6b8b9a3612b6734ba4473840f8eade29bfb91e) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`, `qti-extended-jsx.d.ts`), list only public members. Private, protected, `#private` and static members are gone everywhere. A QTI element keeps only its attribute-backed properties (its QTI attributes, and `response`, `disabled`, `readonly` and `name` on the form-associated interactions), so `value`, `configContext`, `validate()`, `saveResponse()`, `calculate()` and similar internals are no longer JSX props or Storybook controls. Our own elements list only what the host API names, plus the attributes of controls and plugins.

  - `checkDisabled()` on `<test-next>`, `<test-prev>` and `<test-end-attempt>`, and `sectionItems` and `itemIndex` on the first two, are `#private`. `<test-view-toggle>`'s `_switchView()` and `myTemplate`, and `<test-scoring-buttons>`' `myTemplate`, are `#private` too.
  - Tagged `@internal`, so out of the manifest but still on the class: `updateAssessmentItemView` on the correction elements, the `computedContext` of the correction and print controls, `_internalDisabled` and `_handleTestElementChange` on the navigation controls, `testDoc` and `testXML` on `<test-container>`, `itemDoc` on `<item-container>`, and `_ttsContext` on `<test-item-to-speech>`.
  - `<test-lock>`'s `unlock()` is now part of the host API.

## 2.0.0-next.14

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/base@3.0.0-next.24
  - @qti-components/elements@2.0.0-next.13
  - @qti-components/interactions@2.0.0-next.10
  - @qti-components/processing@2.0.0-next.10
  - @qti-components/transformers@2.0.0-next.7
  - @qti-components/utilities@2.0.0-next.0

## 2.0.0-next.13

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
  - @qti-components/elements@2.0.0-next.12
  - @qti-components/interactions@2.0.0-next.9
  - @qti-components/processing@2.0.0-next.9
  - @qti-components/transformers@2.0.0-next.6

## 2.0.0-next.12

### Patch Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

- Updated dependencies [[`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8)]:
  - @qti-components/base@3.0.0-next.23
  - @qti-components/elements@2.0.0-next.11
  - @qti-components/processing@1.7.0-next.8

## 2.0.0-next.11

### Minor Changes

- [#445](https://github.com/Citolab/qti-components/pull/445) [`07ffa5e`](https://github.com/Citolab/qti-components/commit/07ffa5e1ecef6f56eca97c98fa422369480bcc0a) Thanks [@herrKlein](https://github.com/herrKlein)! - `setOutcomes(outcomes, itemId?)` on `qti-test` and `setOutcomes(outcomes)` on `qti-item` and on the item element apply scores from a backend or a human scorer, in the shape `qc-item-outcomes-changed` sends (`[{ identifier, value }]`).

  On `qti-test` without `itemId` they set the test's own outcomes. With `itemId` they set that item's: the item on screen takes them and reports them, and an item that is not on screen gets them in the test state.

  A plugin sends the `qc-test-set-outcomes` request, which `qti-test` handles; `<test-scoring-buttons>` now sends it.

  `itemData` on `qti-test` carries your own per-item fields under `data` on each computed item.

  Deprecated until 11, each warns once:

  - `test-navigation.initContext`: an alias of `itemData`.
  - `updateOutcomeVariable` on the test and the item, and `setOutcomeVariable` on the item.
  - The `qc-test-update-outcome` request.

  Host migration: `plans/host-migration/` (citotestuit, examenkompas, kennisnet, peilinglezen and qti-player, roadmap 5 phase 6).

### Patch Changes

- Updated dependencies [[`07ffa5e`](https://github.com/Citolab/qti-components/commit/07ffa5e1ecef6f56eca97c98fa422369480bcc0a)]:
  - @qti-components/elements@2.0.0-next.10

## 2.0.0-next.10

### Major Changes

- [#444](https://github.com/Citolab/qti-components/pull/444) [`e147d04`](https://github.com/Citolab/qti-components/commit/e147d040f83965a80e912769c7c1516c0d31e2cf) Thanks [@herrKlein](https://github.com/herrKlein)! - Delivery options are attributes on `qti-test` and `qti-item`: `validation-display-mode`, `disable-at-max-choices`, `allow-reorder`, `inline-choice-prompt`, `inline-choice-autosize`, `pci-sandbox` and `pci-allow`, plus `info-item-category`, `timing-save-interval` and `pause-when-hidden` on `qti-test`. Each has a camelCase property that reflects to it. `configContext` is now a view over them. Reading it builds the object from the attributes. **Breaking:** assigning it sets only the keys it names (`undefined` removes one) and keeps the others, where it used to replace the whole object. `pciIframe` reads and writes `pci-sandbox` and `pci-allow`. Keys that are no attribute, such as the corrections options, pass through as given.

  Deprecated until 11, each warns once:

  - `disableAfterMaxReached` and `disableAfterIfMaxChoicesReached`: use `disableAtMaxChoices`.
  - `reportValidityAfterScoring`.
  - `auto-score-items` on `test-navigation`.
  - `require-answer` on `test-end-attempt`.

  `test-navigation.configContext` is now a deprecated alias of the test's, so options set there reach the interactions, which they did not before. Host migration: `plans/host-migration/` (citotestuit, kennisnet, examenkompas, peilinglezen and qti-player, "Delivery options are attributes", roadmap 5 phase 6).

### Patch Changes

- Updated dependencies [[`e147d04`](https://github.com/Citolab/qti-components/commit/e147d040f83965a80e912769c7c1516c0d31e2cf)]:
  - @qti-components/base@3.0.0-next.22

## 1.5.1-next.9

### Patch Changes

- Updated dependencies [[`3888a9e`](https://github.com/Citolab/qti-components/commit/3888a9e684621af173fb6d039ccb67b54eb28a93)]:
  - @qti-components/base@3.0.0-next.21
  - @qti-components/processing@1.7.0-next.7

## 1.5.1-next.8

### Patch Changes

- Updated dependencies [[`2e1a163`](https://github.com/Citolab/qti-components/commit/2e1a163e16d049ecde28a1d53e30b3f33e2866c7)]:
  - @qti-components/transformers@2.0.0-next.5
  - @qti-components/elements@2.0.0-next.8

## 1.5.1-next.7

### Patch Changes

- Updated dependencies [[`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa)]:
  - @qti-components/base@3.0.0-next.6
  - @qti-components/elements@2.0.0-next.7
  - @qti-components/theme@3.0.0-next.6
  - @qti-components/processing@1.6.1-next.5
  - @qti-components/interactions@1.10.5-next.8

## 1.5.1-next.6

### Patch Changes

- Updated dependencies [[`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3), [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8)]:
  - @qti-components/base@3.0.0-next.5
  - @qti-components/elements@2.0.0-next.6
  - @qti-components/theme@2.3.0-next.5
  - @qti-components/transformers@1.8.0-next.0
  - @qti-components/interactions@1.10.5-next.7

## 1.5.1-next.5

### Patch Changes

- Updated dependencies [[`7bb058f`](https://github.com/Citolab/qti-components/commit/7bb058ff4a4755677fda7c4a2ebdddac42767f68), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`b1cb7e9`](https://github.com/Citolab/qti-components/commit/b1cb7e90df09765608e1ffe2d766e7974883f8a2)]:
  - @qti-components/processing@1.6.1-next.4
  - @qti-components/base@3.0.0-next.4
  - @qti-components/elements@2.0.0-next.5
  - @qti-components/theme@2.3.0-next.4
  - @qti-components/interactions@1.10.5-next.6

## 1.5.1-next.4

### Patch Changes

- Updated dependencies [[`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6), [`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6), [`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6)]:
  - @qti-components/base@3.0.0-next.3
  - @qti-components/theme@2.3.0-next.3
  - @qti-components/interactions@1.10.5-next.5
  - @qti-components/elements@1.10.0-next.4
  - @qti-components/processing@1.6.1-next.3

## 1.5.1-next.3

### Patch Changes

- Updated dependencies [[`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a), [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a)]:
  - @qti-components/theme@2.3.0-next.1
  - @qti-components/base@2.5.0-next.2
  - @qti-components/elements@1.10.0-next.3
  - @qti-components/processing@1.6.1-next.2
  - @qti-components/interactions@1.10.5-next.3

## 1.5.1-next.2

### Patch Changes

- Updated dependencies [[`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd)]:
  - @qti-components/base@2.5.0-next.1
  - @qti-components/elements@1.10.0-next.2
  - @qti-components/interactions@1.10.5-next.2
  - @qti-components/processing@1.6.1-next.1

## 1.5.1-next.1

### Patch Changes

- Updated dependencies [[`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7)]:
  - @qti-components/base@2.4.1-next.0
  - @qti-components/elements@1.10.0-next.1
  - @qti-components/interactions@1.10.5-next.1
  - @qti-components/processing@1.6.1-next.0

## 1.5.1-next.0

### Patch Changes

- Updated dependencies [[`4476095`](https://github.com/Citolab/qti-components/commit/4476095f7cb1939ce780980f3a7a3317fc86c5c0), [`b1ea89b`](https://github.com/Citolab/qti-components/commit/b1ea89b72109f8acc7f73b88fce920cb453c21a3)]:
  - @qti-components/theme@2.2.2-next.0
  - @qti-components/elements@1.10.0-next.0
  - @qti-components/interactions@1.10.5-next.0

## 1.5.0

### Minor Changes

- [#217](https://github.com/Citolab/qti-components/pull/217) [`89727fa`](https://github.com/Citolab/qti-components/commit/89727fa0f9113fbd68ef46bf06a3c8839367c205) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Add `view` to `<qti-item>`, so view-tagged content — a scorer's `qti-rubric-block` above all — can be shown on an item delivered outside a test.

  QTI tags content with the audience it is for, and `item.css` hides every `[view]` element until something marks it `.show`. Only `TestViewMixin` ever did, off `sessionContext.view`. An item delivered on its own has no session, and nothing at item level did it either: `packages/qti-item` contained no occurrence of `view` at all. So the hide shipped in the _item_ stylesheet without its matching show, and a `qti-rubric-block view="scorer"` in a standalone item could not be displayed by any public API — the marker saw the question and nothing to mark against.

  The asymmetry was visible in this repo's own layout. `qti-corrections` has an item-level counterpart for every test-level correction control (`item-show-correct-response`, `item-show-candidate-correction`, `item-correct-response-mode`), but nothing matching `test-view`. And the Kennisnet VRT stories author `qti-rubric-block view="scorer"` into bare `qti-item-body` fragments with no test in the tree, where those blocks can never render.

  `ItemViewMixin` closes it, as the item-level twin of `TestViewMixin`:

  ```html
  <qti-item view="scorer">
    <item-container item-url="./path/to/item.xml"></item-container>
  </qti-item>
  ```

  It resolves the view on every change and whenever an item connects, toggling `.show` on `[view]` content inside the item, and accepts an `item-switch-view` event so a child control can drive it. A plain property rather than a session context: a session is precisely what a standalone item does not have.

  `QtiItemCorrection` pairs `scorer` with the answer key through the mixin's `updateAssessmentItemView` hook, which is byte-for-byte what `QtiTestCorrection` already does inside a test — so a marker switching view gets the rubric and the key together instead of asking for them separately. Without `@qti-components/corrections` loaded the mixin reveals the rubric and paints nothing else.

  One theme change comes with it: the structural rule is now `[view]:not(qti-item)`. `view` on content marks who it is for, but on the host it says which audience to resolve, and without the exclusion `<qti-item view="scorer">` would hide the item it configures wherever the sheet reaches the host — which it does in a shadow root that adopts `item.css` above `qti-item` rather than inside `item-container`. Both rules moved up one specificity point together, so their order relative to each other is unchanged.

  There is no item-level equivalent of `<test-view>` or `<test-view-toggle>` yet; `item-switch-view` is the hook for one.

### Patch Changes

- Updated dependencies [[`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`89727fa`](https://github.com/Citolab/qti-components/commit/89727fa0f9113fbd68ef46bf06a3c8839367c205), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`ef9793e`](https://github.com/Citolab/qti-components/commit/ef9793ef56ae950989e6d8e1e5b35d2ea3c64606), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54)]:
  - @qti-components/processing@1.6.0
  - @qti-components/base@2.3.0
  - @qti-components/elements@1.8.0
  - @qti-components/theme@2.2.1
  - @qti-components/transformers@1.7.3

## 1.4.4

### Patch Changes

- [#205](https://github.com/Citolab/qti-components/pull/205) [`8959ee7`](https://github.com/Citolab/qti-components/commit/8959ee7e6417061d80fba5d027900dd7fc42afce) Thanks [@herrKlein](https://github.com/herrKlein)! - Ship the theme sheet as a real module, so `@qti-components/item` and `@qti-components/test` can be
  installed on their own.

  Both packages adopt the theme into their shadow root, so they need the sheet as _text_. They got it
  with `import itemCss from '../../../../qti-theme/src/item.css?inline'` — but `?inline` is
  bundler-only syntax, and `tsc` (how all 32 non-umbrella packages build) copies the specifier through
  verbatim. `@qti-components/item@1.4.3` therefore shipped that exact line. Two things wrong with it:
  the `?inline` suffix no plain bundler resolves, and the path climbs out of the package into a
  sibling directory that `files: ["dist"]` never publishes. Installing the package from npm and
  bundling it fails outright:

  ```
  ✘ [ERROR] Could not resolve "../../../../qti-theme/src/item.css?inline"
      @qti-components/item/dist/components/item-container/item-container.js:15:20
  ```

  It went unnoticed because the umbrella inlines these packages at build time and its esbuild plugin
  resolves the `?inline` right there — inside the workspace, where `dist/` sits at the same depth as
  `src/` and the relative path happens to land on a real file. Consumers of `@citolab/qti-components`
  never saw the broken specifier. Consumers of the granular packages could not get past it.

  `@qti-components/theme` now exposes `./item-css`, an ES module exporting the compiled sheet as a
  string. It is generated from the already-built `dist/item.css` rather than by running PostCSS a
  second time, and the result is byte-for-byte what the inline plugin produced (279,603 chars) — so
  the text these containers adopt is unchanged and nothing renders differently. `item-container` and
  `test-container` import that instead, and `@qti-components/theme` moves to a real `dependency` of
  `@qti-components/item` (it already was one of `@qti-components/test`) so the topological build
  order guarantees it exists first.

  Verified: with the fix, `@qti-components/item` installed from a tarball bundles cleanly and carries
  exactly one copy of the sheet.

  Also in this change:

  - **Every package now cleans before it builds.** None did, so `dist/` accumulated files whose
    sources were deleted — `@qti-components/corrections` was carrying a stale
    `dist/stories/with-correction-registry.decorator.js` from a removed source file, itself
    containing a `?inline` import. Nothing broken had actually shipped from this (the file was
    outside the published tarball), but `publish-if-needed.mjs` runs `--ignore-scripts`, so the
    tarball is whatever happens to be on disk.
  - **An eslint rule** rejects `?inline`/`?raw`/`?url` specifiers in package sources, naming the fix
    in the message. `import/no-relative-packages` had already flagged the original line and was
    silenced with an inline disable; that disable is gone. Exempt: `packages/qti-theme` (owns the
    dev-side source shim), spec/story files and `apps/*` (never compiled into a published dist).
  - The five spec files and two `apps/e2e` stories that loaded the sheet through `?inline` now use
    the same entry point as production, so they exercise the path consumers actually take rather than
    a dev-only one.
  - Removed a dead `@qti-components/theme` mapping in the root `tsconfig.json` pointing at a
    `src/index.ts` that does not exist.

- Updated dependencies [[`8959ee7`](https://github.com/Citolab/qti-components/commit/8959ee7e6417061d80fba5d027900dd7fc42afce)]:
  - @qti-components/theme@2.2.0

## 1.4.3

### Patch Changes

- [`46665d7`](https://github.com/Citolab/qti-components/commit/46665d7b8fca9a285089db230f1da8f65e1eed5d) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Make the published types usable from outside the workspace, and stop shipping a second copy of Lit.

  - **qti-components**: stop bundling Lit into the npm build. `noExternal` included `lit`, while `package.json` also declared it a dependency, so a consumer received the bundled copy _and_ installed one — and anything with its own Lit components ran two. Two copies mean two `ReactiveElement` base classes (`instanceof` fails across them), two `@lit/context` registries, and lit's "Multiple versions of Lit loaded" warning, which counts registered instances rather than comparing versions. `lit`, `lit-html`, `lit-element` and `@lit/*` are now external for the npm build; the CDN builds still bundle everything, as they must.
  - **qti-components**: emit self-contained declarations. `dts: { resolve: true }` only inlines types behind bare specifiers, so the ~20 deep subpath imports of `@qti-components/*` — devDependencies, deliberately not published — stayed in the output. The runtime worked while the types were unresolvable, and consumers had to install those devDependencies by hand to type-check at all. The declaration build now resolves each specifier to the sibling package's built `.d.ts`; nothing but real runtime dependencies (`lit`, `@heximal/templates`) is left external.
  - **qti-components**: accept a React ref. The generated JSX types declared `ref` as the element or a callback taking it, which is right for a Lit template and wrong for React — and unfixable downstream, since the generator emits both `declare module "react"` and `declare global`, so a consumer's augmentation merges rather than replaces. `ref` now also accepts a `RefObject`.
  - **qti-item**, **qti-test**: type `itemURL` / `itemDoc` / `itemXML` and `testURL` / `testDoc` / `testXML` as `| null`. All six initialise to `null` while declaring a non-null type, which compiled only because the workspace builds without `strictNullChecks`. Consumers on `strict` were unable to pass the `null` these properties already hold — note that they now have to handle it.
  - **base**, **interactions-core**, **inline-choice-interaction**: take `PropertyValues` rather than `PropertyValues<this>` in `firstUpdated`, `willUpdate` and `updated`. The polymorphic `this` narrowed the parameter per subclass, which made every interaction structurally incompatible with `LitElement` — so `Constructor<LitElement>`, the standard constraint for a Lit mixin, rejected all of them and a consumer could not wrap an interaction in a mixin without casting.
  - **qti-test**: describe what `TestNavigationMixin` actually adds. Its interface placeholder was an empty `declare class`, so the returned `Constructor<…> & T` contributed nothing and `navigate`, `requestTimeout`, `postLoadTransformCallback`, `postLoadTestTransformCallback` and `navigateTo` were all erased from `QtiTest`'s public type — consumers had to intersect the class with `IQtiTest` by hand to describe one element. `ITestNavigationMixin` now carries them, plus the previously undeclared `getLoadingProgress`, and the mixin class `implements` it so the two cannot drift apart.
  - **qti-test**: drop `showLoadingIndicators` and `retryNavigation` from `ITestNavigationMixin`, and so from `IQtiTest`. Nothing implemented either — they existed only in the interface, and `retryNavigation()` would have thrown. No runtime behaviour changes, but code that referenced them in a type position will no longer compile.

- Updated dependencies [[`46665d7`](https://github.com/Citolab/qti-components/commit/46665d7b8fca9a285089db230f1da8f65e1eed5d)]:
  - @qti-components/base@2.0.1
