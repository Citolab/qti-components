# @qti-components/extended

## 1.0.0-next.20

### Minor Changes

- [#631](https://github.com/Citolab/qti-components/pull/631) [`d4c0480`](https://github.com/Citolab/qti-components/commit/d4c04800183b63c95e4b77a848b404ac220f4290) Thanks [@herrKlein](https://github.com/herrKlein)! - Four item fields in `<test-stamp>` and `computedContext`, so a host keeps no list of its own: `changed` (an answer changed since the last ended attempt) and `graded` (an externally scored item got its `SCORE` through `setOutcomes`) are new and saved in `state`; `externalScored` and `completionStatus` were there and are now host API. `<test-scoring-buttons>` gives `graded` to its template. Next in a linear part and a time limit now also score an answer that was changed before the state was restored.

  Host notes: `plans/host-migration/kennisnet.md` and `plans/host-migration/qti-player.md` → "Four item fields replace the lists you keep".

### Patch Changes

- Updated dependencies [[`d4c0480`](https://github.com/Citolab/qti-components/commit/d4c04800183b63c95e4b77a848b404ac220f4290)]:
  - @qti-components/base@3.0.0-next.42
  - @qti-components/elements@2.0.0-next.30
  - @qti-components/test@2.0.0-next.72

## 1.0.0-next.19

### Major Changes

- [#608](https://github.com/Citolab/qti-components/pull/608) [`a2c34c8`](https://github.com/Citolab/qti-components/commit/a2c34c8fe1d67939dc76a78f3cbae4bd442f4c40) Thanks [@herrKlein](https://github.com/herrKlein)! - 10.0 ships without the 9.x names (roadmap 5 phase 26 part A). Every name that was kept "for one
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

### Patch Changes

- Updated dependencies [[`a2c34c8`](https://github.com/Citolab/qti-components/commit/a2c34c8fe1d67939dc76a78f3cbae4bd442f4c40)]:
  - @qti-components/base@3.0.0-next.37
  - @qti-components/elements@2.0.0-next.25
  - @qti-components/test@2.0.0-next.67
  - @qti-components/utilities@2.0.0-next.2

## 1.0.0-next.18

### Minor Changes

- [#579](https://github.com/Citolab/qti-components/pull/579) [`cea924e`](https://github.com/Citolab/qti-components/commit/cea924e8342864f51e68496a0bbd6ce46862159f) Thanks [@herrKlein](https://github.com/herrKlein)! - Look: the sheet of `<test-character-sheet>` is `20em` wide instead of `20rem`, so `font-size` on the element scales it. There is no `--qc-size-sheet` token (decided against). Host migration: [qti-player](../plans/host-migration/qti-player.md) → "Tokens for the button box and for feedback".

### Patch Changes

- Updated dependencies [[`cea924e`](https://github.com/Citolab/qti-components/commit/cea924e8342864f51e68496a0bbd6ce46862159f)]:
  - @qti-components/test@2.0.0-next.61

## 1.0.0-next.17

### Minor Changes

- [#576](https://github.com/Citolab/qti-components/pull/576) [`6f1cf7c`](https://github.com/Citolab/qti-components/commit/6f1cf7c355cb1f7a585d1549400115c7060f1db9) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-item-link>` takes `disabled` (reflected), as the other test controls do: a click on a disabled link does not go to its item, and the link paints the disabled look and is announced disabled (`role="button"`, `aria-disabled`; a role the host sets is kept). A stamp template sets it per link with `?disabled="{{ … }}"`, for a host rule on which items the candidate may open ([#569](https://github.com/Citolab/qti-components/issues/569)). Host notes: [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md) (replaces `inert` on the Wikiwijs pages), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md).

## 1.0.0-next.16

### Major Changes

- [#565](https://github.com/Citolab/qti-components/pull/565) [`3fe3d1b`](https://github.com/Citolab/qti-components/commit/3fe3d1bdff1d6c48a7d5b80a93fe54b3a64e4e1c) Thanks [@herrKlein](https://github.com/herrKlein)! - The test plugins are in the umbrella: `import '@citolab/qti-components/extended'` registers every plugin of `@qti-components/extended` and exports their classes, next to the package root or `/corrections`. `@qti-components/extended` no longer has the umbrella as a peer: it imports the core packages like the others the umbrella bundles, and its `/react` entry is gone (the umbrella's `/react` lists the plugins). Hosts import the plugins through the umbrella and drop the second package; installing `@qti-components/extended` next to the umbrella loads a second copy of the test's context.

  The umbrella publishes its custom-elements manifest, the one Storybook reads and the JSX types are written from, as `dist/custom-elements.json` (`package.json` → `customElements`, export `./custom-elements.json`), so a host can check its markup against it from `node_modules` (for example with `wctools validate`). Multi-word attributes are kebab-case, as on our other elements: the labels of `test-show-correct-response` and `item-show-correct-response` are `show-correct-text`, `hide-correct-text` and `no-correct-response-text`, those of `item-show-candidate-correction` `show-candidate-correction-text`, `hide-candidate-correction-text` and `no-correct-response-text` (**breaking**: they were Lit's run-together defaults, `showcorrecttext` and so on, with no alias), and `requestTimeout` on `qti-test` reflects to `request-timeout`, the name `plans/host-api.md` gives it. The manifest and the JSX types now list attribute names markup can set; they listed the camelCase property names.

  Host migration: [qti-player](../plans/host-migration/qti-player.md) (also "The corrections buttons' label attributes are kebab-case"), [CitoTestUit](../plans/host-migration/citotestuit.md), [Examenkompas](../plans/host-migration/examenkompas.md), [Kennisnet](../plans/host-migration/kennisnet.md), [PeilingLezen](../plans/host-migration/peilinglezen.md) ("The test plugins are in the umbrella"). Decision: `plans/host-api.md` → "The umbrella bundles the test plugins as `/extended`; one custom-elements manifest".

### Patch Changes

- Updated dependencies [[`3fe3d1b`](https://github.com/Citolab/qti-components/commit/3fe3d1bdff1d6c48a7d5b80a93fe54b3a64e4e1c)]:
  - @qti-components/test@2.0.0-next.58

## 1.0.0-next.15

### Minor Changes

- [#559](https://github.com/Citolab/qti-components/pull/559) [`647ade2`](https://github.com/Citolab/qti-components/commit/647ade280011aa37208df6be238b79030d0ed293) Thanks [@herrKlein](https://github.com/herrKlein)! - A simultaneous test part now records that it was handed in (issue [#558](https://github.com/Citolab/qti-components/issues/558)). `activeTestpart.submitted` in `<test-stamp>` (and `testParts[].submitted` in `computedContext`) is true once the part is submitted by `submit()` or by a time limit on the test or the part, and stays false in an individual part. The state keeps the parts handed in as `session.submittedParts` (optional; a state without it reads as none), so a resumed test still knows. `qc-test-part-submitted` is now sent for every whole-part hand-in, also with `items: []` when no item was opened; a second hand-in of the part sends nothing. Hosts that inferred the hand-in from `numAttempts` should read `activeTestpart.submitted`: [qti-player](../plans/host-migration/qti-player.md) ("A handed-in part is recorded"), recommended, nothing required. Decision: `plans/qti-decisions.md` Q-64.

### Patch Changes

- Updated dependencies [[`e39b981`](https://github.com/Citolab/qti-components/commit/e39b981c77c198450e8eb5f278c6e244152050d9), [`647ade2`](https://github.com/Citolab/qti-components/commit/647ade280011aa37208df6be238b79030d0ed293)]:
  - @citolab/qti-components@10.0.0-next.80

## 1.0.0-next.14

### Patch Changes

- [#554](https://github.com/Citolab/qti-components/pull/554) [`5851c63`](https://github.com/Citolab/qti-components/commit/5851c630efcd11cced5777cc2225ad997cd1d21b) Thanks [@herrKlein](https://github.com/herrKlein)! - Both packages have a README on npm: how to install and start a test, what is public (`plans/host-api.md`, the `qc-*` events, the `--qc-*` and `--button-*` tokens), where the migration notes and the qti-player cookbook are, and, for `@qti-components/extended`, which of a player's own features each plugin replaces.
- Updated dependencies [[`f82cfa6`](https://github.com/Citolab/qti-components/commit/f82cfa6e7dc1ad10682bf1e365df22fa48dab44e), [`094dc88`](https://github.com/Citolab/qti-components/commit/094dc8855b759f28fc36b13101a3b50a337e95b4), [`5851c63`](https://github.com/Citolab/qti-components/commit/5851c630efcd11cced5777cc2225ad997cd1d21b), [`79dd6d0`](https://github.com/Citolab/qti-components/commit/79dd6d08ff39c5fadcf59192761fe0ca1a1c0eb7)]:
  - @citolab/qti-components@10.0.0-next.78

## 1.0.0-next.13

### Patch Changes

- [#548](https://github.com/Citolab/qti-components/pull/548) [`a10672b`](https://github.com/Citolab/qti-components/commit/a10672b1584a55257852ffa6d7472505c4031ddd) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-feature-support-check`: the message's part is `text`, no longer `message`. `message` is an interaction's validation message, which the theme paints as a warning box, so with a theme the banner's message showed as one.

## 1.0.0-next.12

### Minor Changes

- [#543](https://github.com/Citolab/qti-components/pull/543) [`de3b6b7`](https://github.com/Citolab/qti-components/commit/de3b6b7f9a946046ee53a4b5573679093c2a6641) Thanks [@herrKlein](https://github.com/herrKlein)! - New plugin `<test-feature-support-check>`: placed above the test, it checks once whether the browser supports what a test needs, and shows nothing when it does. When a required feature is missing it shows a red banner (`status="unsupported"`: the test does not run reliably), when only something optional is missing an orange one (`status="limited"`). The banner names the missing features and the browser with its version; the `unsupported` and `limited` slots take the host's own message, and `missing` lists the features for a host that logs them. It checks capabilities, never the browser's name: in Chrome terms 125 runs every test and 128 everything as intended. See the "Browser support" page.

## 1.0.0-next.11

### Major Changes

- [#464](https://github.com/Citolab/qti-components/pull/464) [`cb6b8b9`](https://github.com/Citolab/qti-components/commit/cb6b8b9a3612b6734ba4473840f8eade29bfb91e) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`, `qti-extended-jsx.d.ts`), list only public members. Private, protected, `#private` and static members are gone everywhere. A QTI element keeps only its attribute-backed properties (its QTI attributes, and `response`, `disabled`, `readonly` and `name` on the form-associated interactions), so `value`, `configContext`, `validate()`, `saveResponse()`, `calculate()` and similar internals are no longer JSX props or Storybook controls. Our own elements list only what the host API names, plus the attributes of controls and plugins.

  - `checkDisabled()` on `<test-next>`, `<test-prev>` and `<test-end-attempt>`, and `sectionItems` and `itemIndex` on the first two, are `#private`. `<test-view-toggle>`'s `_switchView()` and `myTemplate`, and `<test-scoring-buttons>`' `myTemplate`, are `#private` too.
  - Tagged `@internal`, so out of the manifest but still on the class: `updateAssessmentItemView` on the correction elements, the `computedContext` of the correction and print controls, `_internalDisabled` and `_handleTestElementChange` on the navigation controls, `testDoc` and `testXML` on `<test-container>`, `itemDoc` on `<item-container>`, and `_ttsContext` on `<test-item-to-speech>`.
  - `<test-lock>`'s `unlock()` is now part of the host API.

### Patch Changes

- Updated dependencies [[`cb6b8b9`](https://github.com/Citolab/qti-components/commit/cb6b8b9a3612b6734ba4473840f8eade29bfb91e)]:
  - @citolab/qti-components@10.0.0-next.60

## 1.0.0-next.10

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
  - @citolab/qti-components@10.0.0-next.59
  - @qti-components/utilities@2.0.0-next.1

## 1.0.0-next.9

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/utilities@2.0.0-next.0
  - @citolab/qti-components@10.0.0-next.58

## 1.0.0-next.8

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
  - @citolab/qti-components@10.0.0-next.57

## 1.0.0-next.7

### Patch Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

- Updated dependencies [[`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8)]:
  - @citolab/qti-components@10.0.0-next.56

## 1.0.0-next.6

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
  - @citolab/qti-components@10.0.0-next.55

## 1.0.0-next.5

### Minor Changes

- [#406](https://github.com/Citolab/qti-components/pull/406) [`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53) Thanks [@herrKlein](https://github.com/herrKlein)! - New plugin `<test-time-up>` (roadmap 1, T5b): when the test's `max-time` has run out without `allow-late-submission`, it covers the test with a modal that Escape does not close, and with `submit` it submits the test once (`qc-test-submit`). It reads `computedContext.time.timeUp`, so a page that restores a state whose time was up is blocked again. It reflects `time-up`, fires `time-up` when it shows, and has the parts `dialog` and `notice`. Documented on the site's qti-test → Time limits page.

- [#406](https://github.com/Citolab/qti-components/pull/406) [`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53) Thanks [@herrKlein](https://github.com/herrKlein)! - New plugin `<test-timer>` (roadmap 1, T5c): shows the candidate the time left of a `qti-time-limits` `max-time`, as `m:ss` or `h:mm:ss`, read from `computedContext` so it never counts on its own. `scope` picks the test (default), `test-part`, the innermost `section` with a limit, or the `item`; it is hidden where that level has no `max-time`. `warn-at` sets the `warning` state from that many seconds left; `expired` is set when the time is over. The time is a `role="timer"` labelled by the element's content; parts `label` and `time`. With it the conformance criterion T2-L2-D1 passes. Documented on the site's qti-test → Time limits page.

### Patch Changes

- Updated dependencies [[`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53), [`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53)]:
  - @citolab/qti-components@10.0.0-next.43

## 1.0.0-next.4

### Minor Changes

- [#405](https://github.com/Citolab/qti-components/pull/405) [`e382534`](https://github.com/Citolab/qti-components/commit/e382534e2eed087c3f3ef55ce66dfd4b6dbfa909) Thanks [@herrKlein](https://github.com/herrKlein)! - A test part with `submission-mode="simultaneous"` is a paper exam, as QTI 3 says (info model §2.8.2, §5.159; implementation guide §4.1; roadmap 1, T6):

  - Every item is scored in the background when it is first shown, and again on every response change, without ending the attempt: the item's outcomes follow the answer, `numAttempts` stays 0 and `completionStatus` is not set to `completed`, so a saved state holds the scores at any moment. An item whose `SCORE` is `external-scored` is left alone, as before. `auto-score-items` adds nothing there.
  - No feedback shows until the part is submitted (`rules.mayShowFeedback` is false); then `show-feedback` decides. `<test-scoring-feedback>` shows only `data-in-progress` until then.
  - Nothing ends an attempt before the part is submitted: `<test-end-attempt>` and `qti-end-attempt-interaction` are disabled, and `qc-test-end-attempt` is ignored with a warning. Items are not locked.
  - `submit()` / `qc-test-submit` submits the part first (`submitTestPart`): each item the candidate opened gets `numAttempts` 1, a non-adaptive one `completionStatus` `completed`, and is locked; an item never opened stays `not_attempted`. The new notification `qc-test-part-submitted` (`{ testPart, items }`) is sent per part, before the test's outcome processing.
  - Adaptive items are not compatible with a simultaneous part (§5.159); they run as a single attempt, without their loop.

  `@qti-components/delivery` (0.x): `hasAttemptsLeft` gives a simultaneous part one attempt, and `itemRules` shows no feedback there before the session is over. Host migration: "A simultaneous part is a paper exam (roadmap 1, T6)" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

### Patch Changes

- Updated dependencies [[`e382534`](https://github.com/Citolab/qti-components/commit/e382534e2eed087c3f3ef55ce66dfd4b6dbfa909), [`1ef4806`](https://github.com/Citolab/qti-components/commit/1ef48067b939c5c2eeca44e0e37d81ba9af79921)]:
  - @citolab/qti-components@10.0.0-next.42

## 1.0.0-next.3

### Major Changes

- [#391](https://github.com/Citolab/qti-components/pull/391) [`edc5427`](https://github.com/Citolab/qti-components/commit/edc5427dfc3b01fd7e15f63726776b623a975a83) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-stamp>`'s view is typed and derived from `computedContext` (roadmap 1, T2a). `stampContext` keeps its keys (`view`, `test`, `activeTestpart`, `activeSection`, `activeItem`) and is exported as the `StampContext` type; it holds only the test part the candidate is in. The documented contract is `view`, `test.title`, `test.plugins`, `activeTestpart.items` (every item of the part in document order, each its computed entry without `variables`), `activeTestpart.sections` (flat, with `parentId`, `depth` and their own items) and `activeItem`; other keys stay but are outside it. `<test-item-link>` and `<test-section-link>` are documented as the links a template stamps. `test` now holds only `identifier`, `title` and `plugins` (no `view` or `itemElement`). The stamp's event is now `qc-stamp-context-updated`; `qti-stamp-context-updated` is sent next to it with the same `detail` until the next major (host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md)).

### Patch Changes

- Updated dependencies [[`edc5427`](https://github.com/Citolab/qti-components/commit/edc5427dfc3b01fd7e15f63726776b623a975a83)]:
  - @citolab/qti-components@10.0.0-next.36

## 1.0.0-next.2

### Major Changes

- [#385](https://github.com/Citolab/qti-components/pull/385) [`25d613b`](https://github.com/Citolab/qti-components/commit/25d613b655545abcf6e884711411b6ffcfbb925c) Thanks [@herrKlein](https://github.com/herrKlein)! - `computedContext` is the tree of the test (roadmap 1, T2d). `testParts[].sections` nest as the test nests them, and each section's `content` holds its item-refs and subsections in document order (`kind: 'section' | 'item'`); a section has `visible`, and no `items` of its own any more. Each item gains `kind: 'item'` and `instance`, which is what the candidate's state, `navItemRefId`, `navigateTo` and `itemElement` name it by: the item-ref identifier, or `item-3#2` for a `with-replacement` clone, whose `identifier` is now the item-ref it copies (`item-3`). `itemOrder` and `allowSkipping` on parts and sections are removed (an item's `sessionControl.allowSkipping` is the one that applies), and the types (`ComputedContext`, `ComputedTestPart`, `ComputedSection`, `ComputedItem`) are read-only. A context a host builds by hand (in its tests) nests its sections the same way and gives each item `kind: 'item'`, `instance`, `index`, `active` and `categories`, now required: without `kind` the helpers below find no items. For flat reading, `@qti-components/test` and its `plugin-api` export `itemsInOrder(testPart)`, `sectionsInOrder(testPart)`, `activeTestPart`, `activeSection` and `activeItem`; a reader of `part.sections.flatMap(section => section.items)` calls `itemsInOrder(part)`. The plugins and controls read the tree through them. `<test-stamp>` keeps its template names, and `activeTestpart.items` now follows document order. `<test-scoring-feedback>` shows its `data-informational` text for an item in `config.infoItemCategory`, no longer for a `category` field only host data set, and nothing for such an item when `data-informational` is not set (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

### Patch Changes

- Updated dependencies [[`7dd6bb8`](https://github.com/Citolab/qti-components/commit/7dd6bb880d29e502315b26a4d4f4d6a5b66ae567), [`25d613b`](https://github.com/Citolab/qti-components/commit/25d613b655545abcf6e884711411b6ffcfbb925c)]:
  - @citolab/qti-components@10.0.0-next.35

## 1.0.0-next.1

### Major Changes

- [#382](https://github.com/Citolab/qti-components/pull/382) [`5928092`](https://github.com/Citolab/qti-components/commit/5928092db7355c9f27e5eb3ea91c0c950f78ed4b) Thanks [@herrKlein](https://github.com/herrKlein)! - Host fields no longer override computed fields (roadmap 1, T2b). The fields a host passes per item through `initContext` on `test-navigation` now arrive under `data` on each `computedContext` item (`{}` when there are none), never at the item's top level, so a host field can no longer replace `sessionControl`, `adaptive`, `variables`, `externalScored` or any other field the test, the item or the candidate's state gives. A `<test-stamp>` template reads `activeItem.data.<field>`. A restored `testContext` item likewise contributes only the fields an item context holds. `externalScored` comes only from `external-scored` on the item's `SCORE` outcome declaration, and `<test-scoring-feedback>` and `<test-scoring-buttons>` both read that one typed field; a host that scores items by hand sets the attribute in `postLoadTransformCallback`. `ComputedItem` gains `data` and `externalScored` and loses `type`, which nothing set (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

### Patch Changes

- Updated dependencies [[`5928092`](https://github.com/Citolab/qti-components/commit/5928092db7355c9f27e5eb3ea91c0c950f78ed4b)]:
  - @citolab/qti-components@10.0.0-next.32

## 1.0.0-next.0

### Major Changes

- [#349](https://github.com/Citolab/qti-components/pull/349) [`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4) Thanks [@herrKlein](https://github.com/herrKlein)! - New package `@qti-components/extended`: the test plugins. These move here out of `@qti-components/test`: `<test-item-link>`, `<test-section-link>`, `<test-scoring-buttons>`, `<test-scoring-feedback>`, `<test-view>`, `<test-view-toggle>`, `<test-print-context>`, `<test-print-item-variables>`, `<test-print-state>` (with `formatVariableValue`), `<test-stamp>`, `<test-bookmark>` (with `bookmarkedItems`) and text-to-speech (`<test-item-to-speech>`, the `test-tts-*` buttons, `ttsElements`). The new zoom and character-sheet plugins are here too. `@qti-components/test` keeps `<test-next>`, `<test-prev>`, `<test-end-attempt>`, `<test-container>`, `<test-navigation>` and the plugin `<test-submit>`.

  **Removed:** `<test-check-item>` (`TestCheckItem`), and with it the corrections build's `TestCheckItemCorrection`. It ended the attempt of the item on screen without the guards `<test-end-attempt>` has (attempts used, answer not valid yet) and then switched the test to the scorer view. Use `<test-end-attempt>`, and `<test-view-toggle>` where the view should change too. No surveyed host used it.

  **Breaking:** `@qti-components/test`, `@citolab/qti-components` and `@citolab/qti-components/corrections` no longer register or export these plugins, and the umbrella's CDN bundle and React types no longer contain them. The extended package is not part of the umbrella: install it next to it and import it once (`import '@qti-components/extended'`). It has `@citolab/qti-components` as a peer dependency and imports from its subpaths, so the plugins share the umbrella's single copy of the test and its contexts. It registers only its own tags, so it loads in any order next to the package root or `/corrections`. `@qti-components/extended/elements` gives the `{ tag, ctor }` pairs (`qtiExtendedElements`) for a scoped registry. Tags, attributes, parts, tokens and the state entries (`session.plugins.bookmarks`) are unchanged. Two type changes come with the move: `QtiTestPluginState` no longer declares `bookmarks`, so `pluginState(context, 'bookmarks')` is a type error now (use `bookmarkedItems(context)`); and the umbrella's React types (`@citolab/qti-components/react`) no longer list the moved tags, which come from `@qti-components/extended/react` instead. The umbrella's CDN bundle is self-contained, so the extended package needs the npm build of the umbrella: loading the CDN bundle by script tag and the plugins from npm gives two copies of the test, and the plugins never see it.

  `@qti-components/test` gains a `plugin-api` entry, and the umbrella exposes it as `@citolab/qti-components/qti-test/plugin-api`. It registers nothing: the public events and their helpers, `pluginState`, the state types and `controlStyles`, the look of the test controls. A plugin in its own package builds on it through the umbrella, with the umbrella as a peer dependency.

  Host notes: `plans/host-migration/citotestuit.md` (uses text-to-speech; item links and scoring in templates), `plans/host-migration/examenkompas.md`, `plans/host-migration/kennisnet.md`, `plans/host-migration/peilinglezen.md`.

### Minor Changes

- [#349](https://github.com/Citolab/qti-components/pull/349) [`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4) Thanks [@herrKlein](https://github.com/herrKlein)! - New plugin `<test-lock>`, ported from the prototype in QTI-Extended and rebuilt on the public plugin API. It locks the test when the candidate leaves the page (another tab or window, or the page hidden) and covers it with a modal until it is unlocked. Focus moving into an iframe of the test, such as a portable custom interaction, does not lock it.

  The lock lives in the test's state under `session.plugins.lock` (`{ locked, times }`), so a host that stores `state` keeps it over a reload, and `times` shows a proctor how often the candidate left; `lockState(computedContext)` reads it. With a `code` the modal asks for it; without one only the host unlocks, with `unlock()`. It fires `lock` and `unlock`; the labels are attributes (Dutch by default) and the message is its content. It is a deterrent for a supervised session, not security: the code is in the page.

- [#349](https://github.com/Citolab/qti-components/pull/349) [`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4) Thanks [@herrKlein](https://github.com/herrKlein)! - Two new test plugins, for a candidate's toolbar.

  - **Zoom**: `<test-zoom-in>`, `<test-zoom-out>` and `<test-zoom-reset>` scale the rendered items with the CSS `zoom` property, so the page around them does not move. The level is kept in the test's state under `session.plugins.zoom` (absent at 100%), so a host that stores `state` stores it and a reloaded test shows the items at the same size. `test-zoom-reset` shows the level (`100%`) when it has no content of its own; `step`, `min` and `max` on a button set how far it goes. `zoomLevel(computedContext)` gives a host's own code the level.
  - **Character sheet**: `<test-character-sheet>` opens a sheet of characters that are not on the keyboard (`characters`, a space-separated string; the default is a Dutch set) and types the one the candidate picks into the answer field they were writing in: the last text field or text area of a rendered item that had focus. It is `disabled` until such a field had focus. The character goes in at the caret, replacing a selection, and the field gets a `change` event, so the interaction records the new answer. The sheet closes on Escape, on a click outside it and when another item comes on screen; `::part(sheet)` and `::part(key)` style it.

  Both read only `computedContext` and the public requests, so they sit anywhere inside `<test-navigation>`.

  Host notes: `plans/host-migration/citotestuit.md`, `plans/host-migration/examenkompas.md` (zoom and the character sheet replace the hosts' own zoom and symbol picker). Kennisnet and PeilingLezen have neither.

### Patch Changes

- Updated dependencies [[`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4), [`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4)]:
  - @citolab/qti-components@10.0.0-next.17
