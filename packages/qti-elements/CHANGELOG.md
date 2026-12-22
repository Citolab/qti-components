# @qti-components/elements

## 2.0.0-next.30

### Minor Changes

- [#631](https://github.com/Citolab/qti-components/pull/631) [`d4c0480`](https://github.com/Citolab/qti-components/commit/d4c04800183b63c95e4b77a848b404ac220f4290) Thanks [@herrKlein](https://github.com/herrKlein)! - Four item fields in `<test-stamp>` and `computedContext`, so a host keeps no list of its own: `changed` (an answer changed since the last ended attempt) and `graded` (an externally scored item got its `SCORE` through `setOutcomes`) are new and saved in `state`; `externalScored` and `completionStatus` were there and are now host API. `<test-scoring-buttons>` gives `graded` to its template. Next in a linear part and a time limit now also score an answer that was changed before the state was restored.

  Host notes: `plans/host-migration/kennisnet.md` and `plans/host-migration/qti-player.md` → "Four item fields replace the lists you keep".

### Patch Changes

- Updated dependencies [[`d4c0480`](https://github.com/Citolab/qti-components/commit/d4c04800183b63c95e4b77a848b404ac220f4290)]:
  - @qti-components/base@3.0.0-next.42

## 2.0.0-next.29

### Minor Changes

- [#627](https://github.com/Citolab/qti-components/pull/627) [`4b7812c`](https://github.com/Citolab/qti-components/commit/4b7812c5801c3b194248f27dfc468c50bc3929b1) Thanks [@herrKlein](https://github.com/herrKlein)! - An empty answer is valid unless the item sets a minimum, as QTI says, so `validate-responses="true"` no longer keeps `<test-end-attempt>` disabled on it. This changes text entry, gap match, graphic gap match, associate, upload, custom interactions and PCIs. To refuse an unanswered item, use `allow-skipping="false"`.

  - `min-associations` is 0 by default on gap match, graphic gap match and associate (it was 1).
  - A `qti-match-tabular` follows `min-associations` and `max-associations` instead of asking for one answer per row. QTI's default maximum is 1, so a table with more rows to answer sets `max-associations`.
  - Once loaded, a PCI is invalid only while its `checkValidity()` gives false, now also before the first answer; undefined is no verdict. While it is still loading, an empty response is invalid.
  - `isDefaultResponse` is true for a multiple response that was given and emptied, so `allow-skipping="false"` refuses it.

  What hosts do: [upgrades](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/upgrades.md), and per host [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

### Patch Changes

- [#628](https://github.com/Citolab/qti-components/pull/628) [`3be76e9`](https://github.com/Citolab/qti-components/commit/3be76e968da1b9d09cb83f094c49d1ab72af088b) Thanks [@herrKlein](https://github.com/herrKlein)! - An unanswered PCI no longer passes validation while its module is still loading. Until the PCI has loaded, an empty response is invalid and a response that is already there is valid; from then on its `checkValidity()` decides. A PCI that fails to load does not keep the item invalid.
- Updated dependencies [[`4b7812c`](https://github.com/Citolab/qti-components/commit/4b7812c5801c3b194248f27dfc468c50bc3929b1)]:
  - @qti-components/base@3.0.0-next.41

## 2.0.0-next.28

### Patch Changes

- [#626](https://github.com/Citolab/qti-components/pull/626) [`a59a5d8`](https://github.com/Citolab/qti-components/commit/a59a5d83a7ce04a13486eed5ac86252c6f0d68bb) Thanks [@herrKlein](https://github.com/herrKlein)! - An attempt that closes the item no longer shows a validation message. With `max-attempts="1"` and an invalid answer (`validate-responses="false"`, QTI's default), End Attempt showed "Please select at least 1 option." under an item the candidate could no longer change. The item now reports its validity after the attempt is processed, and only when it is still open; the same goes for an adaptive item that is completed and for `qti-end-attempt-interaction`. An interaction that becomes disabled takes away the message it was showing. With attempts left the message shows as before, and whether the attempt counts has not changed. Host notes: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [Peiling Lezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).
- Updated dependencies [[`a59a5d8`](https://github.com/Citolab/qti-components/commit/a59a5d83a7ce04a13486eed5ac86252c6f0d68bb)]:
  - @qti-components/base@3.0.0-next.40

## 2.0.0-next.27

### Minor Changes

- [#624](https://github.com/Citolab/qti-components/pull/624) [`6fcdfae`](https://github.com/Citolab/qti-components/commit/6fcdfaef0201bd91c7b7a4762c3c97dc5824670e) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-modal-feedback` opens its dialog only right after response processing. When the candidate comes back to the question, or a saved state is restored, feedback that still applies shows inline below the question, without a dialog to close; before, the dialog opened over the question on every visit. The next attempt opens the dialog again. `qc-item-feedback-show` and `qc-item-feedback-hidden` are unchanged.

  Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/qti-player.md` → "Modal feedback shows inline when the candidate comes back".

## 2.0.0-next.26

### Patch Changes

- [#621](https://github.com/Citolab/qti-components/pull/621) [`1d04bcb`](https://github.com/Citolab/qti-components/commit/1d04bcbe6858bc3e6cb99cca8ca8b48fe2484a9d) Thanks [@herrKlein](https://github.com/herrKlein)! - `qc-item-feedback-hidden` now also comes for feedback the host took over (it cancelled `qc-item-feedback-show`), when that feedback no longer applies: its condition turned false, also after a reset. A host that shows feedback in its own place adds it on show and removes it on hidden, and no longer has to rebuild the condition itself. Not sent when the item leaves the page: clear on `qc-test-navigation-started`. A repeat attempt with the same outcome still sends neither.

  Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/qti-player.md` → "Feedback you took over is hidden too".

- Updated dependencies [[`1d04bcb`](https://github.com/Citolab/qti-components/commit/1d04bcbe6858bc3e6cb99cca8ca8b48fe2484a9d)]:
  - @qti-components/base@3.0.0-next.39

## 2.0.0-next.25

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

## 2.0.0-next.24

### Minor Changes

- [#607](https://github.com/Citolab/qti-components/pull/607) [`7ad1770`](https://github.com/Citolab/qti-components/commit/7ad177082cf470e5742759e947bf478696a5f3bc) Thanks [@herrKlein](https://github.com/herrKlein)! - `<qti-item>` has the shape of `<qti-test>`: `src` and `xml` (which wins) load the item into the `item-container` inside it; `state` and `qc-item-state-changed` save and resume it, with the shuffle seed; `endAttempt()`, `reset()`, `getOutcome()`, `item`, `disabled` and `readonly` on `<qti-item>`; `qc-item-transform`, `qc-item-loaded` and `qc-item-load-failed`. The item sends `qc-item-loaded` and `qc-item-state-changed` itself, so they reach `<qti-test>` too. `<qti-item>` handles `qc-item-set-outcomes` from a plugin beside the item, `qc-item-end-attempt` and `qc-item-switch-view`; the corrections' `<qti-item>` handles `qc-item-show-correct-response` (`{ show, mode? }`) and `qc-item-show-candidate-correction`.

  Breaking, with no alias: `item-url`, `itemURL` and `itemXML` on `item-container` are removed (use `src` / `xml` on `<qti-item>`); the internal requests `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction` and `item-switch-correct-response-mode` are removed; `QtiTestStateItem` is `QtiItemState` from `@qti-components/base`; `ItemTransformDetail` moves from `@qti-components/test` to `@qti-components/elements`. Host-migration entries: `plans/host-migration/{citotestuit,kennisnet,examenkompas,peilinglezen,qti-player,qti-editor}.md` → "`<qti-item>` has the shape of `<qti-test>`" and "`QtiTestStateItem` is `QtiItemState`". QTI-Editor's item preview sets `itemXML` and must move to `xml` on `<qti-item>`.

### Patch Changes

- Updated dependencies [[`7ad1770`](https://github.com/Citolab/qti-components/commit/7ad177082cf470e5742759e947bf478696a5f3bc)]:
  - @qti-components/base@3.0.0-next.36

## 2.0.0-next.23

### Major Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - The feedback and rubric events have their final names ([#603](https://github.com/Citolab/qti-components/issues/603)): `qc-item-feedback-show`, `qc-item-feedback-hidden` and `qc-item-rubric-place`. The prerelease names `qc-feedback-show`, `qc-feedback-hide` and `qc-item-rubric-placement`, and the `cito-*` names, are sent too until 11; cancelling works under each name.

  **Breaking** for hosts on a 10.0 prerelease: `qc-item-feedback-hidden` (and so `qc-feedback-hide`) comes after the feedback is hidden and cannot be cancelled, it also comes when the candidate closes a modal, and `detail.itemIdentifier` is now `detail.item`. Subclasses of `QtiFeedback` override `feedbackHidden()` instead of `feedbackHiding()`.

  Host migration: `plans/host-migration/qti-player.md` and `plans/host-migration/kennisnet.md`.

### Patch Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-modal-feedback` the candidate closed no longer opens again when they change their answer. It shows again after their next attempt.

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - Types: `qc-test-loaded`, `qc-item-rendered` and `qc-item-stimulus-place` are in the published event maps ([#600](https://github.com/Citolab/qti-components/issues/600)). `PublicEventMap['qc-test-loaded']`, `PublicItemEventMap['qc-item-rendered']` and `addEventListener('qc-test-loaded', event => event.detail.title)` now type-check in a project that installs `@citolab/qti-components`; a `declare global` of your own for these events can go.
- Updated dependencies [[`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703), [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703), [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703)]:
  - @qti-components/base@3.0.0-next.35

## 2.0.0-next.22

### Patch Changes

- [#604](https://github.com/Citolab/qti-components/pull/604) [`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248) Thanks [@herrKlein](https://github.com/herrKlein)! - Docs: every QTI 3 attribute of an element we register is now described in the custom-elements manifest (`@citolab/qti-components/custom-elements.json`), so in editor hovers and the support matrix: what the element does with it, or `Not implemented.` and what QTI means by it. Among them: `autostart`, `loop`, `min-plays` and `max-plays` on `qti-media-interaction`, `orientation`, `reverse` and `step-label` on `qti-slider-interaction`, `type` on `qti-upload-interaction`, and `match-group`, `template-identifier` and `show-hide` on the choice elements, which are not implemented; `shape`, `coords` and `match-max` on the hotspots, and `shuffle` on `qti-associate-interaction` (applied by the transform), which are. `qti-simple-choice` no longer documents `template-identifier` and `show-hide` as working. No behaviour changes.

## 2.0.0-next.21

### Minor Changes

- [#593](https://github.com/Citolab/qti-components/pull/593) [`6361661`](https://github.com/Citolab/qti-components/commit/63616619b60b0c1f36014b8bc9774e79a4c3e935) Thanks [@herrKlein](https://github.com/herrKlein)! - Look: an item no longer shows its `qti-catalog-info`. The catalog's support content (glossary cards, simplified texts) appeared as plain text below the item body; it is now hidden, as it already was in a stimulus, until catalogs are supported ([#592](https://github.com/Citolab/qti-components/issues/592)).

## 2.0.0-next.20

### Minor Changes

- [#577](https://github.com/Citolab/qti-components/pull/577) [`f7f5bd2`](https://github.com/Citolab/qti-components/commit/f7f5bd2ab590319e71daae266695958a6a68fa26) Thanks [@herrKlein](https://github.com/herrKlein)! - New hook `qc-item-stimulus-place` ([#573](https://github.com/Citolab/qti-components/issues/573)): before a `qti-assessment-stimulus-ref` loads its text, it sends this cancelable event, `detail` `{ identifier, href, element, item }` (`item` is the item's identifier, `href` the URL that would be loaded). Cancel it and place the text yourself, for example in a column beside the questions, once per `href`, with `detail.element.updateStimulusRef(target)`; nothing of ours then loads it, and a test does not wait for it. Not cancelled, the text goes where it did before. It replaces listening to the internal `qti-assessment-stimulus-ref-connected`, which is still sent until 11. Host notes: [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md).

## 2.0.0-next.19

### Minor Changes

- [#556](https://github.com/Citolab/qti-components/pull/556) [`f82cfa6`](https://github.com/Citolab/qti-components/commit/f82cfa6e7dc1ad10682bf1e365df22fa48dab44e) Thanks [@herrKlein](https://github.com/herrKlein)! - New `qc-item-attempt-ended` event: sent on the item after every counted attempt, once its outcomes are final, however the attempt ended (`<test-end-attempt>`, an end-attempt interaction, `processResponse()`, Next in a linear part, `submit()` of a simultaneous part). `detail` is `{ item, numAttempts, completionStatus }`. Not sent for a run that does not count or for `setOutcomes()`, and an unrendered item of a simultaneous part gets none (use `qc-test-part-submitted`). See the host migration note for adaptive items in `plans/host-migration/citotestuit.md`.

### Patch Changes

- Updated dependencies [[`79dd6d0`](https://github.com/Citolab/qti-components/commit/79dd6d08ff39c5fadcf59192761fe0ca1a1c0eb7)]:
  - @qti-components/base@3.0.0-next.32

## 2.0.0-next.18

### Patch Changes

- [#528](https://github.com/Citolab/qti-components/pull/528) [`31b5648`](https://github.com/Citolab/qti-components/commit/31b56489048c0087379ab6c01c4b8cbb2b75758b) Thanks [@herrKlein](https://github.com/herrKlein)! - Every exported name `plans/host-api.md` does not list is tagged `@internal` (roadmap 5, phase 10); nothing changes at runtime, and the published `.d.ts` keeps them: the tag says a host cannot rely on them.

  - `@internal`: the Lit context objects `computedContext`, `configContext`, `qtiContext`, `sessionContext` and `testContext` (a host sets the contexts through the properties of the same name); `getItemByUri`; `dispatchPublic`, `listenPublic`, `PUBLIC_EVENTS`, `pluginState` and `controlStyles` from the plugin API, and the item events' `dispatchPublic` / `listenPublic`.
  - `@qti-components/test` now also exports the details of its public events, `NavigationTarget`, `NavigationFailure` and `StateRefusal`, with `PublicEventMap` and `PublicEventName`. Until now only the plugin API did.
  - `ModuleResolutionConfig` stays public: CitoTestUit imports it for `configurePci`.
  - The mixins QTI-Editor builds on and each interaction's `/styles` entry stay public where they are.

  Host-migration entries: `plans/host-migration/qti-player.md` (`test-color-scheme` and the plugin API).

- Updated dependencies [[`31b5648`](https://github.com/Citolab/qti-components/commit/31b56489048c0087379ab6c01c4b8cbb2b75758b)]:
  - @qti-components/base@3.0.0-next.31
  - @qti-components/transformers@2.0.0-next.9

## 2.0.0-next.17

### Minor Changes

- [#492](https://github.com/Citolab/qti-components/pull/492) [`8e9f455`](https://github.com/Citolab/qti-components/commit/8e9f455aff6536b1721e40c4fac1d0b741ba7baa) Thanks [@herrKlein](https://github.com/herrKlein)! - In a test part with `submission-mode="simultaneous"` the results of the background response processing are held until the part is submitted (QTI 3 info model §2.8.2): before `submit()` or time-up an item's outcomes, a `qti-printed-variable` and the test's outcomes keep their values, and no `qc-item-outcomes-changed` is sent. The held outcomes are kept per item in the state, `QtiTestStateItem.pendingOutcomes` and `ItemDeliveryState.pendingOutcomes` (new, optional), so a resumed part still scores the items not opened again; `submit()` and time-up apply them before `numAttempts`, `completionStatus` and the test's outcome processing. `qti-response-processing`'s `processResponse({ numAttempts, endsAttempt: false })` returns the outcomes instead of sending `qc-item-set-outcomes`. A host that reads scores from a saved state must save it after `submit()`. Host migration: the "A simultaneous part holds its scores until it is submitted" entries in [CitoTestUit](plans/host-migration/citotestuit.md), [Examenkompas](plans/host-migration/examenkompas.md), [Kennisnet](plans/host-migration/kennisnet.md), [PeilingLezen](plans/host-migration/peilinglezen.md) and [qti-player](plans/host-migration/qti-player.md). Decision: `plans/qti-decisions.md` Q-3.

### Patch Changes

- Updated dependencies [[`8310fad`](https://github.com/Citolab/qti-components/commit/8310fad36e8058c5a0c9ba2b250e8de9c5a0111b)]:
  - @qti-components/base@3.0.0-next.28

## 2.0.0-next.16

### Patch Changes

- [#485](https://github.com/Citolab/qti-components/pull/485) [`01e6fef`](https://github.com/Citolab/qti-components/commit/01e6fef259f5482e8cb954053ef1169b1abb42fe) Thanks [@herrKlein](https://github.com/herrKlein)! - The custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`), list every attribute an element handles. No behaviour changes, except that `<qti-template-processing>` no longer logs a `template` attribute, which QTI does not define there.

  - `<qti-associate-interaction>`, `<qti-graphic-gap-match-interaction>` and `<qti-order-interaction>` list the attributes they inherit (`response-identifier`, `disabled`, `readonly`, `name` and the rest); the analyzer missed them because the mixin chain went through a `const`.
  - Attributes read with `getAttribute` are documented with `@attr`: `identifier` on `<qti-variable>`, `<qti-correct>` and the `qti-set-*` rules, `include-lower-bound` and `include-upper-bound` on `<qti-equal>`, `figures` on `<qti-equal-rounded>`, `field-identifier` on `<qti-field-value>`, `definition` on `<qti-custom-operator>`, `href` on `<qti-stylesheet>`, `template` on `<qti-response-processing>`, `width` and `height` on `<qti-custom-interaction>`, `title` on `<qti-assessment-section>`, and `section-identifier`, `include-category`, `exclude-category` (plus `variable-identifier` and `weight-identifier`) on `<qti-number-selected>`, `<qti-number-presented>` and `<qti-test-variables>`.

## 2.0.0-next.15

### Patch Changes

- [#473](https://github.com/Citolab/qti-components/pull/473) [`88bf7b6`](https://github.com/Citolab/qti-components/commit/88bf7b697283fbc5725c1f93a7212459770eb41f) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-multiple` and `qti-ordered` work as QTI 3 says (issue [#393](https://github.com/Citolab/qti-components/issues/393)): a container argument adds its values one by one instead of nesting (`multiple(QUESTIONED, SUSPECT)` gives `TESS, TOM, BAKER`, not `"TESS,TOM", BAKER`), NULL arguments are ignored, and with no arguments or only NULL ones the result is NULL. Around another operator a NULL container is a NULL operand, so `qti-is-null` is true and `qti-container-size` is 0.

  A `qti-set-outcome-value` in a test's outcome processing sets a `multiple` or `ordered` outcome to the value instead of appending it, so a container no longer nests and a NULL outcome no longer throws. On an item and a test, NULL set into a container outcome leaves it NULL instead of a container holding NULL; this also applies to `setOutcomes` on `qti-item`. The deprecated `qti-test.updateOutcomeVariable` still appends, but no longer throws on a NULL outcome. Host migration: the "`qti-multiple` and `qti-ordered` flatten" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen, qti-player).

- Updated dependencies [[`88bf7b6`](https://github.com/Citolab/qti-components/commit/88bf7b697283fbc5725c1f93a7212459770eb41f)]:
  - @qti-components/base@3.0.0-next.27

## 2.0.0-next.14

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
  - @qti-components/base@3.0.0-next.25
  - @qti-components/utilities@2.0.0-next.1

## 2.0.0-next.13

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/base@3.0.0-next.24
  - @qti-components/transformers@2.0.0-next.7
  - @qti-components/utilities@2.0.0-next.0

## 2.0.0-next.12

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
  - @qti-components/transformers@2.0.0-next.6

## 2.0.0-next.11

### Patch Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

- Updated dependencies [[`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8)]:
  - @qti-components/base@3.0.0-next.23

## 2.0.0-next.10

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

## 2.0.0-next.9

### Minor Changes

- [#405](https://github.com/Citolab/qti-components/pull/405) [`e382534`](https://github.com/Citolab/qti-components/commit/e382534e2eed087c3f3ef55ce66dfd4b6dbfa909) Thanks [@herrKlein](https://github.com/herrKlein)! - A test part with `submission-mode="simultaneous"` is a paper exam, as QTI 3 says (info model §2.8.2, §5.159; implementation guide §4.1; roadmap 1, T6):

  - Every item is scored in the background when it is first shown, and again on every response change, without ending the attempt: the item's outcomes follow the answer, `numAttempts` stays 0 and `completionStatus` is not set to `completed`, so a saved state holds the scores at any moment. An item whose `SCORE` is `external-scored` is left alone, as before. `auto-score-items` adds nothing there.
  - No feedback shows until the part is submitted (`rules.mayShowFeedback` is false); then `show-feedback` decides. `<test-scoring-feedback>` shows only `data-in-progress` until then.
  - Nothing ends an attempt before the part is submitted: `<test-end-attempt>` and `qti-end-attempt-interaction` are disabled, and `qc-test-end-attempt` is ignored with a warning. Items are not locked.
  - `submit()` / `qc-test-submit` submits the part first (`submitTestPart`): each item the candidate opened gets `numAttempts` 1, a non-adaptive one `completionStatus` `completed`, and is locked; an item never opened stays `not_attempted`. The new notification `qc-test-part-submitted` (`{ testPart, items }`) is sent per part, before the test's outcome processing.
  - Adaptive items are not compatible with a simultaneous part (§5.159); they run as a single attempt, without their loop.

  `@qti-components/delivery` (0.x): `hasAttemptsLeft` gives a simultaneous part one attempt, and `itemRules` shows no feedback there before the session is over. Host migration: "A simultaneous part is a paper exam (roadmap 1, T6)" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

### Patch Changes

- Updated dependencies [[`1ef4806`](https://github.com/Citolab/qti-components/commit/1ef48067b939c5c2eeca44e0e37d81ba9af79921)]:
  - @qti-components/base@3.0.0-next.17

## 2.0.0-next.8

### Patch Changes

- Updated dependencies [[`2e1a163`](https://github.com/Citolab/qti-components/commit/2e1a163e16d049ecde28a1d53e30b3f33e2866c7)]:
  - @qti-components/transformers@2.0.0-next.5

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

- [#347](https://github.com/Citolab/qti-components/pull/347) [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa) Thanks [@herrKlein](https://github.com/herrKlein)! - The public prefix is `qc-` (qti-components); `cito-` is its old name and keeps working for one major.

  - **Theme inputs:** `--cito-color-primary` → `--qc-color-primary`, and so on for every tier-1 input
    (CONTRACT §8). The theme reads `var(--qc-x, var(--cito-x, <default>))`, so a page that sets only
    the old name is unchanged. Four inputs that still carried the `qti-` prefix get their public name:
    `--qc-spacing` (was `--qti-spacing`), `--qc-motion`, `--qc-line-height` (was
    `--qti-field-line-height`), `--qc-color-text` (was `--qti-fg`), plus `--qc-border-style`.
  - **Fewer inputs:** `--cito-color-well`, `--cito-shadow-drag` and `--cito-color-marker` are no longer read
    (a well is the surface colour, the in-flight shadow and the marker colour derive from the text colour
    and the primary; a brand that wants another paints `.qti-well` or `::part(point)`). Tier 1 is 36
    inputs.
  - **A quieter handle:** the default grip is one column of dots in a faded text colour, narrower and
    closer to the label, so the word is what a chip shows; `--qc-size-drag-icon` sets the handle's width
    for a brand with a wider icon.
  - **Two faces:** `--qc-font-family-heading` sets the font of `h1`–`h6` in an item alone; unset, headings
    keep the reading font (`--qc-font-family`). The Cito preset uses PT Sans for headings only.
  - **Events:** every public event `cito-*` is dispatched and handled as `qc-*` (`qc-test-navigated`,
    `qc-item-outcome-changed`, `qc-feedback-show`, …); the `cito-*` name is still sent and listened to
    for one major. The 7.x names (`qti-request-navigation`, `test-end-attempt`, `on-test-switch-view`,
    `qti-outcome-changed`, …) are no longer sent.
  - **Buttons:** the test controls and the button-like interactions (end attempt, upload) read one slot
    set, `--button-*` (`--button-background-color`, `--button-color`, `--button-border-color`,
    `--button-hover-background-color`, `--button-active-background-color`, `--button-size`,
    `--button-border-radius`, `--button-primary-*`, `--button-selected-*`). `--test-button-*` are the
    old names, read as fallbacks for one major. The selected text-to-speech button carries
    `:state(selected)`.
  - **Internal, documented as such:** `qti-variables.css` is one block, one line per token, with the
    old spellings (`--qti-bg`, `--qti-border-thickness`, `--qti-correct`, …) kept as aliases;
    `qti-mixins.css` keeps the mixins that carry an idea and inlines the rest (the paint role `button`
    is now `choice`); the empty `qti-components.overrides` layer is gone (write unlayered CSS or
    `@layer qti-extended`); `qti-components.interactions.brand` stays as the one theme layer a brand
    may write into.
  - **The override contract** is CONTRACT §11 and the docs page "Styling and theming": set `--qc-*`;
    override on parts and states, unlayered; put that CSS in the container's `<template><style>`.

  Host notes: `plans/host-migration/kennisnet.md`, `citotestuit.md`, `examenkompas.md`, `peilinglezen.md`.

### Patch Changes

- Updated dependencies [[`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa)]:
  - @qti-components/base@3.0.0-next.6

## 2.0.0-next.6

### Minor Changes

- [#346](https://github.com/Citolab/qti-components/pull/346) [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3) Thanks [@herrKlein](https://github.com/herrKlein)! - Feedback asks the host before it shows or hides: `cito-feedback-show` and `cito-feedback-hide`, both cancelable, so a host can show feedback its own way (a toast, a dialog, an animation).

  Both are sent by `qti-feedback-block`, `qti-feedback-inline` and `qti-modal-feedback`, just before `showStatus` changes, bubble and are composed. `detail` is `{ kind: 'block' | 'inline' | 'modal', identifier, outcomeIdentifier, element, itemIdentifier? }`. Calling `preventDefault()` on `cito-feedback-show` keeps the element hidden (a modal does not open), with its content still in the DOM for the host to read or clone; the host is not asked again until the condition has gone. Cancelling `cito-feedback-hide` keeps it showing. A feedback the host took over sends no hide event. A repeat attempt that ends in the same outcome sends nothing: the item publishes the final values once, so the feedback never passes through the reset to its default. Without a listener that cancels, nothing changes.

### Patch Changes

- Updated dependencies [[`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8)]:
  - @qti-components/base@3.0.0-next.5
  - @qti-components/transformers@1.8.0-next.0

## 2.0.0-next.5

### Major Changes

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - `completionStatus` follows QTI 3 (info model §2.2.2, §2.5) and the 1EdTech conformance suite's Results Reporting reference results.

  - **completionStatus is no longer derived from validity.** Before, a non-adaptive item set `completed` or `incomplete` on every answer, from whether its interactions were valid. Now it is `not_attempted` until the item is presented, `unknown` from then on, and `completed` once an attempt of a non-adaptive item ends (after `processResponse()`), unless response processing set a value itself. An adaptive item is completed only by its response processing, as before. Whether the answers are valid is `valid` in the item context and in the computed context; to know whether an item is answered, read `valid && !isDefaultResponse` per item instead of `completionStatus === 'completed'`.
  - An item that is presented is never `not_attempted`: after a reset or a restore that says so, it is `unknown`. The test context still holds `not_attempted` for items that were never presented.
  - Response processing no longer resets `completionStatus` before a run of a non-adaptive item: it is built in and has no default.
  - `test-scoring-feedback` shows its "no response" text from the item's validity and default response, not from completionStatus.

  Host migration: [Kennisnet](../plans/host-migration/kennisnet.md#next-major), [CitoTestUit](../plans/host-migration/citotestuit.md#next-major), [PeilingLezen](../plans/host-migration/peilinglezen.md#next-major), [Examenkompas](../plans/host-migration/examenkompas.md#next-major).

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - Response processing runs the way it would on a backend: once, after which the item applies the final outcome values in one update.

  Before, `processResponse` published the item context at every step: the attempt count, the reset of a non-adaptive item's outcomes to their defaults, every `qti-set-outcome-value`, the completion status. Every consumer (feedback, `test-navigation`, `test-end-attempt`, a modal) saw the in-between states, such as a score of 0 or an empty FEEDBACK. Now `qti-response-processing` runs its rules on a copy of the item context (outcomes reset for a non-adaptive item, `numAttempts` already counted), so a rule still sees what an earlier rule wrote (`SCORE = SCORE + 1` twice gives +2). When the rules are done it sends every outcome in one `cito-item-set-outcomes`; the item applies them with the completion status and the validity in one publish, then sends one `cito-item-outcomes-changed`.

  What a host notices:

  - **Changed:** `cito-item-outcome-changed` and its legacy name `qti-outcome-changed` keep their name and `detail` (`{ item, outcomeIdentifier, value }`), but are sent once per outcome after each update, with the final value, after the context is published. A handler no longer sees the reset to the defaults or a rule's in-between value.
  - **New:** `cito-item-outcomes-changed`, the same outcomes in one event: `detail` is `{ item, outcomes: [{ identifier, value }] }`, sent once per update. After `processResponse` it lists every outcome of the item.
  - **New:** `cito-item-set-outcomes`, a request a host sends on the item with the outcomes a backend returned: `detail` is `{ outcomes: [{ identifier, value }], responseProcessed? }`. The item applies them in one update, synchronously. With `responseProcessed: true` it also ends the attempt the way `processResponse` does: a non-adaptive item whose processing left completionStatus `unknown` becomes `completed` (see the completionStatus changeset) and `qti-item-context-updated` goes out with `responseProcessed`.
  - A run that throws counts the attempt and applies no outcomes. Before, it also left the outcomes the rules had set before the error, and completionStatus at `null`.
  - `qti-set-outcome-value` no longer reaches the item: `qti-response-processing` takes it and writes to its own copy of the item context, which only a run sends to the item.
  - `qti-response-processing`'s `process()` is now `processResponse({ numAttempts })`, with the attempt count the item keeps, and sends its result instead of applying it; call `item.processResponse()` to score. The item no longer knows the element's class, only that it has `processResponse`.
  - **Removed:** `item.updateResponseVariable` from the helper a `qti-custom-operator` script gets: response processing reads responses, it does not change them. `item.getVariable` and `item.updateOutcomeVariable` stay.

  Host migration: [Kennisnet](../plans/host-migration/kennisnet.md#next-major), [PeilingLezen](../plans/host-migration/peilinglezen.md#next-major), [Examenkompas](../plans/host-migration/examenkompas.md#next-major), [CitoTestUit](../plans/host-migration/citotestuit.md#next-major) (nothing to do).

### Minor Changes

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - When an attempt ends, the response of every `qti-end-attempt-interaction` other than the one used is `false` (QTI info model §2.4.5): a hint requested in an earlier attempt no longer stays `true` when the candidate ends the next attempt another way.

### Patch Changes

- Updated dependencies [[`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320)]:
  - @qti-components/base@3.0.0-next.4

## 1.10.0-next.4

### Patch Changes

- Updated dependencies [[`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6)]:
  - @qti-components/base@3.0.0-next.3

## 1.10.0-next.3

### Patch Changes

- [#309](https://github.com/Citolab/qti-components/pull/309) [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Record-cardinality responses for portable custom interactions. A `qti-response-declaration` with `cardinality="record"` now reads its correct response (`qti-value field-identifier="…" base-type="…"`) into a field map and keeps the declared field base types. A PCI that reports a record in QTI Appendix C JSON (`{ record: [{ name, base: { float | point | … } }] }`) has it stored as that field map (`{ time: '4.12', point: '455 250' }`) instead of `"[object Object]"`, gets it back in `boundTo` typed by the declaration, and receives the record correct response in `responseDeclaration`. `qti-field-value` accepts a variable declared with `cardinality="record"` and reports the field's base type, so `qti-gte`/`qti-lte` compare a float field and `qti-inside` tests a point field. `qti-correct` returns a record's correct response. `BaseType` gains `point`, and `@qti-components/base` exports `RecordValue`, `isRecordValue`, `readRecordFieldValues` and `inferRecordFieldBaseType`.

  Comparisons (`qti-gt`, `qti-gte`, `qti-lt`, `qti-lte`) with a NULL operand are NULL (false), as in QTI: a missing response or a missing record field used to count as 0, so `lte(RESPONSE, 5)` passed without a response.

  The PCI iframe takes the language of the interaction (the nearest `lang` or `xml:lang`, else the page's `lang`) instead of always `lang="en"`, so a PCI that follows `lang` shows its own texts in the item's language.

- Updated dependencies [[`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a)]:
  - @qti-components/base@2.5.0-next.2

## 1.10.0-next.2

### Patch Changes

- Updated dependencies [[`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd)]:
  - @qti-components/base@2.5.0-next.1

## 1.10.0-next.1

### Patch Changes

- Updated dependencies [[`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7)]:
  - @qti-components/base@2.4.1-next.0

## 1.10.0-next.0

### Minor Changes

- [#285](https://github.com/Citolab/qti-components/pull/285) [`b1ea89b`](https://github.com/Citolab/qti-components/commit/b1ea89b72109f8acc7f73b88fce920cb453c21a3) Thanks [@herrKlein](https://github.com/herrKlein)! - The item's public events get the `cito-` prefix, declared in `public-events.ts` and exported from `@qti-components/elements`: `cito-item-response-changed`, `cito-item-outcome-changed`, `cito-item-rendered` and `cito-item-rubric-placement` (cancelable). `detail` is unchanged.

  - **Deprecated:** `qti-interaction-changed`, `qti-outcome-changed` and `qti-rubric:discretionary-placement` are still sent and handled next to the new names, and go in the next major. An old name sent into the test logs a one-time `console.warn` naming the new one. A rubric listener that cancels either name keeps the block where it is.
  - `qti-assessment-item-connected` stays: it is internal plumbing for the test and item container. Hosts use `cito-item-rendered`.

  Host entries: `plans/host-migration/{kennisnet,citotestuit,peilinglezen}.md`.

## 1.9.0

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

### Patch Changes

- [#253](https://github.com/Citolab/qti-components/pull/253) [`614c666`](https://github.com/Citolab/qti-components/commit/614c666eb28117e9dd8d432c00465793704448a2) Thanks [@herrKlein](https://github.com/herrKlein)! - A shared stimulus is placed as its whole `qti-assessment-stimulus` instead of only its `qti-stimulus-body`, so the content inherits the stimulus' `xml:lang` and text-to-speech and screen readers read it in the right language. The new `qti-assessment-stimulus` element generates no box (`display: contents`), so layout is unchanged. It drops the stimulus' QTI `title` when placed, which would otherwise show as a tooltip over the whole passage.

- [#226](https://github.com/Citolab/qti-components/pull/226) [`9e52bb7`](https://github.com/Citolab/qti-components/commit/9e52bb7720ab9b47895e57fd80410486bacf29b1) Thanks [@herrKlein](https://github.com/herrKlein)! - Keep restored template values. An item handed template values through `variables` — when it is revisited in a test, or a session is resumed — no longer draws new ones in template processing, so the candidate sees the question they answered. Template processing still runs, so correct responses are derived from the restored values, and values restored after processing re-derive them. Values restored before a template declaration has registered are kept too.

  ## Migration for hosts

  No API change. A behaviour change for hosts that resume sessions: an item revisited or restored with template values now shows those values instead of drawing new ones. A host that relied on a fresh draw on every visit must clear the item's template values before restoring. Hosts that restore through `qtiTest.state` (or `testContext`) need no change: **Kennisnet**, **CitoTestUit** and **PeilingLezen** all benefit without code changes.

- Updated dependencies [[`b0f1c6d`](https://github.com/Citolab/qti-components/commit/b0f1c6d4cc885d361247ac41973874659f6494e0), [`c5d80aa`](https://github.com/Citolab/qti-components/commit/c5d80aa2a5e2e1e09853931cc758a3677ed42593), [`7786381`](https://github.com/Citolab/qti-components/commit/7786381f03a20ab5a28d86dedbbeae34e50aaac9), [`6e87e20`](https://github.com/Citolab/qti-components/commit/6e87e20ddb86495c08d3469fdb6e6de61675c108), [`0fe97cf`](https://github.com/Citolab/qti-components/commit/0fe97cf00fa96710ce38754c05282b1eb03ef53d), [`c572724`](https://github.com/Citolab/qti-components/commit/c572724b9f2a57cabac632354b49f6caf8911533)]:
  - @qti-components/base@2.4.0

## 1.8.0

### Minor Changes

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

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Read two QTI attributes that never reached their properties.

  Lit derives an attribute name by lowercasing the property, so a camelCase property bound to a
  hyphenated QTI attribute has to name it explicitly. Two did not, and the attribute silently never
  arrived — no error, just the default.

  `qti-equal-rounded`'s `rounding-mode` was read as `roundingmode`, so every comparison used the
  `significantFigures` default. An item asking for **3 decimal places got 3 significant figures**: at
  that precision 54.598 and 54.608 are both 54.6, so a wrong answer scored full marks. The existing
  `decimalPlaces` specs did not catch it, because their values round the same under either mode.

  `qti-assessment-item`'s `time-dependent` was read as `timedependent`, so `timeDependent` stayed null
  and an item declaring `time-dependent="true"` still reported false to `test-navigation`, which reads
  it to build the computed item context.

  Found by running a computed-answer item end to end — template processing works out an answer with
  `qti-divide` and `qti-math-operator`, and response processing compares the candidate against it with
  `qti-equal-rounded`. Nothing in the repo exercised that shape before.

- Updated dependencies [[`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`ef9793e`](https://github.com/Citolab/qti-components/commit/ef9793ef56ae950989e6d8e1e5b35d2ea3c64606), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54)]:
  - @qti-components/base@2.3.0
  - @qti-components/transformers@1.7.3

## 1.7.0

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

### Patch Changes

- Updated dependencies [[`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`0173d1d`](https://github.com/Citolab/qti-components/commit/0173d1d93e6e780d97cf5c1412fad89cccf6743c)]:
  - @qti-components/base@2.2.0

## 1.6.5

### Patch Changes

- [`29ed97e`](https://github.com/Citolab/qti-components/commit/29ed97ef79018aa99d941e7d425ac72fa9100abf) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Substitute response processing templates in the element's own custom element registry.

  `qti-response-processing` with a `template="…/rptemplates/map_response.xml"` attribute replaces its
  children with the built-in rules for that template. It parsed them with
  `document.createRange().createContextualFragment()`, and the fragment parsing algorithm takes its
  registry from the context node — `document`, so the global registry. In a player rendered into a
  shadow root with a scoped registry whose tags are also defined globally, every substituted rule was
  upgraded with the global class instead of the scoped one, so a registry that overrides a rule (what
  `qti-corrections` does) never saw its own element.

  The rules are now parsed through the element's own `innerHTML`, where the context element is the
  `qti-response-processing` itself and its registry — scoped or global — is the one that upgrades
  them. An unrecognised template name also leaves the authored children in place instead of clearing
  them.

- Updated dependencies [[`d14ea7d`](https://github.com/Citolab/qti-components/commit/d14ea7d5bfac76a138c9c870e11491c9c63469f9), [`3fab714`](https://github.com/Citolab/qti-components/commit/3fab714904293e58e53c0661792f564d84f76bed)]:
  - @qti-components/base@2.1.0
  - @qti-components/transformers@1.7.2
