# @qti-components/corrections

## 1.0.0-next.34

### Patch Changes

- [#619](https://github.com/Citolab/qti-components/pull/619) [`b883cb9`](https://github.com/Citolab/qti-components/commit/b883cb91e031dd9cdc2743d368ecf2bf671564fd) Thanks [@herrKlein](https://github.com/herrKlein)! - Fix: showing the correct response of a select point item no longer draws a `shape="default"` area over the whole image ([#618](https://github.com/Citolab/qti-components/issues/618)).

  - The right areas show without it, and only they decide whether a point is marked right: a point that only the default area holds is marked wrong. Its score is unchanged.
  - When the default area is the only one that earns points, the circles round the correct response show.

  Host notes: `plans/host-migration/kennisnet.md`.

## 1.0.0-next.33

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
  - @qti-components/interactions-core@3.0.0-next.18
  - @qti-components/associate-interaction@2.0.0-next.11
  - @qti-components/choice-interaction@2.0.0-next.10
  - @qti-components/gap-match-interaction@2.0.0-next.10
  - @qti-components/graphic-gap-match-interaction@2.0.0-next.12
  - @qti-components/graphic-order-interaction@2.0.0-next.10
  - @qti-components/inline-choice-interaction@3.0.0-next.11
  - @qti-components/match-interaction@3.0.0-next.11
  - @qti-components/order-interaction@3.0.0-next.13
  - @qti-components/select-point-interaction@2.0.0-next.9

## 1.0.0-next.32

### Major Changes

- [#607](https://github.com/Citolab/qti-components/pull/607) [`7ad1770`](https://github.com/Citolab/qti-components/commit/7ad177082cf470e5742759e947bf478696a5f3bc) Thanks [@herrKlein](https://github.com/herrKlein)! - `<qti-item>` has the shape of `<qti-test>`: `src` and `xml` (which wins) load the item into the `item-container` inside it; `state` and `qc-item-state-changed` save and resume it, with the shuffle seed; `endAttempt()`, `reset()`, `getOutcome()`, `item`, `disabled` and `readonly` on `<qti-item>`; `qc-item-transform`, `qc-item-loaded` and `qc-item-load-failed`. The item sends `qc-item-loaded` and `qc-item-state-changed` itself, so they reach `<qti-test>` too. `<qti-item>` handles `qc-item-set-outcomes` from a plugin beside the item, `qc-item-end-attempt` and `qc-item-switch-view`; the corrections' `<qti-item>` handles `qc-item-show-correct-response` (`{ show, mode? }`) and `qc-item-show-candidate-correction`.

  Breaking, with no alias: `item-url`, `itemURL` and `itemXML` on `item-container` are removed (use `src` / `xml` on `<qti-item>`); the internal requests `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction` and `item-switch-correct-response-mode` are removed; `QtiTestStateItem` is `QtiItemState` from `@qti-components/base`; `ItemTransformDetail` moves from `@qti-components/test` to `@qti-components/elements`. Host-migration entries: `plans/host-migration/{citotestuit,kennisnet,examenkompas,peilinglezen,qti-player,qti-editor}.md` → "`<qti-item>` has the shape of `<qti-test>`" and "`QtiTestStateItem` is `QtiItemState`". QTI-Editor's item preview sets `itemXML` and must move to `xml` on `<qti-item>`.

### Patch Changes

- Updated dependencies [[`7ad1770`](https://github.com/Citolab/qti-components/commit/7ad177082cf470e5742759e947bf478696a5f3bc)]:
  - @qti-components/item@2.0.0-next.20
  - @qti-components/test@2.0.0-next.66
  - @qti-components/elements@2.0.0-next.24
  - @qti-components/base@3.0.0-next.36

## 1.0.0-next.31

### Major Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the corrections key `fullCorrectResponseOnlyWhenIncorrect` is removed ([#599](https://github.com/Citolab/qti-components/issues/599)). A right answer never gets a copy with the correct response beside it.

  - That was already the default. Delete the key from your `configContext`: it is no longer in `CorrectionConfig`, and is ignored at run time. A host that set it to `false` no longer gets a copy beside a right answer.
  - Fix: an inline choice follows the rule too. It showed the copy beside a right answer whatever the setting, so the same word stood there twice.
  - Fix: the drag questions (match, gap match, graphic gap match, associate, order) follow it too. Their answers were compared as one text with a list, so a right one counted as wrong: it got a copy, and the interaction's own verdict was `candidate-incorrect`. 7.x and 9.x have the same fault, so a host that upgrades sees these copies go.
  - Fix: a graphic order counts the order. The right hotspots in a wrong order counted as right, so the candidate did not get the correct response.
  - The overridable `withholdsFullCorrectResponseWhenCorrect` on the correction classes goes with it.

  Host notes: `plans/host-migration/kennisnet.md`.

### Minor Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - Fix: a select point item shows its right areas again with `correctResponseMode: 'full'` ([#598](https://github.com/Citolab/qti-components/issues/598)).

  - The right areas appear on the candidate's own image, as in 7.x. The copy of the image with one marker is gone, also for `show-full-correct-response`. An item that declares only an area mapping, without a correct response, showed nothing in this mode and now shows its areas.
  - The areas show next to a right answer too, as in 7.x: they say how far the right place reaches.
  - A point is judged by area, the way it is scored. A point inside a right area but not exactly on the declared point counted as incorrect for the interaction's own verdict (`:state(candidate-incorrect)`). An area mapped to 0 or less is no longer marked or shown as right.

  Host notes: `plans/host-migration/kennisnet.md`.

### Patch Changes

- Updated dependencies [[`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703), [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703), [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703), [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703)]:
  - @qti-components/base@3.0.0-next.35
  - @qti-components/elements@2.0.0-next.23
  - @qti-components/test@2.0.0-next.64
  - @qti-components/item@2.0.0-next.19

## 1.0.0-next.30

### Patch Changes

- [#578](https://github.com/Citolab/qti-components/pull/578) [`7ffa372`](https://github.com/Citolab/qti-components/commit/7ffa372e2ec7fe624f55617fc74b08e24953bfb5) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-show-correct-response` paints from the `--button-*` slots, as the other test controls do. While the correct response is shown it takes `--button-selected-background-color` and `--button-selected-color`, so a page gives the on state its own look without a selector on the control (a page's `[shown]` rule is not needed any more). The box also reads `--button-background-color`, `--button-color`, `--button-border-color`, `--button-border-radius` and `--button-size`; with no slot set, the look is the same as before. See `plans/host-migration/qti-player.md` (the corrections toggle's selected look).
- Updated dependencies [[`cea924e`](https://github.com/Citolab/qti-components/commit/cea924e8342864f51e68496a0bbd6ce46862159f)]:
  - @qti-components/test@2.0.0-next.61

## 1.0.0-next.29

### Major Changes

- [#565](https://github.com/Citolab/qti-components/pull/565) [`3fe3d1b`](https://github.com/Citolab/qti-components/commit/3fe3d1bdff1d6c48a7d5b80a93fe54b3a64e4e1c) Thanks [@herrKlein](https://github.com/herrKlein)! - The test plugins are in the umbrella: `import '@citolab/qti-components/extended'` registers every plugin of `@qti-components/extended` and exports their classes, next to the package root or `/corrections`. `@qti-components/extended` no longer has the umbrella as a peer: it imports the core packages like the others the umbrella bundles, and its `/react` entry is gone (the umbrella's `/react` lists the plugins). Hosts import the plugins through the umbrella and drop the second package; installing `@qti-components/extended` next to the umbrella loads a second copy of the test's context.

  The umbrella publishes its custom-elements manifest, the one Storybook reads and the JSX types are written from, as `dist/custom-elements.json` (`package.json` → `customElements`, export `./custom-elements.json`), so a host can check its markup against it from `node_modules` (for example with `wctools validate`). Multi-word attributes are kebab-case, as on our other elements: the labels of `test-show-correct-response` and `item-show-correct-response` are `show-correct-text`, `hide-correct-text` and `no-correct-response-text`, those of `item-show-candidate-correction` `show-candidate-correction-text`, `hide-candidate-correction-text` and `no-correct-response-text` (**breaking**: they were Lit's run-together defaults, `showcorrecttext` and so on, with no alias), and `requestTimeout` on `qti-test` reflects to `request-timeout`, the name `plans/host-api.md` gives it. The manifest and the JSX types now list attribute names markup can set; they listed the camelCase property names.

  Host migration: [qti-player](../plans/host-migration/qti-player.md) (also "The corrections buttons' label attributes are kebab-case"), [CitoTestUit](../plans/host-migration/citotestuit.md), [Examenkompas](../plans/host-migration/examenkompas.md), [Kennisnet](../plans/host-migration/kennisnet.md), [PeilingLezen](../plans/host-migration/peilinglezen.md) ("The test plugins are in the umbrella"). Decision: `plans/host-api.md` → "The umbrella bundles the test plugins as `/extended`; one custom-elements manifest".

### Patch Changes

- Updated dependencies [[`3fe3d1b`](https://github.com/Citolab/qti-components/commit/3fe3d1bdff1d6c48a7d5b80a93fe54b3a64e4e1c)]:
  - @qti-components/test@2.0.0-next.58

## 1.0.0-next.28

### Patch Changes

- [#562](https://github.com/Citolab/qti-components/pull/562) [`e39b981`](https://github.com/Citolab/qti-components/commit/e39b981c77c198450e8eb5f278c6e244152050d9) Thanks [@herrKlein](https://github.com/herrKlein)! - An item shown again keeps its candidate-correction verdicts. With `showCandidateCorrection(true)` held on `qti-test`, an item that renders later got its answer back from the test's state, and that restore counted as a changed answer, so its verdicts went at once (a regression in `10.0.0-next.79`, from the fix for [#255](https://github.com/Citolab/qti-components/issues/255)). The first answer an interaction takes over from its item, when it held none before, is now where it starts: the verdicts are judged for it. A changed answer still takes them away.
- Updated dependencies [[`e39b981`](https://github.com/Citolab/qti-components/commit/e39b981c77c198450e8eb5f278c6e244152050d9), [`647ade2`](https://github.com/Citolab/qti-components/commit/647ade280011aa37208df6be238b79030d0ed293)]:
  - @qti-components/base@3.0.0-next.33
  - @qti-components/test@2.0.0-next.57

## 1.0.0-next.27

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
  - @qti-components/item@2.0.0-next.17
  - @qti-components/test@2.0.0-next.56
  - @qti-components/interactions-core@3.0.0-next.15

## 1.0.0-next.26

### Patch Changes

- [#527](https://github.com/Citolab/qti-components/pull/527) [`a7fb880`](https://github.com/Citolab/qti-components/commit/a7fb88086a8ec7fb98d2a1f1fbf6ce8456459ef4) Thanks [@herrKlein](https://github.com/herrKlein)! - What the host API shrink (roadmap 5, phase 10) takes out of the public surface, and one field it adds. All of it came in during the 10.0 prereleases, so nothing needs an alias.

  - `ComputedItem.hasCorrectResponse` is typed and documented: true when a response declaration of the item has a correct response, or a mapping or area mapping with an entry. It was already set once the item is fetched; `<test-stamp>` templates read it as `item.hasCorrectResponse`.
  - `computedItemContext` moves from `@qti-components/base` to `@qti-components/base/internal` and leaves the umbrella's root: it is internal, like consuming `computedContext` as a Lit context. Our item plugins import it from there.
  - `--qc-color-order-placed`, `--qc-color-order-placed-content` and `--qc-color-order-placed-border` are no longer tier-1 inputs. A placed order chip keeps the chip's look; tokens only, so a host has no other knob for it (`plans/host-api.md` → Decided, "The shrink").

  Host-migration entries: `plans/host-migration/qti-player.md` (stamp fields).

- Updated dependencies [[`a7fb880`](https://github.com/Citolab/qti-components/commit/a7fb88086a8ec7fb98d2a1f1fbf6ce8456459ef4)]:
  - @qti-components/base@3.0.0-next.30
  - @qti-components/item@2.0.0-next.16

## 1.0.0-next.25

### Major Changes

- [#509](https://github.com/Citolab/qti-components/pull/509) [`3bfb166`](https://github.com/Citolab/qti-components/commit/3bfb1666eb1d2bbf678729e33e5d262d1dfd8ec9) Thanks [@herrKlein](https://github.com/herrKlein)! - A hand-scored extended text takes its verdict from the item's score. With `showCandidateCorrection(true)`, the item compares `SCORE` with `MAXSCORE` (set with `setOutcomes`): at or above `MAXSCORE` correct, `0` or below incorrect, in between partially correct, and no verdict when either is missing or `MAXSCORE` is `0`. A score set while the verdicts show updates them, and a changed answer takes the verdict away.

  Breaking: the `candidate-correction` attribute on `qti-extended-text-interaction` (corrections build) is removed. Set the score with `setOutcomes` instead. See `plans/host-migration/kennisnet.md`, "A hand-scored open question takes its verdict from the score".

  `CorrectionConfig` and `CorrectResponseMode` are now public types of `@qti-components/corrections`, so a host can type the corrections keys it passes through `configContext` without a cast.

### Patch Changes

- Updated dependencies [[`341faa1`](https://github.com/Citolab/qti-components/commit/341faa163716161d8153461094b673113d0af9df), [`29adfc9`](https://github.com/Citolab/qti-components/commit/29adfc997f30402918bc20554cf069c4383331f5), [`7b5ee68`](https://github.com/Citolab/qti-components/commit/7b5ee684e4c05bbba1721124d931117393da5fa3)]:
  - @qti-components/extended-text-interaction@2.0.0-next.9
  - @qti-components/text-entry-interaction@2.0.0-next.10
  - @qti-components/interactions-core@3.0.0-next.14
  - @qti-components/test@2.0.0-next.52

## 1.0.0-next.24

### Patch Changes

- [#468](https://github.com/Citolab/qti-components/pull/468) [`63ee5d1`](https://github.com/Citolab/qti-components/commit/63ee5d1568d4164c9d239e1f7f1e8ff05bdeb157) Thanks [@herrKlein](https://github.com/herrKlein)! - `view` is a property on `qti-test`, with a `view` attribute, as on `qti-item`: who looks at the test (`candidate` by default, `scorer`, …). It shows the matching `[view]` content and reaches plugins as `computedContext.view`. It is an input, never stored in `state` and not reflected. The `qc-test-switch-view` request sets it.

  **Breaking:** `sessionContext.view` follows `view` and is never read back. Assigning a `sessionContext` with another `view` no longer switches the view (set `view` instead), and restoring a session context no longer resets it.

  `testContext` and `sessionContext` on `qti-test`, and the `TestContext`, `ItemContext` and `SessionContext` types, are deprecated and go in the next major. Reading them keeps working. Use `state` to persist, `computedContext` in a plugin, and `item(id)` for one item. `computedContext` keeps its name. Host migration: the "`testContext` and `sessionContext` deprecated; `view` on `qti-test`" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen).

- Updated dependencies [[`63ee5d1`](https://github.com/Citolab/qti-components/commit/63ee5d1568d4164c9d239e1f7f1e8ff05bdeb157)]:
  - @qti-components/test@2.0.0-next.48
  - @qti-components/base@3.0.0-next.26

## 1.0.0-next.23

### Patch Changes

- [#464](https://github.com/Citolab/qti-components/pull/464) [`cb6b8b9`](https://github.com/Citolab/qti-components/commit/cb6b8b9a3612b6734ba4473840f8eade29bfb91e) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`, `qti-extended-jsx.d.ts`), list only public members. Private, protected, `#private` and static members are gone everywhere. A QTI element keeps only its attribute-backed properties (its QTI attributes, and `response`, `disabled`, `readonly` and `name` on the form-associated interactions), so `value`, `configContext`, `validate()`, `saveResponse()`, `calculate()` and similar internals are no longer JSX props or Storybook controls. Our own elements list only what the host API names, plus the attributes of controls and plugins.

  - `checkDisabled()` on `<test-next>`, `<test-prev>` and `<test-end-attempt>`, and `sectionItems` and `itemIndex` on the first two, are `#private`. `<test-view-toggle>`'s `_switchView()` and `myTemplate`, and `<test-scoring-buttons>`' `myTemplate`, are `#private` too.
  - Tagged `@internal`, so out of the manifest but still on the class: `updateAssessmentItemView` on the correction elements, the `computedContext` of the correction and print controls, `_internalDisabled` and `_handleTestElementChange` on the navigation controls, `testDoc` and `testXML` on `<test-container>`, `itemDoc` on `<item-container>`, and `_ttsContext` on `<test-item-to-speech>`.
  - `<test-lock>`'s `unlock()` is now part of the host API.

- Updated dependencies [[`cb6b8b9`](https://github.com/Citolab/qti-components/commit/cb6b8b9a3612b6734ba4473840f8eade29bfb91e)]:
  - @qti-components/test@2.0.0-next.47
  - @qti-components/item@2.0.0-next.15

## 1.0.0-next.22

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
  - @qti-components/elements@2.0.0-next.14
  - @qti-components/test@2.0.0-next.46
  - @qti-components/processing@2.0.0-next.11
  - @qti-components/interactions@2.0.0-next.11
  - @qti-components/interactions-core@3.0.0-next.11
  - @qti-components/graphic-order-interaction@2.0.0-next.8
  - @qti-components/inline-choice-interaction@3.0.0-next.9
  - @qti-components/portable-custom-interaction@2.0.0-next.15
  - @qti-components/base@3.0.0-next.25
  - @qti-components/utilities@2.0.0-next.1

## 1.0.0-next.21

### Patch Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/associate-interaction@2.0.0-next.8
  - @qti-components/base@3.0.0-next.24
  - @qti-components/choice-interaction@2.0.0-next.7
  - @qti-components/elements@2.0.0-next.13
  - @qti-components/extended-text-interaction@2.0.0-next.8
  - @qti-components/gap-match-interaction@2.0.0-next.8
  - @qti-components/graphic-associate-interaction@2.0.0-next.7
  - @qti-components/graphic-gap-match-interaction@2.0.0-next.9
  - @qti-components/graphic-order-interaction@2.0.0-next.7
  - @qti-components/hotspot-interaction@2.0.0-next.6
  - @qti-components/hottext-interaction@2.0.0-next.6
  - @qti-components/inline-choice-interaction@3.0.0-next.8
  - @qti-components/interactions@2.0.0-next.10
  - @qti-components/interactions-core@3.0.0-next.10
  - @qti-components/item@2.0.0-next.14
  - @qti-components/match-interaction@3.0.0-next.8
  - @qti-components/order-interaction@3.0.0-next.8
  - @qti-components/portable-custom-interaction@2.0.0-next.14
  - @qti-components/processing@2.0.0-next.10
  - @qti-components/select-point-interaction@2.0.0-next.7
  - @qti-components/slider-interaction@2.0.0-next.8
  - @qti-components/test@2.0.0-next.45
  - @qti-components/text-entry-interaction@2.0.0-next.8
  - @qti-components/utilities@2.0.0-next.0

## 1.0.0-next.20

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
  - @qti-components/elements@2.0.0-next.12
  - @qti-components/interactions@2.0.0-next.9
  - @qti-components/item@2.0.0-next.13
  - @qti-components/processing@2.0.0-next.9
  - @qti-components/test@2.0.0-next.44

## 1.0.0-next.19

### Patch Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

- Updated dependencies [[`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8)]:
  - @qti-components/base@3.0.0-next.23
  - @qti-components/associate-interaction@2.0.0-next.7
  - @qti-components/choice-interaction@2.0.0-next.6
  - @qti-components/interactions-core@3.0.0-next.8
  - @qti-components/extended-text-interaction@2.0.0-next.7
  - @qti-components/gap-match-interaction@2.0.0-next.7
  - @qti-components/graphic-associate-interaction@2.0.0-next.6
  - @qti-components/graphic-gap-match-interaction@2.0.0-next.8
  - @qti-components/graphic-order-interaction@2.0.0-next.6
  - @qti-components/hotspot-interaction@1.1.6-next.5
  - @qti-components/hottext-interaction@1.2.1-next.5
  - @qti-components/match-interaction@3.0.0-next.7
  - @qti-components/order-interaction@3.0.0-next.7
  - @qti-components/portable-custom-interaction@1.3.0-next.12
  - @qti-components/select-point-interaction@2.0.0-next.6
  - @qti-components/slider-interaction@2.0.0-next.7
  - @qti-components/text-entry-interaction@2.0.0-next.7
  - @qti-components/elements@2.0.0-next.11
  - @qti-components/item@2.0.0-next.12
  - @qti-components/processing@1.7.0-next.8
  - @qti-components/test@2.0.0-next.43

## 1.0.0-next.18

### Patch Changes

- Updated dependencies [[`e147d04`](https://github.com/Citolab/qti-components/commit/e147d040f83965a80e912769c7c1516c0d31e2cf)]:
  - @qti-components/base@3.0.0-next.22
  - @qti-components/test@2.0.0-next.41
  - @qti-components/item@2.0.0-next.10
  - @qti-components/portable-custom-interaction@1.3.0-next.11

## 1.0.0-next.17

### Patch Changes

- Updated dependencies [[`3888a9e`](https://github.com/Citolab/qti-components/commit/3888a9e684621af173fb6d039ccb67b54eb28a93)]:
  - @qti-components/base@3.0.0-next.21
  - @qti-components/processing@1.7.0-next.7
  - @qti-components/test@2.0.0-next.39
  - @qti-components/item@1.5.1-next.9

## 1.0.0-next.16

### Minor Changes

- [#417](https://github.com/Citolab/qti-components/pull/417) [`e8a4ffb`](https://github.com/Citolab/qti-components/commit/e8a4ffb8e7bcc17a92c16766c9f2f17fb2e329b8) Thanks [@herrKlein](https://github.com/herrKlein)! - `showCorrectResponse(show)` and `showCandidateCorrection(show)` on the `qti-test` and `qti-item` that the corrections build registers (roadmap 5, phase 3). A host calls the host element instead of reaching into a container's shadow root for the item: `qti-test` applies it to every rendered item, `qti-item` to its item. What was asked holds until the next call, also through navigation and for an item rendered later; scorer view still shows the answer key.

  Host migration: [citotestuit](../plans/host-migration/citotestuit.md), [kennisnet](../plans/host-migration/kennisnet.md).

## 1.0.0-next.15

### Major Changes

- [#407](https://github.com/Citolab/qti-components/pull/407) [`3566abb`](https://github.com/Citolab/qti-components/commit/3566abb15e659a06a6eb460ac7f6165a8c1d6740) Thanks [@herrKlein](https://github.com/herrKlein)! - The correction paint leaves the theme (roadmap 5 phase 3, [#245](https://github.com/Citolab/qti-components/issues/245)). `item.css` no longer paints the
  candidate's verdicts, the answer key or the correction badges; the corrections package ships them
  as its own sheet, `@qti-components/corrections/corrections-css` (a string) and `/corrections.css`
  (a file), also exported by the umbrella as `@citolab/qti-components/corrections-css` and
  `/corrections.css`. The theme still declares the `qti-components.interactions.corrections` layer,
  so the sheet ranks where the paint did.

  A host that shows corrections loads the sheet in the container's `<template><style>`, next to its
  own CSS; without it corrections work but are not painted. The rules are the same as before, rule
  for rule. Host migration: `plans/host-migration/kennisnet.md`, `citotestuit.md`, `examenkompas.md`
  (→ "The correction paint is the corrections package's own sheet").

## 1.0.0-next.14

### Patch Changes

- [#397](https://github.com/Citolab/qti-components/pull/397) [`7ddd0d2`](https://github.com/Citolab/qti-components/commit/7ddd0d2c4e4e733a1d4c4b98531160419fbdd0f2) Thanks [@herrKlein](https://github.com/herrKlein)! - The core no longer knows the corrections package (roadmap 5 phase 3, [#245](https://github.com/Citolab/qti-components/issues/245)). The rule that hides the
  bank of an answer-key clone moved from the order, match, gap-match and associate interactions into
  their correction classes, and the text-entry interaction's `answer-key` element is now rendered by
  `QtiTextEntryInteractionCorrection` (the base renders nothing there; nothing filled it without the
  corrections package). What a page shows is unchanged, with or without corrections. No host has to
  change anything.
- Updated dependencies [[`7ddd0d2`](https://github.com/Citolab/qti-components/commit/7ddd0d2c4e4e733a1d4c4b98531160419fbdd0f2)]:
  - @qti-components/text-entry-interaction@2.0.0-next.6
  - @qti-components/order-interaction@3.0.0-next.6
  - @qti-components/match-interaction@3.0.0-next.6
  - @qti-components/gap-match-interaction@2.0.0-next.6
  - @qti-components/associate-interaction@2.0.0-next.6
  - @qti-components/test@2.0.0-next.30

## 1.0.0-next.13

### Patch Changes

- [#385](https://github.com/Citolab/qti-components/pull/385) [`25d613b`](https://github.com/Citolab/qti-components/commit/25d613b655545abcf6e884711411b6ffcfbb925c) Thanks [@herrKlein](https://github.com/herrKlein)! - `computedContext` is the tree of the test (roadmap 1, T2d). `testParts[].sections` nest as the test nests them, and each section's `content` holds its item-refs and subsections in document order (`kind: 'section' | 'item'`); a section has `visible`, and no `items` of its own any more. Each item gains `kind: 'item'` and `instance`, which is what the candidate's state, `navItemRefId`, `navigateTo` and `itemElement` name it by: the item-ref identifier, or `item-3#2` for a `with-replacement` clone, whose `identifier` is now the item-ref it copies (`item-3`). `itemOrder` and `allowSkipping` on parts and sections are removed (an item's `sessionControl.allowSkipping` is the one that applies), and the types (`ComputedContext`, `ComputedTestPart`, `ComputedSection`, `ComputedItem`) are read-only. A context a host builds by hand (in its tests) nests its sections the same way and gives each item `kind: 'item'`, `instance`, `index`, `active` and `categories`, now required: without `kind` the helpers below find no items. For flat reading, `@qti-components/test` and its `plugin-api` export `itemsInOrder(testPart)`, `sectionsInOrder(testPart)`, `activeTestPart`, `activeSection` and `activeItem`; a reader of `part.sections.flatMap(section => section.items)` calls `itemsInOrder(part)`. The plugins and controls read the tree through them. `<test-stamp>` keeps its template names, and `activeTestpart.items` now follows document order. `<test-scoring-feedback>` shows its `data-informational` text for an item in `config.infoItemCategory`, no longer for a `category` field only host data set, and nothing for such an item when `data-informational` is not set (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).
- Updated dependencies [[`7dd6bb8`](https://github.com/Citolab/qti-components/commit/7dd6bb880d29e502315b26a4d4f4d6a5b66ae567), [`25d613b`](https://github.com/Citolab/qti-components/commit/25d613b655545abcf6e884711411b6ffcfbb925c)]:
  - @qti-components/test@2.0.0-next.29
  - @qti-components/base@3.0.0-next.16

## 1.0.0-next.12

### Minor Changes

- [#384](https://github.com/Citolab/qti-components/pull/384) [`05bb7d1`](https://github.com/Citolab/qti-components/commit/05bb7d1946a166210a9000d03e74da05fa19335c) Thanks [@herrKlein](https://github.com/herrKlein)! - Item session control follows QTI 3 only (roadmap 1, T3b2b). `<test-end-attempt>`, `<test-next>`, `<test-prev>`, `qti-feedback-*`, the attempts lock and the corrections overlay read each item's `rules` instead of working the rules out themselves; the score decides nothing:

  - `computedContext` items' `done` means the item session is over (attempts used, a completed adaptive item); a right answer with attempts left keeps End Attempt enabled.
  - Next in a linear part with individual submission ends the attempt the candidate did not end and leaves the item; it waits only while `allow-skipping="false"` has no answer or `validate-responses` an invalid one, and `navigateTo` is refused the same way (`qc-test-navigation-failed`, `details: { reason, itemId }`).
  - `allow-skipping="false"` refuses only a skipped item; an invalid answer is `validate-responses`'.
  - A completed adaptive item is locked; with `show-solution` the correct response shows once the attempts are used.
  - Feedback after the last attempt follows `show-feedback` from the item's session, without showing for a moment while the context catches up.

  `@qti-components/delivery` (0.x, breaking): `ItemSession` gains a required `adaptive`, so `followItemSession` re-seeds a session whose item turns out adaptive; the `follow` and `endAttempt` vectors carry it. Host migration: "Item session control follows QTI: no "optimal" stop, linear Next ends the attempt" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

### Patch Changes

- Updated dependencies [[`05bb7d1`](https://github.com/Citolab/qti-components/commit/05bb7d1946a166210a9000d03e74da05fa19335c)]:
  - @qti-components/base@3.0.0-next.14
  - @qti-components/test@2.0.0-next.27

## 1.0.0-next.11

### Patch Changes

- [#364](https://github.com/Citolab/qti-components/pull/364) [`2efa756`](https://github.com/Citolab/qti-components/commit/2efa7567eed99e5a6f2203b9003d9387d1f206c8) Thanks [@herrKlein](https://github.com/herrKlein)! - Each item in `computedContext` carries its resolved `qti-item-session-control` as `sessionControl`: all seven attributes (`maxAttempts`, `showFeedback`, `allowReview`, `showSolution`, `allowComment`, `allowSkipping`, `validateResponses`), each from the closest level that declares it, else its QTI default. The type is `SessionControl` from `@qti-components/base`.

  Breaking: the flat `maxAttempts`, `showFeedback`, `showSolution` and `allowSkipping` on the computed item are gone; read `item.sessionControl.<name>` (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)). `allow-review`, `allow-comment` and `validate-responses` are carried, with no effect in the player yet (roadmap 1, T3).

- Updated dependencies [[`f1718a8`](https://github.com/Citolab/qti-components/commit/f1718a843fafef1e339daa4ddac38d3338f1f34e), [`2efa756`](https://github.com/Citolab/qti-components/commit/2efa7567eed99e5a6f2203b9003d9387d1f206c8)]:
  - @qti-components/test@2.0.0-next.16
  - @qti-components/base@3.0.0-next.8

## 1.0.0-next.10

### Major Changes

- [#349](https://github.com/Citolab/qti-components/pull/349) [`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4) Thanks [@herrKlein](https://github.com/herrKlein)! - New package `@qti-components/extended`: the test plugins. These move here out of `@qti-components/test`: `<test-item-link>`, `<test-section-link>`, `<test-scoring-buttons>`, `<test-scoring-feedback>`, `<test-view>`, `<test-view-toggle>`, `<test-print-context>`, `<test-print-item-variables>`, `<test-print-state>` (with `formatVariableValue`), `<test-stamp>`, `<test-bookmark>` (with `bookmarkedItems`) and text-to-speech (`<test-item-to-speech>`, the `test-tts-*` buttons, `ttsElements`). The new zoom and character-sheet plugins are here too. `@qti-components/test` keeps `<test-next>`, `<test-prev>`, `<test-end-attempt>`, `<test-container>`, `<test-navigation>` and the plugin `<test-submit>`.

  **Removed:** `<test-check-item>` (`TestCheckItem`), and with it the corrections build's `TestCheckItemCorrection`. It ended the attempt of the item on screen without the guards `<test-end-attempt>` has (attempts used, answer not valid yet) and then switched the test to the scorer view. Use `<test-end-attempt>`, and `<test-view-toggle>` where the view should change too. No surveyed host used it.

  **Breaking:** `@qti-components/test`, `@citolab/qti-components` and `@citolab/qti-components/corrections` no longer register or export these plugins, and the umbrella's CDN bundle and React types no longer contain them. The extended package is not part of the umbrella: install it next to it and import it once (`import '@qti-components/extended'`). It has `@citolab/qti-components` as a peer dependency and imports from its subpaths, so the plugins share the umbrella's single copy of the test and its contexts. It registers only its own tags, so it loads in any order next to the package root or `/corrections`. `@qti-components/extended/elements` gives the `{ tag, ctor }` pairs (`qtiExtendedElements`) for a scoped registry. Tags, attributes, parts, tokens and the state entries (`session.plugins.bookmarks`) are unchanged. Two type changes come with the move: `QtiTestPluginState` no longer declares `bookmarks`, so `pluginState(context, 'bookmarks')` is a type error now (use `bookmarkedItems(context)`); and the umbrella's React types (`@citolab/qti-components/react`) no longer list the moved tags, which come from `@qti-components/extended/react` instead. The umbrella's CDN bundle is self-contained, so the extended package needs the npm build of the umbrella: loading the CDN bundle by script tag and the plugins from npm gives two copies of the test, and the plugins never see it.

  `@qti-components/test` gains a `plugin-api` entry, and the umbrella exposes it as `@citolab/qti-components/qti-test/plugin-api`. It registers nothing: the public events and their helpers, `pluginState`, the state types and `controlStyles`, the look of the test controls. A plugin in its own package builds on it through the umbrella, with the umbrella as a peer dependency.

  Host notes: `plans/host-migration/citotestuit.md` (uses text-to-speech; item links and scoring in templates), `plans/host-migration/examenkompas.md`, `plans/host-migration/kennisnet.md`, `plans/host-migration/peilinglezen.md`.

### Patch Changes

- [#349](https://github.com/Citolab/qti-components/pull/349) [`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-show-correct-response` paints its box again. Its padding and border moved to an inner `div` (so a page's CSS reset leaves them alone), but its render still put the text straight in the shadow root, so the control showed as bare text. The text is in the `div` now, which is also `part="button"`, like the other test controls.

  It also stays "shown" after a click: it reset itself to "show" whenever the computed context was rebuilt, because it compared the active item by object identity, and the context is rebuilt on every change, including the one its own toggle causes. It compares the item's identifier now, so it switches back only when another item comes on screen.

- Updated dependencies [[`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4)]:
  - @qti-components/test@2.0.0-next.15

## 1.0.0-next.9

### Major Changes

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
  - @qti-components/graphic-associate-interaction@2.0.0-next.5
  - @qti-components/graphic-order-interaction@2.0.0-next.5
  - @qti-components/extended-text-interaction@2.0.0-next.6
  - @qti-components/base@3.0.0-next.6
  - @qti-components/choice-interaction@2.0.0-next.5
  - @qti-components/slider-interaction@2.0.0-next.6
  - @qti-components/text-entry-interaction@2.0.0-next.5
  - @qti-components/elements@2.0.0-next.7
  - @qti-components/processing@1.6.1-next.5
  - @qti-components/test@2.0.0-next.14
  - @qti-components/interactions@1.10.5-next.8
  - @qti-components/portable-custom-interaction@1.3.0-next.7
  - @qti-components/item@1.5.1-next.7

## 0.5.0-next.8

### Patch Changes

- Updated dependencies [[`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8)]:
  - @qti-components/interactions-core@3.0.0-next.6
  - @qti-components/base@3.0.0-next.5
  - @qti-components/elements@2.0.0-next.6
  - @qti-components/match-interaction@3.0.0-next.4
  - @qti-components/gap-match-interaction@1.2.1-next.4
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.6
  - @qti-components/associate-interaction@1.1.7-next.4
  - @qti-components/choice-interaction@1.2.0-next.4
  - @qti-components/extended-text-interaction@2.0.0-next.5
  - @qti-components/graphic-associate-interaction@1.1.6-next.4
  - @qti-components/graphic-order-interaction@1.2.2-next.4
  - @qti-components/hotspot-interaction@1.1.6-next.4
  - @qti-components/hottext-interaction@1.2.1-next.4
  - @qti-components/inline-choice-interaction@3.0.0-next.5
  - @qti-components/order-interaction@2.0.1-next.4
  - @qti-components/portable-custom-interaction@1.3.0-next.6
  - @qti-components/select-point-interaction@1.1.6-next.4
  - @qti-components/slider-interaction@1.1.6-next.5
  - @qti-components/text-entry-interaction@1.1.7-next.4
  - @qti-components/interactions@1.10.5-next.7
  - @qti-components/item@1.5.1-next.6
  - @qti-components/test@2.0.0-next.13

## 0.5.0-next.7

### Patch Changes

- [#307](https://github.com/Citolab/qti-components/pull/307) [`5856bfc`](https://github.com/Citolab/qti-components/commit/5856bfc3bc60075b9c19b9e3a6a77f77ac50a3cd) Thanks [@herrKlein](https://github.com/herrKlein)! - The test controls look the same on a page that uses a CSS reset, such as Tailwind's preflight.

  A reset like `*, ::before, ::after { margin: 0; padding: 0; border: 0 solid }` is a rule of the page, and a page rule beats the `:host` rules of a shadow root, whatever its layer or specificity. `test-next`, `test-prev`, `test-end-attempt`, `test-item-link`, `test-section-link`, `test-submit`, `test-check-item` and `test-bookmark` painted their padding and border on the host, so on such a page they lost both: a label against the edge of its fill, and no border.

  The look now sits on an inner element, `<span class="control" part="button">`, in the shadow tree, where the page's `*` does not reach. The host keeps only what a reset leaves alone: its display, the cursor and the radius its focus ring follows. Nothing changes on a page without a reset. The inner element is also a new part: `test-next::part(button)` repaints the control from a host stylesheet.

  `item-show-correct-response`, `item-show-candidate-correction` and `test-show-correct-response` get the same treatment: their padding is on the inner `div`.

  If a host styled the controls by their host box (a `padding` or `border` set on `test-next` itself), that moves to `::part(button)`. The `--test-button-*` slots work as before.

- Updated dependencies [[`7bb058f`](https://github.com/Citolab/qti-components/commit/7bb058ff4a4755677fda7c4a2ebdddac42767f68), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53), [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53), [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`5856bfc`](https://github.com/Citolab/qti-components/commit/5856bfc3bc60075b9c19b9e3a6a77f77ac50a3cd), [`fbfc478`](https://github.com/Citolab/qti-components/commit/fbfc4785212a7ef6e146551b10057b995f99396d), [`fbfc478`](https://github.com/Citolab/qti-components/commit/fbfc4785212a7ef6e146551b10057b995f99396d), [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320), [`85437ae`](https://github.com/Citolab/qti-components/commit/85437aef3e4febe3c8b1540485bdbfc6f2bc9540)]:
  - @qti-components/processing@1.6.1-next.4
  - @qti-components/base@3.0.0-next.4
  - @qti-components/elements@2.0.0-next.5
  - @qti-components/test@2.0.0-next.12
  - @qti-components/inline-choice-interaction@3.0.0-next.4
  - @qti-components/interactions-core@2.2.0-next.5
  - @qti-components/item@1.5.1-next.5
  - @qti-components/interactions@1.10.5-next.6

## 0.5.0-next.6

### Minor Changes

- [#339](https://github.com/Citolab/qti-components/pull/339) [`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-show-correct-response>` is supported again (no longer deprecated) and is now a real button: it has the `button` role, takes focus, and toggles on a click anywhere on it and on Enter or Space. Before, only a click on its inner text worked.

### Patch Changes

- Updated dependencies [[`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6), [`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6)]:
  - @qti-components/inline-choice-interaction@3.0.0-next.3
  - @qti-components/base@3.0.0-next.3
  - @qti-components/test@2.0.0-next.11
  - @qti-components/interactions@1.10.5-next.5
  - @qti-components/associate-interaction@1.1.7-next.3
  - @qti-components/choice-interaction@1.2.0-next.3
  - @qti-components/interactions-core@2.2.0-next.4
  - @qti-components/extended-text-interaction@2.0.0-next.4
  - @qti-components/gap-match-interaction@1.2.1-next.3
  - @qti-components/graphic-associate-interaction@1.1.6-next.3
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.5
  - @qti-components/graphic-order-interaction@1.2.2-next.3
  - @qti-components/hotspot-interaction@1.1.6-next.3
  - @qti-components/hottext-interaction@1.2.1-next.3
  - @qti-components/match-interaction@2.1.0-next.3
  - @qti-components/order-interaction@2.0.1-next.3
  - @qti-components/portable-custom-interaction@1.3.0-next.5
  - @qti-components/select-point-interaction@1.1.6-next.3
  - @qti-components/slider-interaction@1.1.6-next.4
  - @qti-components/text-entry-interaction@1.1.7-next.3
  - @qti-components/elements@1.10.0-next.4
  - @qti-components/item@1.5.1-next.4
  - @qti-components/processing@1.6.1-next.3

## 0.5.0-next.5

### Minor Changes

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - Compact chips and boxed choices, and the extended-text badge on the end side.

  - **Chips** (order, match, associate) and **choices drawn as boxes** (`qti-input-control-hidden`) have a compact box: `--qti-drag-padding` is ¾ by 1½ spacing units (6px × 12px, was 8px × 0.8em), with the field line height, so they are 38px tall instead of 48px. A boxed choice reads it through the new `--qti-choice-box-padding`. Drops follow the chip they are sized from. Gap-match chips keep their inline-field box; choices with a radio or checkbox are unchanged.
  - **Extended text** reserves the correction gutter at the end of the line instead of the start, and the badge sits there, top end corner. An ungraded answer no longer starts indented by the badge's room.

  Six Kennisnet VRT baselines are regenerated: the four match items and the two order items, whose chips and drops get smaller. The open question is unchanged: that suite does not grade it.

### Patch Changes

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - One focus ring, on everything you can pick, and a tabular match you can answer from the keyboard.

  - **The ring shows when you pick with the mouse too.** Choices (on the radio or checkbox, or round the box for `qti-input-control-hidden`), hottext, hotspots, graphic order and associate hotspots, select-point points, an inline choice's trigger, the slider and a tabular match cell ring on `:focus`, not only `:focus-visible`. Chips and drops too, except a lifted chip's placeholder. A gap in gap match swaps its dashed edge for the solid ring while it has focus; before, a gap reached with Tab, or by a keyboard drag, showed no focus at all.
  - **Slider:** the ring goes round the knob.
  - **Hottext** has a pointer cursor in every variant.
  - **Tabular match** (`qti-match-tabular`): each cell's radio or checkbox is a real input, visually hidden over the cell, instead of `hidden`. It takes Tab focus; the arrow keys move within a row and Space toggles a checkbox, natively. Before, the grid could not be answered from a keyboard at all. The cell rings inside its edge. The row and column header cells leave the tab order (`tabindex="-1"`).
  - **Corrections:** `qti-simple-choice` registered by the corrections package had a focusable inner control (`tabindex="0"`), so every choice took two Tab presses. One now.

- Updated dependencies [[`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd)]:
  - @qti-components/interactions-core@2.2.0-next.3
  - @qti-components/match-interaction@2.1.0-next.2
  - @qti-components/select-point-interaction@1.1.6-next.2
  - @qti-components/test@2.0.0-next.9
  - @qti-components/choice-interaction@1.2.0-next.2
  - @qti-components/associate-interaction@1.1.7-next.2
  - @qti-components/extended-text-interaction@2.0.0-next.3
  - @qti-components/gap-match-interaction@1.2.1-next.2
  - @qti-components/graphic-associate-interaction@1.1.6-next.2
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.4
  - @qti-components/graphic-order-interaction@1.2.2-next.2
  - @qti-components/hotspot-interaction@1.1.6-next.2
  - @qti-components/hottext-interaction@1.2.1-next.2
  - @qti-components/inline-choice-interaction@2.0.2-next.2
  - @qti-components/order-interaction@2.0.1-next.2
  - @qti-components/portable-custom-interaction@1.3.0-next.4
  - @qti-components/slider-interaction@1.1.6-next.3
  - @qti-components/text-entry-interaction@1.1.7-next.2
  - @qti-components/interactions@1.10.5-next.4

## 0.4.1-next.4

### Patch Changes

- Updated dependencies [[`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a), [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a)]:
  - @qti-components/portable-custom-interaction@1.3.0-next.2
  - @qti-components/base@2.5.0-next.2
  - @qti-components/elements@1.10.0-next.3
  - @qti-components/processing@1.6.1-next.2
  - @qti-components/interactions@1.10.5-next.3
  - @qti-components/item@1.5.1-next.3
  - @qti-components/test@2.0.0-next.6

## 0.4.1-next.3

### Patch Changes

- Updated dependencies [[`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd)]:
  - @qti-components/base@2.5.0-next.1
  - @qti-components/test@2.0.0-next.5
  - @qti-components/associate-interaction@1.1.7-next.1
  - @qti-components/choice-interaction@1.1.6-next.1
  - @qti-components/interactions-core@2.1.4-next.1
  - @qti-components/extended-text-interaction@2.0.0-next.2
  - @qti-components/gap-match-interaction@1.2.1-next.1
  - @qti-components/graphic-associate-interaction@1.1.6-next.1
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.2
  - @qti-components/graphic-order-interaction@1.2.2-next.1
  - @qti-components/hotspot-interaction@1.1.6-next.1
  - @qti-components/hottext-interaction@1.2.1-next.1
  - @qti-components/inline-choice-interaction@2.0.2-next.1
  - @qti-components/match-interaction@2.0.1-next.1
  - @qti-components/order-interaction@2.0.1-next.1
  - @qti-components/portable-custom-interaction@1.2.1-next.1
  - @qti-components/select-point-interaction@1.1.6-next.1
  - @qti-components/slider-interaction@1.1.6-next.2
  - @qti-components/text-entry-interaction@1.1.7-next.1
  - @qti-components/elements@1.10.0-next.2
  - @qti-components/interactions@1.10.5-next.2
  - @qti-components/item@1.5.1-next.2
  - @qti-components/processing@1.6.1-next.1

## 0.4.1-next.2

### Patch Changes

- Updated dependencies [[`c585b34`](https://github.com/Citolab/qti-components/commit/c585b346a510c533ae253c22335f7d6f578dda42)]:
  - @qti-components/test@2.0.0-next.4

## 0.4.1-next.1

### Patch Changes

- Updated dependencies [[`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7)]:
  - @qti-components/test@1.10.0-next.1
  - @qti-components/base@2.4.1-next.0
  - @qti-components/associate-interaction@1.1.7-next.0
  - @qti-components/choice-interaction@1.1.6-next.0
  - @qti-components/interactions-core@2.1.4-next.0
  - @qti-components/extended-text-interaction@2.0.0-next.1
  - @qti-components/gap-match-interaction@1.2.1-next.0
  - @qti-components/graphic-associate-interaction@1.1.6-next.0
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.1
  - @qti-components/graphic-order-interaction@1.2.2-next.0
  - @qti-components/hotspot-interaction@1.1.6-next.0
  - @qti-components/hottext-interaction@1.2.1-next.0
  - @qti-components/inline-choice-interaction@2.0.2-next.0
  - @qti-components/match-interaction@2.0.1-next.0
  - @qti-components/order-interaction@2.0.1-next.0
  - @qti-components/portable-custom-interaction@1.2.1-next.0
  - @qti-components/select-point-interaction@1.1.6-next.0
  - @qti-components/slider-interaction@1.1.6-next.1
  - @qti-components/text-entry-interaction@1.1.7-next.0
  - @qti-components/elements@1.10.0-next.1
  - @qti-components/interactions@1.10.5-next.1
  - @qti-components/item@1.5.1-next.1
  - @qti-components/processing@1.6.1-next.0

## 0.4.1-next.0

### Patch Changes

- Updated dependencies [[`8984eab`](https://github.com/Citolab/qti-components/commit/8984eab2eacc6b7d7a9b9454c3c21334cb18dfc3), [`4476095`](https://github.com/Citolab/qti-components/commit/4476095f7cb1939ce780980f3a7a3317fc86c5c0), [`b1ea89b`](https://github.com/Citolab/qti-components/commit/b1ea89b72109f8acc7f73b88fce920cb453c21a3), [`b1ea89b`](https://github.com/Citolab/qti-components/commit/b1ea89b72109f8acc7f73b88fce920cb453c21a3), [`0fb1914`](https://github.com/Citolab/qti-components/commit/0fb19146d8015e6b76a576671adea0d92051d891)]:
  - @qti-components/extended-text-interaction@2.0.0-next.0
  - @qti-components/graphic-gap-match-interaction@1.1.6-next.0
  - @qti-components/test@1.10.0-next.0
  - @qti-components/elements@1.10.0-next.0
  - @qti-components/slider-interaction@1.1.6-next.0
  - @qti-components/interactions@1.10.5-next.0
  - @qti-components/item@1.5.1-next.0

## 0.4.0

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

- Updated dependencies [[`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`f08846d`](https://github.com/Citolab/qti-components/commit/f08846d28d4df75bcce80ea443b3c2662f4a7d9b), [`ef9793e`](https://github.com/Citolab/qti-components/commit/ef9793ef56ae950989e6d8e1e5b35d2ea3c64606), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`89727fa`](https://github.com/Citolab/qti-components/commit/89727fa0f9113fbd68ef46bf06a3c8839367c205), [`aee42e6`](https://github.com/Citolab/qti-components/commit/aee42e664e5c2dce5630cce0493118bff8655e7c), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54)]:
  - @qti-components/processing@1.6.0
  - @qti-components/base@2.3.0
  - @qti-components/elements@1.8.0
  - @qti-components/interactions-core@2.1.3
  - @qti-components/test@1.7.0
  - @qti-components/graphic-order-interaction@1.2.1
  - @qti-components/item@1.5.0

## 0.3.0

### Minor Changes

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

- Updated dependencies [[`bad7a8a`](https://github.com/Citolab/qti-components/commit/bad7a8a052c009d80c343e828bee99df363c739b), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`0173d1d`](https://github.com/Citolab/qti-components/commit/0173d1d93e6e780d97cf5c1412fad89cccf6743c)]:
  - @qti-components/interactions-core@2.1.1
  - @qti-components/test@1.6.0
  - @qti-components/base@2.2.0
  - @qti-components/elements@1.7.0
  - @qti-components/processing@1.4.1
