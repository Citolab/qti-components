# @qti-components/base

## 3.0.0-next.42

### Minor Changes

- [#631](https://github.com/Citolab/qti-components/pull/631) [`d4c0480`](https://github.com/Citolab/qti-components/commit/d4c04800183b63c95e4b77a848b404ac220f4290) Thanks [@herrKlein](https://github.com/herrKlein)! - Four item fields in `<test-stamp>` and `computedContext`, so a host keeps no list of its own: `changed` (an answer changed since the last ended attempt) and `graded` (an externally scored item got its `SCORE` through `setOutcomes`) are new and saved in `state`; `externalScored` and `completionStatus` were there and are now host API. `<test-scoring-buttons>` gives `graded` to its template. Next in a linear part and a time limit now also score an answer that was changed before the state was restored.

  Host notes: `plans/host-migration/kennisnet.md` and `plans/host-migration/qti-player.md` → "Four item fields replace the lists you keep".

## 3.0.0-next.41

### Minor Changes

- [#627](https://github.com/Citolab/qti-components/pull/627) [`4b7812c`](https://github.com/Citolab/qti-components/commit/4b7812c5801c3b194248f27dfc468c50bc3929b1) Thanks [@herrKlein](https://github.com/herrKlein)! - An empty answer is valid unless the item sets a minimum, as QTI says, so `validate-responses="true"` no longer keeps `<test-end-attempt>` disabled on it. This changes text entry, gap match, graphic gap match, associate, upload, custom interactions and PCIs. To refuse an unanswered item, use `allow-skipping="false"`.

  - `min-associations` is 0 by default on gap match, graphic gap match and associate (it was 1).
  - A `qti-match-tabular` follows `min-associations` and `max-associations` instead of asking for one answer per row. QTI's default maximum is 1, so a table with more rows to answer sets `max-associations`.
  - Once loaded, a PCI is invalid only while its `checkValidity()` gives false, now also before the first answer; undefined is no verdict. While it is still loading, an empty response is invalid.
  - `isDefaultResponse` is true for a multiple response that was given and emptied, so `allow-skipping="false"` refuses it.

  What hosts do: [upgrades](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/upgrades.md), and per host [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

## 3.0.0-next.40

### Patch Changes

- [#626](https://github.com/Citolab/qti-components/pull/626) [`a59a5d8`](https://github.com/Citolab/qti-components/commit/a59a5d83a7ce04a13486eed5ac86252c6f0d68bb) Thanks [@herrKlein](https://github.com/herrKlein)! - An attempt that closes the item no longer shows a validation message. With `max-attempts="1"` and an invalid answer (`validate-responses="false"`, QTI's default), End Attempt showed "Please select at least 1 option." under an item the candidate could no longer change. The item now reports its validity after the attempt is processed, and only when it is still open; the same goes for an adaptive item that is completed and for `qti-end-attempt-interaction`. An interaction that becomes disabled takes away the message it was showing. With attempts left the message shows as before, and whether the attempt counts has not changed. Host notes: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [Peiling Lezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

## 3.0.0-next.39

### Patch Changes

- [#621](https://github.com/Citolab/qti-components/pull/621) [`1d04bcb`](https://github.com/Citolab/qti-components/commit/1d04bcbe6858bc3e6cb99cca8ca8b48fe2484a9d) Thanks [@herrKlein](https://github.com/herrKlein)! - `qc-item-feedback-hidden` now also comes for feedback the host took over (it cancelled `qc-item-feedback-show`), when that feedback no longer applies: its condition turned false, also after a reset. A host that shows feedback in its own place adds it on show and removes it on hidden, and no longer has to rebuild the condition itself. Not sent when the item leaves the page: clear on `qc-test-navigation-started`. A repeat attempt with the same outcome still sends neither.

  Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/qti-player.md` → "Feedback you took over is hidden too".

## 3.0.0-next.38

### Major Changes

- [#615](https://github.com/Citolab/qti-components/pull/615) [`193dade`](https://github.com/Citolab/qti-components/commit/193dade0b9cc6022107ca70fb417b5d39135d76c) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `inline-choice-prompt` delivery option (`inlineChoicePrompt`, also as a `configContext` key) is removed from `qti-test` and `qti-item`. An inline choice's prompt is the item's `data-prompt`, else `select`. A host that wants its own prompt sets `data-prompt` in a `qc-item-transform` listener, where the item has none ([#611](https://github.com/Citolab/qti-components/issues/611)). Host-migration entries: `plans/host-migration/{kennisnet,citotestuit}.md` → "No `inline-choice-prompt`", and `plans/host-migration/upgrades.md` → Unreleased.

## 3.0.0-next.37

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
  - @qti-components/utilities@2.0.0-next.2

## 3.0.0-next.36

### Minor Changes

- [#607](https://github.com/Citolab/qti-components/pull/607) [`7ad1770`](https://github.com/Citolab/qti-components/commit/7ad177082cf470e5742759e947bf478696a5f3bc) Thanks [@herrKlein](https://github.com/herrKlein)! - `<qti-item>` has the shape of `<qti-test>`: `src` and `xml` (which wins) load the item into the `item-container` inside it; `state` and `qc-item-state-changed` save and resume it, with the shuffle seed; `endAttempt()`, `reset()`, `getOutcome()`, `item`, `disabled` and `readonly` on `<qti-item>`; `qc-item-transform`, `qc-item-loaded` and `qc-item-load-failed`. The item sends `qc-item-loaded` and `qc-item-state-changed` itself, so they reach `<qti-test>` too. `<qti-item>` handles `qc-item-set-outcomes` from a plugin beside the item, `qc-item-end-attempt` and `qc-item-switch-view`; the corrections' `<qti-item>` handles `qc-item-show-correct-response` (`{ show, mode? }`) and `qc-item-show-candidate-correction`.

  Breaking, with no alias: `item-url`, `itemURL` and `itemXML` on `item-container` are removed (use `src` / `xml` on `<qti-item>`); the internal requests `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction` and `item-switch-correct-response-mode` are removed; `QtiTestStateItem` is `QtiItemState` from `@qti-components/base`; `ItemTransformDetail` moves from `@qti-components/test` to `@qti-components/elements`. Host-migration entries: `plans/host-migration/{citotestuit,kennisnet,examenkompas,peilinglezen,qti-player,qti-editor}.md` → "`<qti-item>` has the shape of `<qti-test>`" and "`QtiTestStateItem` is `QtiItemState`". QTI-Editor's item preview sets `itemXML` and must move to `xml` on `<qti-item>`.

## 3.0.0-next.35

### Major Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - The feedback and rubric events have their final names ([#603](https://github.com/Citolab/qti-components/issues/603)): `qc-item-feedback-show`, `qc-item-feedback-hidden` and `qc-item-rubric-place`. The prerelease names `qc-feedback-show`, `qc-feedback-hide` and `qc-item-rubric-placement`, and the `cito-*` names, are sent too until 11; cancelling works under each name.

  **Breaking** for hosts on a 10.0 prerelease: `qc-item-feedback-hidden` (and so `qc-feedback-hide`) comes after the feedback is hidden and cannot be cancelled, it also comes when the candidate closes a modal, and `detail.itemIdentifier` is now `detail.item`. Subclasses of `QtiFeedback` override `feedbackHidden()` instead of `feedbackHiding()`.

  Host migration: `plans/host-migration/qti-player.md` and `plans/host-migration/kennisnet.md`.

### Patch Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-modal-feedback` the candidate closed no longer opens again when they change their answer. It shows again after their next attempt.

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - `<qti-test>` sends `qc-test-transform` and `qc-item-transform` when the XML of the test, or of an item, is loaded and not rendered yet ([#601](https://github.com/Citolab/qti-components/issues/601)). A listener changes it through `detail.transformer`, and holds the rendering with `detail.waitUntil(promise)`. The changes of every listener add up.

  `postLoadTestTransformCallback` and `postLoadTransformCallback` are deprecated: they run after the listeners, warn once, and are removed in 11.

  Host migration (recommended): the entry "The transform callbacks are events ([#601](https://github.com/Citolab/qti-components/issues/601))" in `plans/host-migration/` `qti-player.md`, `kennisnet.md`, `examenkompas.md`, `peilinglezen.md` and `citotestuit.md`.

## 3.0.0-next.34

### Patch Changes

- [#574](https://github.com/Citolab/qti-components/pull/574) [`bb57b8a`](https://github.com/Citolab/qti-components/commit/bb57b8aba16bfcf54cb91591250d1edade48d3a4) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` reports validity when the candidate ends an attempt, by End Attempt or by Next in a linear individual part, as the 10.0 notes already said: an interaction with too few answers now shows its message then (in the way `validation-display-mode` sets). Until now it reported only when `reportValidityAfterScoring` was `true`. That key is deprecated and honoured until 11: `false` still keeps the report back. A response change scored in the background and a time-up report only with `true`, as before; a part handed in does not report. Host notes: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [Peiling Lezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

## 3.0.0-next.33

### Minor Changes

- [#559](https://github.com/Citolab/qti-components/pull/559) [`647ade2`](https://github.com/Citolab/qti-components/commit/647ade280011aa37208df6be238b79030d0ed293) Thanks [@herrKlein](https://github.com/herrKlein)! - A simultaneous test part now records that it was handed in (issue [#558](https://github.com/Citolab/qti-components/issues/558)). `activeTestpart.submitted` in `<test-stamp>` (and `testParts[].submitted` in `computedContext`) is true once the part is submitted by `submit()` or by a time limit on the test or the part, and stays false in an individual part. The state keeps the parts handed in as `session.submittedParts` (optional; a state without it reads as none), so a resumed test still knows. `qc-test-part-submitted` is now sent for every whole-part hand-in, also with `items: []` when no item was opened; a second hand-in of the part sends nothing. Hosts that inferred the hand-in from `numAttempts` should read `activeTestpart.submitted`: [qti-player](../plans/host-migration/qti-player.md) ("A handed-in part is recorded"), recommended, nothing required. Decision: `plans/qti-decisions.md` Q-64.

### Patch Changes

- [#562](https://github.com/Citolab/qti-components/pull/562) [`e39b981`](https://github.com/Citolab/qti-components/commit/e39b981c77c198450e8eb5f278c6e244152050d9) Thanks [@herrKlein](https://github.com/herrKlein)! - An item shown again keeps its candidate-correction verdicts. With `showCandidateCorrection(true)` held on `qti-test`, an item that renders later got its answer back from the test's state, and that restore counted as a changed answer, so its verdicts went at once (a regression in `10.0.0-next.79`, from the fix for [#255](https://github.com/Citolab/qti-components/issues/255)). The first answer an interaction takes over from its item, when it held none before, is now where it starts: the verdicts are judged for it. A changed answer still takes them away.

## 3.0.0-next.32

### Patch Changes

- [#545](https://github.com/Citolab/qti-components/pull/545) [`79dd6d0`](https://github.com/Citolab/qti-components/commit/79dd6d08ff39c5fadcf59192761fe0ca1a1c0eb7) Thanks [@herrKlein](https://github.com/herrKlein)! - Interactions work again in older Chrome (125 and earlier). An interaction that had no element of its own to attach its validation message to passed itself as the anchor, and those browsers reject that with a `NotFoundError`. The error broke the inline choice, select point and position object interactions, and a choice interaction without choices. Now no anchor is passed in that case, and the browser attaches the message to the interaction itself, as before.

## 3.0.0-next.31

### Patch Changes

- [#528](https://github.com/Citolab/qti-components/pull/528) [`31b5648`](https://github.com/Citolab/qti-components/commit/31b56489048c0087379ab6c01c4b8cbb2b75758b) Thanks [@herrKlein](https://github.com/herrKlein)! - Every exported name `plans/host-api.md` does not list is tagged `@internal` (roadmap 5, phase 10); nothing changes at runtime, and the published `.d.ts` keeps them: the tag says a host cannot rely on them.

  - `@internal`: the Lit context objects `computedContext`, `configContext`, `qtiContext`, `sessionContext` and `testContext` (a host sets the contexts through the properties of the same name); `getItemByUri`; `dispatchPublic`, `listenPublic`, `PUBLIC_EVENTS`, `pluginState` and `controlStyles` from the plugin API, and the item events' `dispatchPublic` / `listenPublic`.
  - `@qti-components/test` now also exports the details of its public events, `NavigationTarget`, `NavigationFailure` and `StateRefusal`, with `PublicEventMap` and `PublicEventName`. Until now only the plugin API did.
  - `ModuleResolutionConfig` stays public: CitoTestUit imports it for `configurePci`.
  - The mixins QTI-Editor builds on and each interaction's `/styles` entry stay public where they are.

  Host-migration entries: `plans/host-migration/qti-player.md` (`test-color-scheme` and the plugin API).

## 3.0.0-next.30

### Minor Changes

- [#527](https://github.com/Citolab/qti-components/pull/527) [`a7fb880`](https://github.com/Citolab/qti-components/commit/a7fb88086a8ec7fb98d2a1f1fbf6ce8456459ef4) Thanks [@herrKlein](https://github.com/herrKlein)! - What the host API shrink (roadmap 5, phase 10) takes out of the public surface, and one field it adds. All of it came in during the 10.0 prereleases, so nothing needs an alias.

  - `ComputedItem.hasCorrectResponse` is typed and documented: true when a response declaration of the item has a correct response, or a mapping or area mapping with an entry. It was already set once the item is fetched; `<test-stamp>` templates read it as `item.hasCorrectResponse`.
  - `computedItemContext` moves from `@qti-components/base` to `@qti-components/base/internal` and leaves the umbrella's root: it is internal, like consuming `computedContext` as a Lit context. Our item plugins import it from there.
  - `--qc-color-order-placed`, `--qc-color-order-placed-content` and `--qc-color-order-placed-border` are no longer tier-1 inputs. A placed order chip keeps the chip's look; tokens only, so a host has no other knob for it (`plans/host-api.md` → Decided, "The shrink").

  Host-migration entries: `plans/host-migration/qti-player.md` (stamp fields).

## 3.0.0-next.29

### Patch Changes

- [#500](https://github.com/Citolab/qti-components/pull/500) [`b7b8ba8`](https://github.com/Citolab/qti-components/commit/b7b8ba8f7ec1889891a52f8ae86cbc2eaac97639) Thanks [@herrKlein](https://github.com/herrKlein)! - An interaction's `name` property reflects to the `name` attribute, as a native form control's does, so the form data follows a change of name. Before, setting `.name` left the form field under the old name.

## 3.0.0-next.28

### Patch Changes

- [#466](https://github.com/Citolab/qti-components/pull/466) [`8310fad`](https://github.com/Citolab/qti-components/commit/8310fad36e8058c5a0c9ba2b250e8de9c5a0111b) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - A record response no longer keeps NULL fields. QTI has no NULL field, so a field with a NULL value is not part of the record, and a record without fields is NULL (1EdTech/qti-documentation#18):

  - A field a PCI reports as `"base": null`, or as a list without values, is left out of the stored record. It was stored as `field: null`.
  - A `qti-value` with no text in a record's `qti-default-value` is left out of the record. It was stored as `field: ''`.
  - A record left with no fields is NULL. A PCI that reports only NULL fields (a graph with no points plotted) now leaves the response NULL, so `qti-is-null` on it is true and the item counts as unanswered. Before, the record of NULL fields counted as a response.

  `qti-field-value` on a left-out field is NULL, as it was for a NULL field, so scoring a record that still has fields does not change.

## 3.0.0-next.27

### Patch Changes

- [#473](https://github.com/Citolab/qti-components/pull/473) [`88bf7b6`](https://github.com/Citolab/qti-components/commit/88bf7b697283fbc5725c1f93a7212459770eb41f) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-multiple` and `qti-ordered` work as QTI 3 says (issue [#393](https://github.com/Citolab/qti-components/issues/393)): a container argument adds its values one by one instead of nesting (`multiple(QUESTIONED, SUSPECT)` gives `TESS, TOM, BAKER`, not `"TESS,TOM", BAKER`), NULL arguments are ignored, and with no arguments or only NULL ones the result is NULL. Around another operator a NULL container is a NULL operand, so `qti-is-null` is true and `qti-container-size` is 0.

  A `qti-set-outcome-value` in a test's outcome processing sets a `multiple` or `ordered` outcome to the value instead of appending it, so a container no longer nests and a NULL outcome no longer throws. On an item and a test, NULL set into a container outcome leaves it NULL instead of a container holding NULL; this also applies to `setOutcomes` on `qti-item`. The deprecated `qti-test.updateOutcomeVariable` still appends, but no longer throws on a NULL outcome. Host migration: the "`qti-multiple` and `qti-ordered` flatten" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen, qti-player).

## 3.0.0-next.26

### Patch Changes

- [#468](https://github.com/Citolab/qti-components/pull/468) [`63ee5d1`](https://github.com/Citolab/qti-components/commit/63ee5d1568d4164c9d239e1f7f1e8ff05bdeb157) Thanks [@herrKlein](https://github.com/herrKlein)! - `view` is a property on `qti-test`, with a `view` attribute, as on `qti-item`: who looks at the test (`candidate` by default, `scorer`, …). It shows the matching `[view]` content and reaches plugins as `computedContext.view`. It is an input, never stored in `state` and not reflected. The `qc-test-switch-view` request sets it.

  **Breaking:** `sessionContext.view` follows `view` and is never read back. Assigning a `sessionContext` with another `view` no longer switches the view (set `view` instead), and restoring a session context no longer resets it.

  `testContext` and `sessionContext` on `qti-test`, and the `TestContext`, `ItemContext` and `SessionContext` types, are deprecated and go in the next major. Reading them keeps working. Use `state` to persist, `computedContext` in a plugin, and `item(id)` for one item. `computedContext` keeps its name. Host migration: the "`testContext` and `sessionContext` deprecated; `view` on `qti-test`" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen).

## 3.0.0-next.25

### Patch Changes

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

- Updated dependencies [[`4f1a68e`](https://github.com/Citolab/qti-components/commit/4f1a68e5ee7fda9617614f8b6e9ff93e870e17c3)]:
  - @qti-components/utilities@2.0.0-next.1

## 3.0.0-next.24

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/utilities@2.0.0-next.0

## 3.0.0-next.23

### Major Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

## 3.0.0-next.22

### Major Changes

- [#444](https://github.com/Citolab/qti-components/pull/444) [`e147d04`](https://github.com/Citolab/qti-components/commit/e147d040f83965a80e912769c7c1516c0d31e2cf) Thanks [@herrKlein](https://github.com/herrKlein)! - Delivery options are attributes on `qti-test` and `qti-item`: `validation-display-mode`, `disable-at-max-choices`, `allow-reorder`, `inline-choice-prompt`, `inline-choice-autosize`, `pci-sandbox` and `pci-allow`, plus `info-item-category`, `timing-save-interval` and `pause-when-hidden` on `qti-test`. Each has a camelCase property that reflects to it. `configContext` is now a view over them. Reading it builds the object from the attributes. **Breaking:** assigning it sets only the keys it names (`undefined` removes one) and keeps the others, where it used to replace the whole object. `pciIframe` reads and writes `pci-sandbox` and `pci-allow`. Keys that are no attribute, such as the corrections options, pass through as given.

  Deprecated until 11, each warns once:

  - `disableAfterMaxReached` and `disableAfterIfMaxChoicesReached`: use `disableAtMaxChoices`.
  - `reportValidityAfterScoring`.
  - `auto-score-items` on `test-navigation`.
  - `require-answer` on `test-end-attempt`.

  `test-navigation.configContext` is now a deprecated alias of the test's, so options set there reach the interactions, which they did not before. Host migration: `plans/host-migration/` (citotestuit, kennisnet, examenkompas, peilinglezen and qti-player, "Delivery options are attributes", roadmap 5 phase 6).

## 3.0.0-next.21

### Minor Changes

- [#421](https://github.com/Citolab/qti-components/pull/421) [`3888a9e`](https://github.com/Citolab/qti-components/commit/3888a9e684621af173fb6d039ccb67b54eb28a93) Thanks [@herrKlein](https://github.com/herrKlein)! - Expressions in a test read submitted responses only (QTI 3 info model §7.47: "unsubmitted
  responses are not available during expression evaluation"; roadmap 1 T8d3). The test's outcome
  processing, branch rules, pre-conditions, `qti-test-variables` and `qti-default` read each item's
  response variables as the candidate last submitted them, NULL before the first submission: when its
  attempt ends in an individual part, when its simultaneous part is submitted. Outcome and template
  values are read as they are; `testContext` and `state` keep the current answers. A resumed `state`
  counts an item with `numAttempts` above 0 as submitted.

  A plain `Q01.SCORE` on an item selected more than once in a simultaneous part now reads the instance
  submitted last instead of NULL. A time-up that submits items of a simultaneous part now runs the
  test's outcome processing after it (§2.9), as `submit()` does.

  Host entries: "Test outcome processing reads submitted responses only (roadmap 1, T8d3)" in
  `plans/host-migration/citotestuit.md`, `kennisnet.md`, `examenkompas.md` and `peilinglezen.md`.

## 3.0.0-next.20

### Patch Changes

- [#410](https://github.com/Citolab/qti-components/pull/410) [`603f2a1`](https://github.com/Citolab/qti-components/commit/603f2a180e86e4eacb61062afc880bc3520c5b37) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-default` reads an item variable the way `qti-variable` does (QTI 3 info model §7.47):
  `Q01.2.SCORE` is the default of the second instance of a `with-replacement` item, and an item-ref
  or variable identifier with a `.` in it resolves. Before, it split on `.` and gave NULL for both.

## 3.0.0-next.19

### Minor Changes

- [#408](https://github.com/Citolab/qti-components/pull/408) [`7542c1a`](https://github.com/Citolab/qti-components/commit/7542c1abf8ad9a402a4e6cb38e8b353f893ad5a8) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` starts by itself. `navigate` defaults to `item`: once the test has loaded and its
  `state` has settled, it opens `start-at` (a new attribute, a deep link), else the saved position,
  else the first item the candidate can reach, with one navigation. `state` may be a promise: the
  test waits for it before it selects and shuffles, so item 1 never shows before the saved item; a
  promise resolving to `null` is a first start, one that rejects starts fresh and sends
  `qc-test-state-refused`. The state keeps the seed the test was shuffled with (`session.seed`, the
  host's or one from the test's URL), and on resume it wins over `qtiContext`; items shuffle their
  choices with it too, so a session started without a seed sees another choice order once after the
  upgrade. In a linear part `start-at` is used only where the candidate may be anyway.
  `navigate = null`, "do not start", is deprecated and warns once.

  Breaking for hosts that navigate on load themselves with `navigate` unset: assign `state` instead.
  Host migration:
  [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md),
  [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md),
  [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md),
  [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md),
  [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

## 3.0.0-next.18

### Minor Changes

- [#406](https://github.com/Citolab/qti-components/pull/406) [`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` measures the time spent under `qti-time-limits` (roadmap 1, T5b). A test with time limits saves a stopwatch for the test, each part and section entered, and each item (counting only while its session is interacting) in `state.session.timing`, folded in up to the moment `state` is read; it is saved when the page is hidden and every 10 seconds, which the new `timingSaveInterval` option changes (`0`: only when hidden), and the time the test was closed never counts after a restore. Time keeps running in a hidden tab unless the new `pauseWhenHidden` option is set (both in `ConfigContext`, `qti-test` only). A test without time limits saves no timing. `computedContext.time`, and `time` on each part, section and item, gives the time spent and left in seconds, whether it expired, and whether `min-time` is met (`ComputedTimeLimit` in `@qti-components/base`). The new `clock` property (`{ now(): number }`, the browser's monotonic clock by default) is where the time is read from; `syncedClock(serverNow)` from `@qti-components/delivery` keeps to a server's time. The delivery timing functions now take any record with the timing fields (`TimingState`, `StoredTiming`), so a runtime's own state works with them. Running out of time does not end anything yet (T5b2). Host migration: [kennisnet](../plans/host-migration/kennisnet.md), [citotestuit](../plans/host-migration/citotestuit.md), [peilinglezen](../plans/host-migration/peilinglezen.md), [examenkompas](../plans/host-migration/examenkompas.md), [qti-player](../plans/host-migration/qti-player.md), all "nothing required".

## 3.0.0-next.17

### Patch Changes

- [#404](https://github.com/Citolab/qti-components/pull/404) [`1ef4806`](https://github.com/Citolab/qti-components/commit/1ef48067b939c5c2eeca44e0e37d81ba9af79921) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-variable` looks up a variable of one instance of an item selected more than once
  (`with-replacement`) as `ITEMREF.n.VAR`, e.g. `Q01.2.SCORE` for the clone `Q01#2` (QTI 3 info model
  §7.47). A plain `Q01.SCORE` on such an item is NULL, with a console warning, instead of the first
  instance's value. An item-ref or variable identifier with a `.` in it now resolves too: the item-ref
  is the longest prefix that names one, and the rest is the variable (roadmap 1 T8c).

## 3.0.0-next.16

### Major Changes

- [#385](https://github.com/Citolab/qti-components/pull/385) [`25d613b`](https://github.com/Citolab/qti-components/commit/25d613b655545abcf6e884711411b6ffcfbb925c) Thanks [@herrKlein](https://github.com/herrKlein)! - `computedContext` is the tree of the test (roadmap 1, T2d). `testParts[].sections` nest as the test nests them, and each section's `content` holds its item-refs and subsections in document order (`kind: 'section' | 'item'`); a section has `visible`, and no `items` of its own any more. Each item gains `kind: 'item'` and `instance`, which is what the candidate's state, `navItemRefId`, `navigateTo` and `itemElement` name it by: the item-ref identifier, or `item-3#2` for a `with-replacement` clone, whose `identifier` is now the item-ref it copies (`item-3`). `itemOrder` and `allowSkipping` on parts and sections are removed (an item's `sessionControl.allowSkipping` is the one that applies), and the types (`ComputedContext`, `ComputedTestPart`, `ComputedSection`, `ComputedItem`) are read-only. A context a host builds by hand (in its tests) nests its sections the same way and gives each item `kind: 'item'`, `instance`, `index`, `active` and `categories`, now required: without `kind` the helpers below find no items. For flat reading, `@qti-components/test` and its `plugin-api` export `itemsInOrder(testPart)`, `sectionsInOrder(testPart)`, `activeTestPart`, `activeSection` and `activeItem`; a reader of `part.sections.flatMap(section => section.items)` calls `itemsInOrder(part)`. The plugins and controls read the tree through them. `<test-stamp>` keeps its template names, and `activeTestpart.items` now follows document order. `<test-scoring-feedback>` shows its `data-informational` text for an item in `config.infoItemCategory`, no longer for a `category` field only host data set, and nothing for such an item when `data-informational` is not set (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 3.0.0-next.15

### Minor Changes

- [#386](https://github.com/Citolab/qti-components/pull/386) [`bf60867`](https://github.com/Citolab/qti-components/commit/bf60867e121551d107d161b03f88ea4a3437ef4f) Thanks [@herrKlein](https://github.com/herrKlein)! - `allow-comment` is carried (roadmap 1, T3c): a host or plugin sends `qc-test-update-comment` `{ itemId, comment }` from inside `<test-navigation>` (`null` clears it); the comment is kept in the item's state, in `QtiTestState` (`test.items[].comment`, also read by `stateFromContexts`) and on the `computedContext` item (`comment`). It is refused, with a warning, unless the item's `allow-comment` allows it and its session is interacting: the new `rules.mayComment` (`itemRules` in `@qti-components/delivery`, with vectors). New spec stories show `validate-responses`, `allow-skipping="false"` and `allow-comment` in a test.

  Host migration: "The candidate's comment under `allow-comment`" (recommended) in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 3.0.0-next.14

### Minor Changes

- [#384](https://github.com/Citolab/qti-components/pull/384) [`05bb7d1`](https://github.com/Citolab/qti-components/commit/05bb7d1946a166210a9000d03e74da05fa19335c) Thanks [@herrKlein](https://github.com/herrKlein)! - Item session control follows QTI 3 only (roadmap 1, T3b2b). `<test-end-attempt>`, `<test-next>`, `<test-prev>`, `qti-feedback-*`, the attempts lock and the corrections overlay read each item's `rules` instead of working the rules out themselves; the score decides nothing:

  - `computedContext` items' `done` means the item session is over (attempts used, a completed adaptive item); a right answer with attempts left keeps End Attempt enabled.
  - Next in a linear part with individual submission ends the attempt the candidate did not end and leaves the item; it waits only while `allow-skipping="false"` has no answer or `validate-responses` an invalid one, and `navigateTo` is refused the same way (`qc-test-navigation-failed`, `details: { reason, itemId }`).
  - `allow-skipping="false"` refuses only a skipped item; an invalid answer is `validate-responses`'.
  - A completed adaptive item is locked; with `show-solution` the correct response shows once the attempts are used.
  - Feedback after the last attempt follows `show-feedback` from the item's session, without showing for a moment while the context catches up.

  `@qti-components/delivery` (0.x, breaking): `ItemSession` gains a required `adaptive`, so `followItemSession` re-seeds a session whose item turns out adaptive; the `follow` and `endAttempt` vectors carry it. Host migration: "Item session control follows QTI: no "optimal" stop, linear Next ends the attempt" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 3.0.0-next.13

### Major Changes

- [#382](https://github.com/Citolab/qti-components/pull/382) [`5928092`](https://github.com/Citolab/qti-components/commit/5928092db7355c9f27e5eb3ea91c0c950f78ed4b) Thanks [@herrKlein](https://github.com/herrKlein)! - Host fields no longer override computed fields (roadmap 1, T2b). The fields a host passes per item through `initContext` on `test-navigation` now arrive under `data` on each `computedContext` item (`{}` when there are none), never at the item's top level, so a host field can no longer replace `sessionControl`, `adaptive`, `variables`, `externalScored` or any other field the test, the item or the candidate's state gives. A `<test-stamp>` template reads `activeItem.data.<field>`. A restored `testContext` item likewise contributes only the fields an item context holds. `externalScored` comes only from `external-scored` on the item's `SCORE` outcome declaration, and `<test-scoring-feedback>` and `<test-scoring-buttons>` both read that one typed field; a host that scores items by hand sets the attribute in `postLoadTransformCallback`. `ComputedItem` gains `data` and `externalScored` and loses `type`, which nothing set (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 3.0.0-next.12

### Minor Changes

- [#383](https://github.com/Citolab/qti-components/pull/383) [`86a7fcf`](https://github.com/Citolab/qti-components/commit/86a7fcfab4cb3b02a3eee1aaa976762e05dfa71e) Thanks [@herrKlein](https://github.com/herrKlein)! - Every item in `computedContext` carries `lifecycle`, its session's state in QTI's item session lifecycle, and `rules`, what the session may do now (`attemptsLeft`, `mayEndAttempt`, `maySubmit`, `maySkip`, `mayShowFeedback`, `mayBeginReview`, `mayBeginSolution`, …), following `qti-item-session-control` only. `test-navigation` moves each session through the lifecycle table as items come on screen, attempts end and the candidate moves on; host data never overrides either field. Nothing reads them yet: `done` and the attempts lock keep their rules (roadmap 1, T3b2a). `@qti-components/delivery` adds `followItemSession`, `endItemAttempt` and `seedItemLifecycle`, with vectors.

  Host migration: "Each item's `lifecycle` and `rules` in `computedContext`" (recommended) in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 3.0.0-next.11

### Patch Changes

- [#375](https://github.com/Citolab/qti-components/pull/375) [`575b22a`](https://github.com/Citolab/qti-components/commit/575b22a105d12ed72e0c6058dce68cc593f4897f) Thanks [@herrKlein](https://github.com/herrKlein)! - `computedContext` is derived anew on every update by one function, from the test, the item facts, the candidate's state and `initContext`, never from the previous context (roadmap 1, T2c). A field taken out of `initContext` is gone at the next update, and an item's `maxScore` follows its current `MAXSCORE` instead of lagging one update behind (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 3.0.0-next.10

### Minor Changes

- [#373](https://github.com/Citolab/qti-components/pull/373) [`ffd4e9a`](https://github.com/Citolab/qti-components/commit/ffd4e9a581f59bc790b442b4ab28876c8176a378) Thanks [@herrKlein](https://github.com/herrKlein)! - A test loaded by URL includes every `qti-assessment-section-ref`: the referenced section replaces the reference before ordering and the transform callback, under the reference's `identifier`, with its URLs still pointing at its own files (QTI 3 info model §7.5). A test given as a string keeps the reference, with a warning.

  Next and Previous follow the test's document order in nested sections; in a linear part where a section's item-refs and subsections interleave, Next could get stuck. Each `computedContext.testParts[]` carries `itemOrder`, and `itemsInOrder(testPart)` from `@qti-components/test` reads a part's items in that order (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 3.0.0-next.9

### Major Changes

- [#368](https://github.com/Citolab/qti-components/pull/368) [`584ea3d`](https://github.com/Citolab/qti-components/commit/584ea3dc567afb8b5a9a8b94e84dbf583f257f7d) Thanks [@herrKlein](https://github.com/herrKlein)! - `navigation-mode` and `submission-mode` come from the test part only, as the QTI 3 XSD defines them: a section that declares either is now ignored, so the part's mode decides Prev and Next, jumps between items and the attempts lock.

  Breaking: `navigationMode` and `submissionMode` are gone from `computedContext.testParts[].sections[]` and from `QtiAssessmentSection`; read them from `computedContext.testParts[]` (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 3.0.0-next.8

### Major Changes

- [#364](https://github.com/Citolab/qti-components/pull/364) [`2efa756`](https://github.com/Citolab/qti-components/commit/2efa7567eed99e5a6f2203b9003d9387d1f206c8) Thanks [@herrKlein](https://github.com/herrKlein)! - Each item in `computedContext` carries its resolved `qti-item-session-control` as `sessionControl`: all seven attributes (`maxAttempts`, `showFeedback`, `allowReview`, `showSolution`, `allowComment`, `allowSkipping`, `validateResponses`), each from the closest level that declares it, else its QTI default. The type is `SessionControl` from `@qti-components/base`.

  Breaking: the flat `maxAttempts`, `showFeedback`, `showSolution` and `allowSkipping` on the computed item are gone; read `item.sessionControl.<name>` (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)). `allow-review`, `allow-comment` and `validate-responses` are carried, with no effect in the player yet (roadmap 1, T3).

## 3.0.0-next.7

### Minor Changes

- [#356](https://github.com/Citolab/qti-components/pull/356) [`7f5175a`](https://github.com/Citolab/qti-components/commit/7f5175a47b0024b1f1119915ea75fd29c819c264) Thanks [@herrKlein](https://github.com/herrKlein)! - `ConfigContext.pciIframe` sets the `sandbox` and `allow` attributes of the iframe every portable custom interaction runs in, so a delivery environment decides it once: on `qti-test` for every item of the test (`test.configContext = { pciIframe: { sandbox: 'allow-scripts' } }`), or on `qti-item` for one item. `sandbox: 'allow-scripts'` gives PCIs an opaque origin, away from the host page's DOM, storage and login (for PCIs from a source the host does not trust); `allow` delegates permissions such as `autoplay` or, without a sandbox, `microphone`. An opaque origin never gets the microphone or camera, so a host that sandboxes cannot run a recording PCI. Without the setting nothing changes: the frame is same-origin with the page and has no `allow`.

## 3.0.0-next.6

### Major Changes

- [#347](https://github.com/Citolab/qti-components/pull/347) [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa) Thanks [@herrKlein](https://github.com/herrKlein)! - A validity message is timed like a native form. Too many shows at once on the change that caused it;
  too few (below `min-choices`, `min-associations`, `min-strings`, or `required`) shows only after a
  submit, the item's end attempt or a form's submit, and from then on every change reports in full. A
  reset forgets the submit. The validity itself is set on every change as before, so a form with a
  below-minimum interaction still does not submit.

  Validity is now also set before the first change and whenever a response is restored or written by a
  host, so an untouched interaction below its minimum makes a form's submit fail (breaking: such a form
  used to submit). Fixed along the way: a choice interaction parsed together with its choices (innerHTML,
  a restored item) lost its `response` attribute; a drag-drop reset left targets that held a chip
  refusing drops.

  Before, dragging a chip into a target and back showed "Please select at least 1 association." at
  once. `reportValidity()` takes an optional `{ trigger: 'change' | 'submit' }` (default `submit`);
  `ValidityKind` and `ValidityTrigger` are exported from `@qti-components/base`.

  Host notes: `plans/host-migration/citotestuit.md`, `examenkompas.md`, `peilinglezen.md`.

### Minor Changes

- [#347](https://github.com/Citolab/qti-components/pull/347) [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa) Thanks [@herrKlein](https://github.com/herrKlein)! - One vocabulary for parts and states (qti-theme `CONTRACT.md` §3). Every part is a role and a noun;
  every state is an adjective and a `:state()`; a state on a part is a second token with the state's
  name; verdicts and the answer key have one word each. The old names are still set next to the new
  ones for this major, so nothing breaks until the next one; the theme reads only the new names.

  Renames (old → new):

  - Chips and targets: `:state(drag)` → `:state(chip)`, `::part(drag)` → `::part(chip)`,
    `::part(drag-text)` → `::part(chip text)`, `::part(drags)` → `::part(bank)`,
    `:state(droppable)` → `:state(drop)`, `:state(dragging)` → `:state(lifted)`,
    `:state(placeholder)` → `:state(used)`, `:state(return-anchor)` → `:state(return-target)`.
  - A drag in progress: host `dragzone-active` + `dragzone-enabled` and target `active` + `enabled`
    → `drag-active`; target `hover` → `drag-over`; a full target gets `full` (the `disabled` attribute
    on a target stays for this major). A placed chip exports its handle and text as `chip-control` and
    `chip-label` (`drag-control`, `drag-label` still exported).
  - Keyboard drags now set the same states as pointer drags (`lifted`, `drag-active`, `drag-over`).
  - The bank is `drag-active` (`::part(bank drag-active)`) only while a chip lifted out of a target is
    in flight, when it can take the chip back; a chip lifted out of the bank leaves it unlit.
  - Verdicts: `candidate-partially-correct` → `candidate-partial`; the badge is
    `::part(correction candidate-correct|candidate-incorrect|candidate-partial)` (was
    `correction-correct` …); select-point `::part(point correct)` → `::part(point candidate-correct)`;
    match cells likewise. `:state(incorrect-response)` is gone (never styled).
  - Answer key: `:state(correct-response)` → `:state(answer-key)` (a choice in the key, the full-mode
    clone); `:state(show-correct-response)` → `:state(answer-key-shown)` (the host in internal mode);
    `::part(answer)` → `::part(answer-key)`; `::part(correct-line)` → `::part(line answer-key)`;
    `::part(knob-correct)` → `::part(knob answer-key)`. The theme no longer reads the
    `correct-response` attribute or the `.full-correct-response` class.
  - Other parts: choice `slot` → `choices`; inline-choice `option-selected|option-prompt|option-clear`
    → `option selected|prompt|clear`, `dropdown-icon(-open)` → `icon (open)`; match `c-header`,
    `r-header`, `cols-wrap`, `rows-wrap`, `checkbox-grid`, `input-cell` → `column-header`,
    `row-header`, `columns`, `rows`, `cells`, `cell`; associate `drop-row` → `row`; item-body
    `qti-rubric-blocks` → `rubrics`; graphic order `aria-ordervalue` / `aria-ordercorrectvalue` →
    `data-order` / `data-order-correct`; the sortable preview `data-drop-placeholder` →
    `data-drop-preview`.
  - `@qti-components/base` exports `setState` / `hasState` / `STATE_ALIASES`.

  Host notes: `plans/host-migration/kennisnet.md`, `citotestuit.md`, `examenkompas.md`, `peilinglezen.md`.

## 3.0.0-next.5

### Minor Changes

- [#346](https://github.com/Citolab/qti-components/pull/346) [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3) Thanks [@herrKlein](https://github.com/herrKlein)! - Feedback asks the host before it shows or hides: `cito-feedback-show` and `cito-feedback-hide`, both cancelable, so a host can show feedback its own way (a toast, a dialog, an animation).

  Both are sent by `qti-feedback-block`, `qti-feedback-inline` and `qti-modal-feedback`, just before `showStatus` changes, bubble and are composed. `detail` is `{ kind: 'block' | 'inline' | 'modal', identifier, outcomeIdentifier, element, itemIdentifier? }`. Calling `preventDefault()` on `cito-feedback-show` keeps the element hidden (a modal does not open), with its content still in the DOM for the host to read or clone; the host is not asked again until the condition has gone. Cancelling `cito-feedback-hide` keeps it showing. A feedback the host took over sends no hide event. A repeat attempt that ends in the same outcome sends nothing: the item publishes the final values once, so the feedback never passes through the reset to its default. Without a listener that cancels, nothing changes.

### Patch Changes

- [#345](https://github.com/Citolab/qti-components/pull/345) [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8) Thanks [@herrKlein](https://github.com/herrKlein)! - Drag-and-drop interactions (match, gap match, graphic gap match, associate, order) no longer disable their drop targets once `max-associations` is reached, unless the host sets `configContext.disableAfterMaxReached: true`. The candidate can go over the maximum and the max-selections message reports it, as QTI describes ("upon violation of the max-associations constraint", vocabulary §1.2.8.3) and as choice interactions already did. Per-choice `match-max` still refuses a full target. Conformance: Q13-L2-D2, D108, D110. Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/citotestuit.md`, `plans/host-migration/examenkompas.md`.

## 3.0.0-next.4

### Major Changes

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - `completionStatus` follows QTI 3 (info model §2.2.2, §2.5) and the 1EdTech conformance suite's Results Reporting reference results.

  - **completionStatus is no longer derived from validity.** Before, a non-adaptive item set `completed` or `incomplete` on every answer, from whether its interactions were valid. Now it is `not_attempted` until the item is presented, `unknown` from then on, and `completed` once an attempt of a non-adaptive item ends (after `processResponse()`), unless response processing set a value itself. An adaptive item is completed only by its response processing, as before. Whether the answers are valid is `valid` in the item context and in the computed context; to know whether an item is answered, read `valid && !isDefaultResponse` per item instead of `completionStatus === 'completed'`.
  - An item that is presented is never `not_attempted`: after a reset or a restore that says so, it is `unknown`. The test context still holds `not_attempted` for items that were never presented.
  - Response processing no longer resets `completionStatus` before a run of a non-adaptive item: it is built in and has no default.
  - `test-scoring-feedback` shows its "no response" text from the item's validity and default response, not from completionStatus.

  Host migration: [Kennisnet](../plans/host-migration/kennisnet.md#next-major), [CitoTestUit](../plans/host-migration/citotestuit.md#next-major), [PeilingLezen](../plans/host-migration/peilinglezen.md#next-major), [Examenkompas](../plans/host-migration/examenkompas.md#next-major).

## 3.0.0-next.3

### Major Changes

- [#339](https://github.com/Citolab/qti-components/pull/339) [`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6) Thanks [@herrKlein](https://github.com/herrKlein)! - `inlineChoiceAutosize` is on by default. An inline choice is as wide as its widest option from the start, so choosing an option no longer widens the field and reflows the sentence around it. A `qti-input-width-*` class still wins; set `configContext.inlineChoiceAutosize: false` for the old behaviour, where the field sizes to the option shown. Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/citotestuit.md`.

## 2.5.0-next.2

### Minor Changes

- [#309](https://github.com/Citolab/qti-components/pull/309) [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Record-cardinality responses for portable custom interactions. A `qti-response-declaration` with `cardinality="record"` now reads its correct response (`qti-value field-identifier="…" base-type="…"`) into a field map and keeps the declared field base types. A PCI that reports a record in QTI Appendix C JSON (`{ record: [{ name, base: { float | point | … } }] }`) has it stored as that field map (`{ time: '4.12', point: '455 250' }`) instead of `"[object Object]"`, gets it back in `boundTo` typed by the declaration, and receives the record correct response in `responseDeclaration`. `qti-field-value` accepts a variable declared with `cardinality="record"` and reports the field's base type, so `qti-gte`/`qti-lte` compare a float field and `qti-inside` tests a point field. `qti-correct` returns a record's correct response. `BaseType` gains `point`, and `@qti-components/base` exports `RecordValue`, `isRecordValue`, `readRecordFieldValues` and `inferRecordFieldBaseType`.

  Comparisons (`qti-gt`, `qti-gte`, `qti-lt`, `qti-lte`) with a NULL operand are NULL (false), as in QTI: a missing response or a missing record field used to count as 0, so `lte(RESPONSE, 5)` passed without a response.

  The PCI iframe takes the language of the interaction (the nearest `lang` or `xml:lang`, else the page's `lang`) instead of always `lang="en"`, so a PCI that follows `lang` shows its own texts in the item's language.

## 2.5.0-next.1

### Minor Changes

- [#261](https://github.com/Citolab/qti-components/pull/261) [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd) Thanks [@herrKlein](https://github.com/herrKlein)! - Test plugins can keep state that survives a reload. `QtiTestState.session.plugins` holds one JSON entry per plugin name; a plugin writes it with the request `cito-test-update-plugin-state` (`{ plugin, value }`, `null` removes the entry) and reads it from `computedContext.plugins` (or `pluginState(computedContext, name)`, typed by augmenting `QtiTestPluginState`). A host that already stores `state` stores it, because a change fires `cito-test-state-changed`. Entries of plugins that are not loaded are kept on a round trip. No `version` bump: the field is optional.

- [#261](https://github.com/Citolab/qti-components/pull/261) [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd) Thanks [@herrKlein](https://github.com/herrKlein)! - The optional pieces of `qti-test` become plugins (`print`, `scoring`, `stamp`, `tts`, `view`): sets of files that use only the test's public API, with nothing in the core referring to them. Text-to-speech has its own folder; the others stay in `components/`. `@qti-components/test` still registers them, and the package root still exports them. The new entry `@qti-components/test/plugins/elements` lists every plugin's `{ tag, ctor }` entries for a scoped registry. A boundary spec (`plugin-boundary.spec.ts`) fails on a reference to a plugin from outside its folder and on an import of test internals; guide: Storybook "Guides / Test plugins".

  - **`computedContext.itemElement(identifier)`** (`@qti-components/base` type, set by `test-navigation`): the rendered `qti-assessment-item` for an item-ref identifier, looked up when called. Text-to-speech now reads only `computedContext`; it no longer uses the session context, reaches into `test-container`'s shadow root, or uses the test's internal context. A player that follows navigation must sit inside `<test-navigation>` (CitoTestUit and qti-player already place it there).

  Breaking:

  - A text-to-speech player that follows navigation must sit inside `<test-navigation>`, where `computedContext` is provided. Before, it found the item from anywhere on the page; outside `<test-navigation>` it now reads nothing. CitoTestUit and qti-player already place it inside.
  - Deep imports of the plugin files change: `components/test-item-to-speech/test-item-to-speech.js` is now `tts/test-item-to-speech.js`, and `components/index.js` no longer exports the plugins. Import from the package root or `@qti-components/test/plugins/elements`.

## 2.4.1-next.0

### Patch Changes

- [#289](https://github.com/Citolab/qti-components/pull/289) [`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7) Thanks [@herrKlein](https://github.com/herrKlein)! - Sequencing in linear test parts: new `qti-pre-condition` and `qti-branch-rule` elements (`target` is an item ref, section or test part, or `EXIT_SECTION` / `EXIT_TESTPART` / `EXIT_TEST`). A "next" step in a linear part now skips items, sections and test parts whose pre-condition is false and follows the first branch rule that is true; nonlinear parts, deep links and item links are untouched. An expression that throws fails open for a pre-condition and does not branch for a rule; one that gives NULL (e.g. an unknown variable) is false. The first item of a linear part is checked against its pre-conditions too.

  - New public notifications: `cito-test-items-skipped` (`detail.ids`: the item refs passed over) and `cito-test-end-reached` (`EXIT_TEST`, or no eligible item left).
  - `qti-variable` can read an item session with `ITEMREF.VAR` (e.g. `Q01.SCORE`); an item that was never presented gives NULL.
  - `qti-match` and the other comparisons now work on `boolean` values (they were always false), so the `qti-end-attempt-interaction` pattern can be matched.

## 2.4.0

### Minor Changes

- [#228](https://github.com/Citolab/qti-components/pull/228) [`b0f1c6d`](https://github.com/Citolab/qti-components/commit/b0f1c6d4cc885d361247ac41973874659f6494e0) Thanks [@herrKlein](https://github.com/herrKlein)! - Interactions, feedback and `readonly` now follow the item context instead of being pushed to by the item. The public members are unchanged, and the timing was kept on purpose: `item.variables = …` shows the values in rendered interactions straight away, and `setOutcomeVariable` / `processResponse` leave `showStatus` correct when they return. This is covered by this repo's own stories and specs. It has not been run against a host application, so hosts should check the flows below before upgrading.

  What changes:

  - An interaction adopts the item's value for its response when that value changes to something other than what the interaction last published. A score or timer updating, or the candidate's own answer coming back, does not rewrite it. An interaction that registers after the variables were set now picks them up, and an unanswered item no longer overwrites a `response` attribute on the interaction.
  - `QtiFeedback` decides its own `showStatus` from the item context. `checkShowFeedback()` stays public. The `qti-register-feedback` event is no longer sent. Nothing in this repo or in the host code we looked at listened to it, but a listener would now hear nothing.
  - Feedback is only decided when its outcome changed or an attempt was made. The one visible difference: restoring variables equal to the declared defaults, on an item with no attempt yet, no longer switches on a `show-hide="hide"` modal feedback (it used to open on a restore of nothing). Block and inline feedback decide when they connect and are unchanged. A custom feedback that extends `QtiFeedback` directly behaves like the modal.
  - `readonly` on `qti-assessment-item` is published in the item context (`ItemContext.readonly`) and the interactions follow it. A `readonly` attribute present from the start now applies; before, only a change after the first render did.

  To check in a host:

  - Review or replay screens that assign `item.variables` or `item.responses` and read the interactions right after.
  - Code that sets an outcome and reads or patches the feedback straight after, including observers on the feedback's DOM.
  - Custom interactions whose `response` setter is not safe to call again with the same value. The base class calls it when the item's value changes and the interaction did not publish that value itself.
  - Custom feedback that reached into `QtiFeedback`'s private `_context`. It is now a read-only getter.

- [#229](https://github.com/Citolab/qti-components/pull/229) [`c5d80aa`](https://github.com/Citolab/qti-components/commit/c5d80aa2a5e2e1e09853931cc758a3677ed42593) Thanks [@herrKlein](https://github.com/herrKlein)! - `disabled` on `qti-assessment-item` is now published in the item context (`ItemContext.disabled`) and the interactions follow it, the same way they already follow `readonly`. The item no longer sets it on each registered interaction. Setting `item.disabled` still locks and unlocks the interactions.

  What changes:

  - A `disabled` attribute present on the item from the start now applies. Before, only a change after the first render did.
  - An interaction that was authored `disabled` stays so inside an item that does not mention `disabled`. The item only touches it when `item.disabled` is set.
  - An interaction that registers after the item was disabled now comes up disabled.

  Covered by this repo's stories; not run against a host application. Hosts that lock submitted items by setting `item.disabled` (Kennisnet) should check that flow.

- [#231](https://github.com/Citolab/qti-components/pull/231) [`7786381`](https://github.com/Citolab/qti-components/commit/7786381f03a20ab5a28d86dedbbeae34e50aaac9) Thanks [@herrKlein](https://github.com/herrKlein)! - Items publish whether their interactions are valid, as `ItemContext.valid`, and the test reads it from there instead of asking every loaded item to validate on each update. The item checks when an answer changes, when it connects, and after answers are handed in through `variables`. `qti-assessment-item` also exposes a read-only `itemContext` (the whole context, declarations included), which the test used to reach for as a private field.

  This fixes a bug: after a restore (`qtiTest.state`) or after coming back to an answered item, `ComputedItem.valid` stayed `false` until some later update, because it was read before the answer was adopted. In a section with `allow-skipping="false"` that kept `test-end-attempt` disabled on an item that was already answered.

  What to check in a host:

  - Components that read `ComputedItem.valid` from `computedContext`: it now settles after a restore and after navigating back.
  - `test-end-attempt` in sections that do not allow skipping.
  - Inline validation messages. Read from the code, not observed: `validate()` on an interaction can update its inline message, and the test used to call it on every update of the test. It is now called when the item's answers change.

  Covered by this repo's stories; not run against a host application. Host migration: [PeilingLezen](plans/host-migration/peilinglezen.md), the only surveyed host that consumes `computedContext`.

- [#232](https://github.com/Citolab/qti-components/pull/232) [`c572724`](https://github.com/Citolab/qti-components/commit/c572724b9f2a57cabac632354b49f6caf8911533) Thanks [@herrKlein](https://github.com/herrKlein)! - Components inside a `qti-test` now find it through context instead of `closest('qti-test')`. `closest()` stops at the first shadow root, so a `test-container` or item-ref that a host renders inside its own component skipped `postLoadTestTransformCallback` and `<template item-ref>` without a word; context crosses shadow roots. The context is internal to `@qti-components/test` and not exported.

  A `ContextRoot` is attached to `document.documentElement`, once per page, when `@qti-components/base` loads. It holds a context request nobody answered and asks again when a provider connects, so a component that upgrades before the element providing its context still gets the value. It holds subscribing requests only, which every `@consume` in the library is, and holds them weakly. Code that registers elements in order is not affected.

  What to check in a host:

  - Anything that renders `test-navigation`, `test-container` or items inside a custom element's shadow root under a `qti-test`: `postLoadTestTransformCallback` and `<template item-ref>` now apply there.
  - Pages that run other Lit contexts of their own: the root is page-wide and sees their unanswered requests too. It only replays them when a provider shows up, so nothing changes unless one was being missed.

  Covered by this repo's stories and specs; not run against a host application. Host migration: [CitoTestUit](plans/host-migration/citotestuit.md).

### Patch Changes

- [#225](https://github.com/Citolab/qti-components/pull/225) [`6e87e20`](https://github.com/Citolab/qti-components/commit/6e87e20ddb86495c08d3469fdb6e6de61675c108) Thanks [@herrKlein](https://github.com/herrKlein)! - Add `qtiTest.state` and the `qti-state-changed` event: one value to persist and restore a candidate's test session (item variables, per-interaction state, test outcomes, position) without declaration metadata or the answer key. The state can be assigned before the test loads and is applied before the first item does. Also restores per-interaction state (e.g. a PCI's `getState()`) into an item when it loads, and makes `navigate="section"` start at the restored section.

  `updateItemVariables()` now updates the test context immutably, so components reading it update and `qti-state-changed` fires; values for items that have not loaded yet are kept instead of dropped. Its values no longer need a `type` (only for a variable the item does not declare), and an optional third argument sets per-interaction state.

  Deprecated, to be removed in the next major: the `qti-test-context-updated` event (listen to `qti-state-changed` instead), and `SessionContext.navItemLoading` / `navTestLoading`, which were never set.

  ## Migration for hosts

  No breaking change: `testContext`, `qti-test-context-updated` and `navigateTo` still work, so nothing has to change on upgrade. Recommended, because it removes workarounds:

  - **Persist** from `qti-state-changed` (or read `qtiTest.state`) instead of `qti-test-context-updated`. The payload is built after the update, so it is never stale, and it no longer carries declaration metadata or the answer key.
  - **Restore** by assigning `qtiTest.state = saved`, before or after load, instead of assigning `testContext` and calling `navigateTo`. The restored position is applied for you, and assigning no longer needs a guard against a late restore overwriting newer answers.
  - **Keep your own fields** (current item, pages, manual scores) next to the stored `state`.
  - **Pass the shuffle seed again on every load.** It is deliberately not part of `state`: set it through `test-navigation.qtiContext` (`asSeed`) as before, or the restored order changes.
  - **`href` is not in `state`.** Read it from the `qti-assessment-item-ref` instead of from the context.
  - **Bookmarks are not in `state` yet.** A host that stores them as `marked` on context items must keep using `testContext` for those until `state.session` carries them.

  Per host (read from source, not run):

  - **Kennisnet** (7.28.1, own republish): replace the `qti-test-context-updated` save and the `testContext` restore in `store/events.ts`, and drop the by-hand store rebuild in `mutators.ts`, which existed because assigning emitted nothing. `updateItemVariables` now fires `qti-state-changed`, so the "doesn't fire reliably" workaround in `check-item.ts` can go. Take `href` from the item-ref (`check-item.ts`).
  - **CitoTestUit** (9.3.0): replace the save in `AssessmentPlayerView.tsx` with `qti-state-changed`, and the guarded one-time `testContext` restore plus `navigateTo` with `state`. The live `qtiTest.testContext` read for stale payloads is no longer needed. Keep the `qtiContext` seed. Bookmarks (`marked`) stay on `testContext` for now.
  - **PeilingLezen** (7.1–7.14, imports surveyed only): its components consume `testContext` / `computedContext`, which are unchanged. Nothing to do; `state` is available once it upgrades.

  `SessionContext.navItemLoading` / `navTestLoading` were never set. Stop reading them before the next major.

- [#227](https://github.com/Citolab/qti-components/pull/227) [`0fe97cf`](https://github.com/Citolab/qti-components/commit/0fe97cf00fa96710ce38754c05282b1eb03ef53d) Thanks [@herrKlein](https://github.com/herrKlein)! - Label the session context `sessionContext` instead of `testContext`, so it is told apart from the test context in devtools. The context itself is unchanged.

  ## Migration for hosts

  Only affects code that finds the context by its label, such as devtools filters. Components consuming the context, including PeilingLezen's custom interactions, are unaffected.

## 2.3.0

### Minor Changes

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Complete `qti-contains`, and with it fix how every operator compares a directed pair.

  `qti-contains` carried its own `TODO: implement this for other types than directedPair`. Two things
  were wrong, and both changed scores:

  - **It tested intersection, not containment.** For `multiple` cardinality the check was
    `intersection.length > 0`, so one shared value was enough: `[A,B]` "contained" `[A,C]`. The spec
    wants every value of the second container present in the first, multiplicity included. Ordered
    containers were not handled at all; they now need the second to appear as a contiguous
    sub-sequence, so `[A,B,C]` contains `[B,C]` but not `[C,A]` or `[A,C]`.
  - **Only `directedPair` worked.** Every other base type hit an `unsupported baseType` error and
    returned false. All base types work now, compared the way `ScoringHelper` compares them.

  A first sub-expression of single cardinality is not what the spec describes — it wants two
  containers — but items in the wild write that and mean `qti-member`. That shape keeps working, with
  a warning, rather than silently scoring 0.

  **`directedPair` comparison ignored direction.** `ScoringHelper.compareSingleValues` sorted both
  operands the moment it split them, which made the `baseType === 'pair'` sort below it dead code and
  every directed pair order-insensitive: a candidate who matched the right two identifiers the wrong
  way round scored as correct. Only `pair` is unordered; a `directedPair` is now compared as written.

  This reaches every operator that compares values — `qti-match`, `qti-equal`, `qti-member`,
  `qti-contains` — so gap-match, associate and order interactions all score directed pairs correctly
  now. Nothing in the test or story suites depended on the old leniency, but authored items that did
  will score differently. `compareSingleValues` gained a spec of its own, since a mistake in it is a
  mistake in all of those operators at once.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Support `<qti-custom-operator definition="…">`, the way items authored against the Citolab QTI
  scoring engine name a custom operator. Until now only `class="js.org"` was understood — inline
  JavaScript out of a CDATA section — so an item carrying a `definition` fell through to that path
  with no code to run and contributed nothing to its score.

  `definition` is matched whole, prefix included, against operators the host registers with
  `registerCustomOperator` from `@qti-components/base`. The three the scoring engine ships are built
  in — `Trim`, `ToAscii` (decomposes and drops combining marks) and `ParseCommaDecimal` (the first
  comma becomes a dot) — each under the `depcp:`, `questify:` and `qade:` prefixes. Registering a key
  a built-in already uses overrides it, which is how a delivery engine replaces one it disagrees with.
  An operator is handed the calculated values of the element's child expressions in document order and
  returns the value of the expression. A `definition` nothing provides is NULL rather than an error, so
  the surrounding expression can test it with `qti-is-null`.

  The two mechanisms do not interact and `class="js.org"` is unchanged; `definition` is checked first.

  One fix came with it. `QtiExpression.getVariables()` had no case for `qti-custom-operator`, and
  since that element is not a `QtiExpression` — it has `calculate` but no `getResult` — the default
  branch threw on it, logged "default not sufficient" and yielded null. A custom operator nested in
  another expression therefore handed its parent nothing, which is the shape nearly every real use
  has (`<qti-match><qti-custom-operator …/>…`). It now contributes its value, with the base type read
  off that value rather than declared.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Stop every expression element re-rendering on every context change.

  `QtiExpression` rendered `<pre>${JSON.stringify(this.result, null, 2)}</pre>` beside its slot — a
  development aid nobody could see, because expressions live inside `qti-response-processing`, which is
  `display: none`. Worse, it re-ran constantly: `@consume` subscribes through `ContextConsumer`, which
  calls `host.requestUpdate()` itself on every context change, "in case this value is used in a
  template". Here it was not, and dropping `@state()` from the consumed properties does nothing about
  it — the subscription drives the update, not the decorator.

  Measured on an item with 30 response-processing rules, which holds 180 expression elements: 50 test
  context updates produced **9000 renders** — one per element per update — each serialising its result.
  The test context changes on every keystroke in a text entry.

  The template is constant, so the elements now render once and never again, and `result` is no longer
  `@state()` (nothing renders it, and response processing writes it on every expression of every rule
  it walks). The same 50 updates now produce **0 renders**, and the loop went from 10ms to 3ms. The
  context subscriptions stay: `calculate()` reads the current values when a rule invokes it.

  Replacing the debug `<pre>`, `QtiExpression` exposes a public `lastResult` — what the last
  `calculate()` produced. That is the supported way to inspect a scoring run: process the responses,
  then walk the rule tree reading `lastResult` off each expression to get the whole tree annotated with
  its values. It costs nothing when unused, and gives a tool more than the `<pre>` ever did, which was
  one hidden element's JSON.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - **Expression results no longer claim to be integers, which changes comparisons.** Elements reached
  through `QtiExpression.getVariables` that declare no base type — every operator without a case of its
  own, and `qti-custom-operator` — were all labelled `integer`. `ScoringHelper.compareSingleValues`
  parses an integer with `parseInt`, so every non-integer result was truncated before it was compared:

  ```
  equal( divide(5, 2), 2.4 )   was true    // 2.5 and 2.4 both truncated to 2
  ```

  The base type is now read off the value: a whole number is `integer`, a fractional one `float`, a
  boolean `boolean`, anything else text. Items comparing the result of a `qti-divide`, `qti-product`,
  `qti-math-operator` or similar against a decimal will score differently — correctly — where they used
  to match on the truncated integer.

  **A NULL result is now an operand rather than a gap.** An expression evaluating to NULL was handled
  inconsistently: the old default branch kept it as a variable with a null value, while newer cases
  returned nothing and the operand was filtered out of the list entirely. Dropping it both hides the
  NULL from `qti-is-null` and shifts every operand after it, so a binary operator with a NULL first
  argument silently reads its second as its first. Every path now yields a variable whose value is
  null.

  **`qti-correct` naming an undeclared response no longer crashes the run.** It found the variable,
  deliberately defaulted it to null, and then dereferenced that null — `Cannot read properties of null
(reading 'baseType')` — taking down the whole response processing. A typo in an `identifier`, or an
  expression evaluated before its declaration registered, was enough. It is an unresolved variable, so
  it is NULL.

  `qti-is-null` gained a related fix: its `if (!variables)` guard never fired, because an empty array
  is truthy, and the read after it threw. An operand that resolves to nothing is now NULL.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Let an operator declare the base type its result always has, instead of guessing it from the value.

  The QTI vocabulary fixes the result type of some operators regardless of their operands:
  `qti-divide` is a float even when it divides two integers exactly, `qti-round` an integer whatever it
  rounds. Reading the type off the computed value cannot know that — `divide(8, 2)` is `4`, which looks
  like an integer — and `compareSingleValues` parses an integer with `parseInt`, so the other operand
  was compared with its fraction discarded:

  ```
  equal( divide(8, 2), 2.5 )   was true
  ```

  `QtiExpression` gains a `resultBaseType` that operators override. Declared as `float`:
  `qti-divide`, `qti-power`, `qti-math-constant`, `qti-stats-operator`, `qti-integer-to-float`,
  `qti-round-to`, and `qti-math-operator` for everything but `floor`, `ceil` and `signum`. Declared as
  `integer`: `qti-integer-divide`, `qti-integer-modulus`, `qti-round`, `qti-truncate`,
  `qti-container-size`, and those three `qti-math-operator` functions. Operators whose type follows
  their operands — a `qti-sum` of integers is an integer — declare nothing and are still read off the
  value.

  This is the root-cause half of the earlier `baseType: 'integer'` change, which stopped every result
  being labelled an integer but still inferred from the value.

  Alongside it, an integer comparison no longer truncates a fractional operand. `parseInt` reads "2"
  and "2.5" as the same number, so a response genuinely declared `base-type="integer"` matched a
  candidate's "4.5" against a correct "4". When either side has a fractional part the two are not the
  same number and are compared in full; two whole values still go through `parseInt`, keeping its
  tolerance of input like "12 euro".

  Covered end to end by a new item fixture, because no item in this repo computes with `qti-divide` or
  `qti-math-operator` — 0 of 295 — so nothing exercised numeric comparison through real response
  processing.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - **Interpolation tables now match on ranges, which changes existing scores.** An entry's
  `source-value` is the lower bound of a range, not a value to match exactly, and `include-boundary`
  (default `true`) says whether the bound itself is in range. Entries are tested in document order and
  the first one the value clears wins.

  We matched exactly and ignored `include-boundary` entirely, so a value between two entries found
  nothing and scored 0. Read this one before upgrading: a table in this repo's own fixture
  (`3 -> 2`, `2 -> 1`, `1 -> 0`, `0 -> 0`, every entry `include-boundary="false"`) now scores a raw 3 as
  1 where it used to be 2, and a raw 2 as 0 where it used to be 1. If your tables were authored
  against the old exact matching, their scores move. This also diverges deliberately from the Citolab
  scoring engine, which documents exact matching rather than ranges.

  `OutcomeVariable.interpolationTable` changes type with it, from `Map<number, number>` to an ordered
  `InterpolationTableEntry[]` — a Map keyed by source value cannot express a bound, a boundary rule or
  document order.

  `qti-lookup-outcome-value` returns `null` rather than `0` when nothing matches, and leaves the
  outcome at the default its declaration gave it instead of writing a score the table never specified.
  It never wrote on a miss before either; only the return value changed.

  **`qti-equal` supports `tolerance-mode="absolute"` and `"relative"`.** Both previously logged
  "toleranceMode is not supported yet" and returned false whatever the values, so a tolerant
  comparison could never succeed. `tolerance` takes one or two numbers (one means both sides);
  `absolute` reads them as offsets around the second expression, `relative` as percentages of it.
  `include-lower-bound` and `include-upper-bound` default to true and are read off the attribute
  rather than declared as Lit boolean properties, because QTI writes `include-lower-bound="false"` and
  Lit's boolean converter takes the mere presence of an attribute as true.

  **`qti-exit-test`** ends a test's outcome processing, the counterpart of `qti-exit-response` and
  caught the same way in `QtiOutcomeProcessingProcessor`.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Implement the four expressions and rules the scoring engine supports and we had no element for at
  all. Each was previously an unknown tag: inert, silently contributing nothing to a score.

  `qti-math-constant` returns `pi` or `e` as a float, and NULL for a name outside that vocabulary.

  `qti-exit-response` ends the attempt's response processing. An exit can sit at any depth — inside a
  `qti-response-condition` branch, inside a `qti-response-processing-fragment` — and has to stop every
  rule after it, not just its own siblings, so it throws a `QtiExitResponseSignal` that
  `qti-response-processing` catches at the top of the run. Unwinding the stack reaches every one of
  those loops without each having to report upwards. The outcomes set before the exit are kept,
  because a `qti-set-outcome-value` has already dispatched by the time the signal is thrown. Anything
  that is not the signal rethrows, so a genuine error in a rule still surfaces.

  `qti-response-processing-fragment` runs its rules in place, in document order, exactly as if they
  had been written where the fragment sits. A fragment held in a separate file is still not pulled
  in, because `qti-include` is not resolved — only the rules authored inside the element run.

  `qti-number-selected` counts the item references the test selected, narrowed by
  `section-identifier`, `include-category` and `exclude-category`. It counts the item refs in the
  document rather than the entries in the test context, so it is the same set `qti-test-variables`
  aggregates over and it is right before any item has been attempted.

  The last two share how they choose item refs, so that selection moved into one place
  (`internal/item-ref-selection`). `qti-test-variables` gains `section-identifier` from the move —
  it filtered by category but had no way to scope to a section.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Close the gaps between our scoring and the QTI expression vocabulary, found by comparing against
  the Citolab QTI scoring engine's supported-feature list. Four of these silently produced a wrong
  score rather than failing.

  **`qti-test-variables` never aggregated anything.** The test-level expression that sums an
  item variable across the test — the one that computes a test's total — always returned 0, or
  threw. Three faults stacked:

  - It resolved the test element from a `qti-assessment-test-connected` listener on itself, but that
    event bubbles _up_ from the test while the expression sits inside that test's
    `qti-outcome-processing`. The listener never fired. It now walks up with `closest()`.
  - The item-ref query read `qti-asssessment-test qti-assessment-item-ref` — three s's, and a
    descendant selector that would match nothing even spelled right, since it runs _on_ the test
    element. `test-base.ts` already had the correct form.
  - `exclude-category` overwrote the `include-category` result instead of narrowing it, so an item
    passing both attributes was decided by the exclude list alone. Both now apply, and each side
    reads `category` as the space-separated list the spec defines.

  **`weight-identifier` was a no-op.** `QtiAssessmentItemRef.weigths` was an empty `Map` nothing ever
  wrote to: the `<qti-weight>` children in the test document were never read, so every weight fell
  back to 1 and a `value="0"` item still counted. Replaced by a `weights` getter that reads them on
  access — they are not in the DOM at construction time. This repo's own `biologie` test masked it,
  because its zero-weight items are also excluded by category.

  The misspelled `weigths` is gone rather than kept as a deprecated alias. Nothing that worked is
  broken by that: the property only ever handed back an empty Map. An alias was the first attempt,
  but two accessors where one returns the other sends the custom-elements-manifest analyzer's type
  parser circular, failing `pnpm run cem`.

  **`qti-math-operator` `log` returned the natural logarithm.** The QTI vocabulary defines `log` as
  base 10 and `ln` as natural; both called `Math.log`. Any item using `log` scored against the wrong
  curve. Items relying on the old behaviour should move to `ln`, which is unchanged. Also adds
  `secant`/`cosecant`/`cotangent` (and the short `sec`/`csc`/`cot`), `toDegrees` and `toRadians`,
  which had no implementation and fell through to a null.

  **`qti-pattern-match` was unanchored.** `new RegExp(pattern).test(value)` matches a substring, so
  `[0-9]+` accepted `"abc123"`. XML Schema pattern semantics match the whole value; the pattern is
  now wrapped as `^(?:…)$` so a top-level alternation cannot escape the anchors. Compiled with the
  unicode flag first so `\p{L}` category escapes work, falling back without it for patterns that flag
  rejects.

  **`qti-field-value` threw on a missing field.** `qti-is-null` over a `qti-field-value` is the
  specified way to ask whether a record carries a field, which requires a missing one to be an
  ordinary NULL — throwing aborted the whole response-processing run instead. Every failure path is
  now NULL.

  **`qti-integer-modulus` disagreed with `qti-integer-divide` on negatives.** The divide rounds down
  (`Math.floor`) while the modulus used JavaScript's `%`, which truncates toward zero: `-7 divide 3`
  gave `-3` but `-7 modulus 3` gave `-1`, where floored division leaves `2`. The remainder is now
  computed to pair with the divide.

  **`qti-stats-operator` implemented two of six functions.** `median`, `popVariance`,
  `sampleVariance` and `sampleSD` warned and returned null; only `mean` and `popSD` worked. A sample
  statistic over a single observation is NULL rather than a division by zero.

  **`qti-match-table` was not read at all.** `qti-outcome-declaration` parsed only
  `qti-interpolation-table`, so `qti-lookup-outcome-value` against a match table always scored 0.
  Match-table targets keep their authored spelling, since a match table may map onto identifiers or
  strings rather than numbers.

  **`qti-repeat` had no iteration cap.** `number-repeats` may name a variable, so a bad value could
  build an unbounded container and hang the tab. Capped at 1000, matching the scoring engine.

### Patch Changes

- [#215](https://github.com/Citolab/qti-components/pull/215) [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54) Thanks [@BrianCitolab](https://github.com/BrianCitolab)! - Support `shape="default"` area map entries, which neither render nor score.

  A `default` area is the whole image. QTI 3.0 §7.9 ends its coords list with "default: no
  coordinates should be given", but the XSD makes `coords` `use="required"`, so real items carry
  filler — `0,0,100%,100%` in Citolab/qti-components#83. Both places that read an area treated that
  filler as geometry:

  `positionShapes` knew `circle`, `rect`, `ellipse` and `poly`, so a `default` entry fell to its
  `default:` branch, logged `Unsupported shape: default` and wrote no styles at all — showing the
  correct response left the area in the DOM with no size, invisible. It now spans the image, and the
  coords are deliberately not read: HTML, where the vocabulary comes from, settles it with "This area
  is the whole image. (The coords attribute is not used.)"

  `ScoringHelper.isPointInArea` had a `case 'default'` folded in with `case 'circle'`, which demands
  exactly three coords, so it rejected every real entry as an `Invalid circle definition` and a click
  outside the other areas scored nothing. `default` now returns true for any point without reading
  coords.

  A whole-image area overlaps every other area, which made a missing `break` in
  `qti-map-response-point` reachable for the first time: a point inside a smaller area scored that
  area _and_ the catch-all. §7.4 — "each area is tested in turn, with those listed first taking
  priority in the case where areas overlap and a point falls in the intersection" — so matching now
  stops at the first area containing the point.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Stop doing expensive work for log lines nobody reads, and log at the right level.

  Two traces serialised data on every expression evaluation, whether or not anything was listening —
  `console.debug` computes its arguments regardless of the console's level:

  - `qti-multiple` logged `this.innerHTML`, serialising its whole DOM subtree. It wraps the correct
    response in most choice items, so this ran on every scoring pass.
  - `qti-default` logged `JSON.stringify(itemContext)`, serialising an item's entire variable set —
    and did it _before_ the null check that may return early.

  Two more fired per child per expression evaluation in `QtiExpression.getVariables` and carried no
  information the caller did not already have. All four are gone; no debug infrastructure gated them,
  so they were development traces rather than diagnostics anyone could rely on.

  Error conditions in `qti-lte` and `qti-gte` were reported with `console.log` rather than
  `console.error` (and `qti-gte` named itself "qte"), and the `disableAfterIfMaxChoicesReached`
  deprecation notice used `console.log` where a deprecation belongs at `console.warn`. No
  `console.log` remains in shipped source.

- [#215](https://github.com/Citolab/qti-components/pull/215) [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54) Thanks [@BrianCitolab](https://github.com/BrianCitolab)! - Stop mangling fractional outcome values on comma-decimal locales.

  `convertNumberToUniversalFormat` ran `.replace('.', '')` over `Number.prototype.toString()`, which
  always uses `.` regardless of locale. On any browser whose locale uses a decimal comma (nl, de, fr,
  ...) that deleted the separator instead of converting it: a score of `0.5` was stored as `"05"` and
  `1.5` as `"15"`, so every SCORE with a fraction came out ten times too big. On dot-decimal locales
  the other branch called `toLocaleString()`, which grouped thousands — `1234.5` became `"1,234.5"`.

  Both branches are gone. `toString()` already produces QTI's format — a plain decimal with `.` and no
  grouping — on every locale. Affects `qti-set-outcome-value`, `qti-lookup-outcome-value`,
  `qti-set-template-value` and `qti-set-correct-response`.

## 2.2.0

### Minor Changes

- [#194](https://github.com/Citolab/qti-components/pull/194) [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Gate linear navigation and further attempts on item doneness.

  An item is done once an attempt has ended and either reached the optimal outcome or exhausted its
  `max-attempts`. `test-navigation` computes that centrally and publishes `done` and `optimal` on the
  computed context.

  Optimality is judged from the scored outcome where there is one — `SCORE` having reached `MAXSCORE`,
  which handles partial-credit and `qti-mapping` items correctly — and otherwise from an exact match
  against the declared `qti-correct-response`. Items with neither (essays, info items) count as done
  after one attempt, since there is no optimal value to require.

  It is latched only when `processResponse` ends an attempt: `qti-assessment-item` now flags that
  context update with `responseProcessed`, so a mid-attempt selection never counts. A restored session
  seeds the latch once from the persisted context.

  `test-next` in linear/individual mode gates on `done` in place of "any attempt ended", and
  `test-end-attempt` is additionally disabled once a non-adaptive item's last ended attempt was
  already optimal — there is nothing left to improve.

- [#194](https://github.com/Citolab/qti-components/pull/194) [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Add `qti-item-session-control`, and honour `max-attempts` and `allow-skipping`.

  The element exposes the QTI 3.0 `ItemSessionControl` attributes, and `test-navigation` cascades
  them from test-part to section to item into the computed context, so every item carries the
  settings that apply to it.

  `test-end-attempt` reads that cascade: it is disabled once a non-adaptive item has reached its
  `max-attempts` (`max-attempts="0"` means unlimited), and — when `allow-skipping` is false — while
  the active item's response is still invalid or untouched. Adaptive items are exempt from the
  attempt limit, since they are meant to keep iterating.

  The computed context gains `valid` and `isDefaultResponse` per item to support that, alongside
  `maxAttempts` and `allowSkipping`.

- [#194](https://github.com/Citolab/qti-components/pull/194) [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Apply the `show-feedback` constraint per the QTI `ItemSessionControl` rules.

  `test-navigation` cascades `show-feedback` from the session control into the computed context, and
  `QtiFeedback` consults it.

  The constraint governs exactly one state: after the end of the last attempt. Until then the spec
  requires any applicable feedback to be shown — "a value of max-attempts greater than 1, by
  definition, indicates that any applicable feedback must be shown" — and only "once the maximum
  number of allowed attempts have been used (or for adaptive items, completionStatus has been set to
  completed)" does `show-feedback` decide. So the gate asks whether the item is out of attempts, which
  is answered per item kind:

  - adaptive items ignore `max-attempts` entirely, and are out of attempts only once
    `completionStatus` is `completed`;
  - `max-attempts="0"` means no limit, so that state is never reached and feedback always shows;
  - otherwise, once `numAttempts` reaches `max-attempts`, `show-feedback` decides, defaulting to
    false.

- [#194](https://github.com/Citolab/qti-components/pull/194) [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Reveal the solution after an ended attempt when `show-solution` says so.

  `test-navigation` settles item doneness on an ended attempt and hands it to a new
  `afterAttemptEnded` extension point, alongside the item and its computed-context entry. The hook is
  needed because the computed context only catches up on the next update, after the event has finished
  bubbling.

  `TestNavigationCorrection` overrides it for the standard `qti-item-session-control show-solution`:
  an ended attempt marks the candidate's selection, and a done item also reveals the correct answer.
  The player takes no opinion of its own — whether marks accumulate across attempts belongs to the
  corrections rendering, not to item session control.

### Patch Changes

- [#198](https://github.com/Citolab/qti-components/pull/198) [`0173d1d`](https://github.com/Citolab/qti-components/commit/0173d1d93e6e780d97cf5c1412fad89cccf6743c) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Resolve test-level outcomes in variable expressions.

  The `variable` expression and `getVariables()` only consulted item scope, so a test-level outcome
  that had just been set — a total summed in outcome processing, say — could not be read back:
  `<qti-variable identifier="TEST_SCORE"/>` resolved to `undefined` and threw once used in a
  comparison.

  Item scope is resolved first, then the test-level outcome variables, mirroring how
  `qti-printed-variable` already does it — and an unresolved identifier now returns `null` instead of
  throwing. This is the pattern the QTI 3.0 spec's own feedback examples rely on: set a total via
  `qti-test-variables`, then branch on it with `qti-variable` in an `outcomeCondition`.

## 2.1.0

### Minor Changes

- [#190](https://github.com/Citolab/qti-components/pull/190) [`d14ea7d`](https://github.com/Citolab/qti-components/commit/d14ea7d5bfac76a138c9c870e11491c9c63469f9) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Keep interactions working where custom states are unsupported.

  Interactions track selection and correct/incorrect marking through `internals.states`, with bare
  state names (`checked`, `radio`, `correct-response`, …). Two browser profiles cannot service that,
  and on both, picking a choice throws rather than registering:

  - Safari 16.4–17.3 implement `ElementInternals` but not `CustomStateSet`, so `internals.states` is
    `undefined` and reading it throws.
  - Chrome and Edge before the CSS custom-state spec change expose `states` but reject names that do
    not start with `--`, so `states.add('radio')` throws a `SyntaxError`.

  `attachInternals` is unguarded throughout the interaction base classes, which puts the hard support
  floor at Safari 16.4 — inside the range that breaks.

  `@qti-components/base` now classifies custom-state support by behaviour — `missing`, `legacy` or
  `modern`, probing a throwaway element rather than sniffing versions — and on the first two replaces
  `states` with a permissive `Set` that also mirrors its contents to a space-separated `data-state`
  attribute on the host. Where `states` works natively nothing is installed and nothing changes.

  The mirror is needed because these browsers' CSS parsers also drop any selector list containing
  `:state()`, so checked, correct-response and drag styling never rendered there either. The theme's
  built stylesheets now pair every `:state(x)` with a `[data-state~='x']` arm, applied at build time by
  `tools/postcss/custom-state-fallback.mjs`. `:is()` is what makes the pairing work in both
  directions: its forgiving parsing means a browser that does not understand `:state()` keeps the
  attribute arm, while a browser that does keeps matching the state arm.

## 2.0.1

### Patch Changes

- [`46665d7`](https://github.com/Citolab/qti-components/commit/46665d7b8fca9a285089db230f1da8f65e1eed5d) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Make the published types usable from outside the workspace, and stop shipping a second copy of Lit.

  - **qti-components**: stop bundling Lit into the npm build. `noExternal` included `lit`, while `package.json` also declared it a dependency, so a consumer received the bundled copy _and_ installed one — and anything with its own Lit components ran two. Two copies mean two `ReactiveElement` base classes (`instanceof` fails across them), two `@lit/context` registries, and lit's "Multiple versions of Lit loaded" warning, which counts registered instances rather than comparing versions. `lit`, `lit-html`, `lit-element` and `@lit/*` are now external for the npm build; the CDN builds still bundle everything, as they must.
  - **qti-components**: emit self-contained declarations. `dts: { resolve: true }` only inlines types behind bare specifiers, so the ~20 deep subpath imports of `@qti-components/*` — devDependencies, deliberately not published — stayed in the output. The runtime worked while the types were unresolvable, and consumers had to install those devDependencies by hand to type-check at all. The declaration build now resolves each specifier to the sibling package's built `.d.ts`; nothing but real runtime dependencies (`lit`, `@heximal/templates`) is left external.
  - **qti-components**: accept a React ref. The generated JSX types declared `ref` as the element or a callback taking it, which is right for a Lit template and wrong for React — and unfixable downstream, since the generator emits both `declare module "react"` and `declare global`, so a consumer's augmentation merges rather than replaces. `ref` now also accepts a `RefObject`.
  - **qti-item**, **qti-test**: type `itemURL` / `itemDoc` / `itemXML` and `testURL` / `testDoc` / `testXML` as `| null`. All six initialise to `null` while declaring a non-null type, which compiled only because the workspace builds without `strictNullChecks`. Consumers on `strict` were unable to pass the `null` these properties already hold — note that they now have to handle it.
  - **base**, **interactions-core**, **inline-choice-interaction**: take `PropertyValues` rather than `PropertyValues<this>` in `firstUpdated`, `willUpdate` and `updated`. The polymorphic `this` narrowed the parameter per subclass, which made every interaction structurally incompatible with `LitElement` — so `Constructor<LitElement>`, the standard constraint for a Lit mixin, rejected all of them and a consumer could not wrap an interaction in a mixin without casting.
  - **qti-test**: describe what `TestNavigationMixin` actually adds. Its interface placeholder was an empty `declare class`, so the returned `Constructor<…> & T` contributed nothing and `navigate`, `requestTimeout`, `postLoadTransformCallback`, `postLoadTestTransformCallback` and `navigateTo` were all erased from `QtiTest`'s public type — consumers had to intersect the class with `IQtiTest` by hand to describe one element. `ITestNavigationMixin` now carries them, plus the previously undeclared `getLoadingProgress`, and the mixin class `implements` it so the two cannot drift apart.
  - **qti-test**: drop `showLoadingIndicators` and `retryNavigation` from `ITestNavigationMixin`, and so from `IQtiTest`. Nothing implemented either — they existed only in the interface, and `retryNavigation()` would have thrown. No runtime behaviour changes, but code that referenced them in a type position will no longer compile.
