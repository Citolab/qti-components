# @qti-components/graphic-gap-match-interaction

## 2.0.0-next.13

### Minor Changes

- [#627](https://github.com/Citolab/qti-components/pull/627) [`4b7812c`](https://github.com/Citolab/qti-components/commit/4b7812c5801c3b194248f27dfc468c50bc3929b1) Thanks [@herrKlein](https://github.com/herrKlein)! - An empty answer is valid unless the item sets a minimum, as QTI says, so `validate-responses="true"` no longer keeps `<test-end-attempt>` disabled on it. This changes text entry, gap match, graphic gap match, associate, upload, custom interactions and PCIs. To refuse an unanswered item, use `allow-skipping="false"`.

  - `min-associations` is 0 by default on gap match, graphic gap match and associate (it was 1).
  - A `qti-match-tabular` follows `min-associations` and `max-associations` instead of asking for one answer per row. QTI's default maximum is 1, so a table with more rows to answer sets `max-associations`.
  - Once loaded, a PCI is invalid only while its `checkValidity()` gives false, now also before the first answer; undefined is no verdict. While it is still loading, an empty response is invalid.
  - `isDefaultResponse` is true for a multiple response that was given and emptied, so `allow-skipping="false"` refuses it.

  What hosts do: [upgrades](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/upgrades.md), and per host [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

### Patch Changes

- Updated dependencies [[`4b7812c`](https://github.com/Citolab/qti-components/commit/4b7812c5801c3b194248f27dfc468c50bc3929b1)]:
  - @qti-components/base@3.0.0-next.41
  - @qti-components/interactions-core@3.0.0-next.21

## 2.0.0-next.12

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
  - @qti-components/utilities@2.0.0-next.2
  - @qti-components/interactions-core@3.0.0-next.18

## 2.0.0-next.11

### Patch Changes

- [#604](https://github.com/Citolab/qti-components/pull/604) [`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248) Thanks [@herrKlein](https://github.com/herrKlein)! - Docs: each interaction's description now opens with the summary from the QTI implementation guide and ends with a link to its section there ("QTI: [3.2.2 Choice Interaction](…)"). No behaviour changes.
- Updated dependencies [[`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248)]:
  - @qti-components/interactions-core@3.0.0-next.17

## 2.0.0-next.10

### Patch Changes

- [#485](https://github.com/Citolab/qti-components/pull/485) [`01e6fef`](https://github.com/Citolab/qti-components/commit/01e6fef259f5482e8cb954053ef1169b1abb42fe) Thanks [@herrKlein](https://github.com/herrKlein)! - The custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`), list every attribute an element handles. No behaviour changes, except that `<qti-template-processing>` no longer logs a `template` attribute, which QTI does not define there.

  - `<qti-associate-interaction>`, `<qti-graphic-gap-match-interaction>` and `<qti-order-interaction>` list the attributes they inherit (`response-identifier`, `disabled`, `readonly`, `name` and the rest); the analyzer missed them because the mixin chain went through a `const`.
  - Attributes read with `getAttribute` are documented with `@attr`: `identifier` on `<qti-variable>`, `<qti-correct>` and the `qti-set-*` rules, `include-lower-bound` and `include-upper-bound` on `<qti-equal>`, `figures` on `<qti-equal-rounded>`, `field-identifier` on `<qti-field-value>`, `definition` on `<qti-custom-operator>`, `href` on `<qti-stylesheet>`, `template` on `<qti-response-processing>`, `width` and `height` on `<qti-custom-interaction>`, `title` on `<qti-assessment-section>`, and `section-identifier`, `include-category`, `exclude-category` (plus `variable-identifier` and `weight-identifier`) on `<qti-number-selected>`, `<qti-number-presented>` and `<qti-test-variables>`.

## 2.0.0-next.9

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/base@3.0.0-next.24
  - @qti-components/interactions-core@3.0.0-next.10
  - @qti-components/utilities@2.0.0-next.0

## 2.0.0-next.8

### Patch Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

- Updated dependencies [[`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8)]:
  - @qti-components/base@3.0.0-next.23
  - @qti-components/interactions-core@3.0.0-next.8

## 2.0.0-next.7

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

- [#347](https://github.com/Citolab/qti-components/pull/347) [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa) Thanks [@herrKlein](https://github.com/herrKlein)! - Drag and drop: two internals cleaned up.

  - The legacy drag-drop mixins (`DragDropInteractionMixin`, `drag-drop-api`, under
    `mixins/drag-drop/`) are removed. They were deprecated and no interaction used them; use
    `DragDropSlottedMixin` or `DragDropSlottedSortableMixin` from `mixins/drag-drop-observables`.
  - The attribute that marks a draggable chip is `data-draggable="true"`, was `qti-draggable` (`qti-`
    is 1EdTech's prefix). It is internal plumbing, not a styling hook: style chips with `:state(chip)`
    and `::part(chip)`. A selector passed to a drag-drop mixin that names the old attribute must use
    the new one.

- Updated dependencies [[`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa)]:
  - @qti-components/interactions-core@3.0.0-next.7
  - @qti-components/base@3.0.0-next.6

## 1.1.6-next.6

### Patch Changes

- [#345](https://github.com/Citolab/qti-components/pull/345) [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8) Thanks [@herrKlein](https://github.com/herrKlein)! - A match interaction without `max-associations` now allows one association, QTI's default (information model §5.89), instead of any number; a second association is reported with the default max-selections message (refused only where the host sets `disableAfterMaxReached`). Without `min-associations` it requires none, also QTI's default, instead of one. Items that leave `max-associations` out and expect several pairs need `max-associations="0"` (unlimited) or their real limit. Conformance: Q13-L2-D110. Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/citotestuit.md`. Each drag-and-drop interaction now declares its own QTI default: the shared mixin's `max-associations` is a plain property (0), and gap match and graphic gap match set 1 themselves instead of the mixin checking their tag names; their behaviour is unchanged.
- Updated dependencies [[`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8)]:
  - @qti-components/interactions-core@3.0.0-next.6
  - @qti-components/base@3.0.0-next.5

## 1.1.6-next.5

### Patch Changes

- Updated dependencies [[`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6)]:
  - @qti-components/base@3.0.0-next.3
  - @qti-components/interactions-core@2.2.0-next.4

## 1.1.6-next.4

### Patch Changes

- Updated dependencies [[`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd)]:
  - @qti-components/interactions-core@2.2.0-next.3

## 1.1.6-next.3

### Patch Changes

- [#305](https://github.com/Citolab/qti-components/pull/305) [`f700c5d`](https://github.com/Citolab/qti-components/commit/f700c5d4d0acd4219797211b1078c539fa43c62c) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Graphic gap match: when the graphic is drawn narrower than its declared width, the drop areas and the gap images now scale with it. The measured chip size no longer acts as each hotspot's minimum size (a hotspot's box is its `coords`), gap images scale by the graphic's factor (`--qti-graphic-scale`) in the bank and in the hotspot, and the drag clone accounts for that zoom so a drop lands where it is aimed.
- Updated dependencies [[`f700c5d`](https://github.com/Citolab/qti-components/commit/f700c5d4d0acd4219797211b1078c539fa43c62c)]:
  - @qti-components/interactions-core@2.1.4-next.2

## 1.1.6-next.2

### Patch Changes

- Updated dependencies [[`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd)]:
  - @qti-components/base@2.5.0-next.1
  - @qti-components/interactions-core@2.1.4-next.1

## 1.1.6-next.1

### Patch Changes

- Updated dependencies [[`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7)]:
  - @qti-components/base@2.4.1-next.0
  - @qti-components/interactions-core@2.1.4-next.0

## 1.1.6-next.0

### Patch Changes

- [#283](https://github.com/Citolab/qti-components/pull/283) [`4476095`](https://github.com/Citolab/qti-components/commit/4476095f7cb1939ce780980f3a7a3317fc86c5c0) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Make `qti-graphic-gap-match-interaction` fit its container, with its drop areas scaling along — as `qti-hotspot-interaction` already does.

  **The graphic overflowed, and its drop areas could not follow it.** An item declares the graphic at the size its `coords` were authored in — often a full-resolution picture, `width="1600"`. The interaction rendered it at exactly that size, so in a two-column layout or on a phone it ran far past its column. Capping the picture alone would not have helped: the drop areas were written as pixel offsets (`left: 79px`), so a narrower picture would have left them on the wrong part of it.

  The drop areas are now placed with `positionShapes`, the helper the hotspot interaction uses: percentages of the graphic's declared size, inside a slot that is exactly the graphic's box. The graphic takes `max-width: 100%; height: auto` and keeps the aspect ratio its width/height attributes declare (pinned as `aspect-ratio`, because an `<object>` derives none from its attributes and an `<img>` defers to its bitmap's). It never upscales. `ellipse` and `poly` drop areas, which the pixel code skipped, are positioned too.

  The theme restates the fluid sizing for the graphic (a direct child of the interaction), because `reset.css` gives every picture inside an interaction `max-width: none`, which outranks the component's `::slotted()` rule. A draggable's own picture is untouched and keeps the same size in the bank and in its drop area.

  With `qti-choices-left` / `qti-choices-right` the image slot is now capped at 75% instead of forced to it, so it stays the graphic's box.

  Not covered: a drop area still grows to fit the largest draggable (`--qti-dropzone-min-*`), so on a heavily scaled graphic a small drop area can be larger than its authored shape. `qti-hotspot-interaction` has the same `reset.css` override issue and is left for a separate change.
