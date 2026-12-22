# @citolab/qti-components

## 10.0.0-next.106

### Minor Changes

- [#631](https://github.com/Citolab/qti-components/pull/631) [`d4c0480`](https://github.com/Citolab/qti-components/commit/d4c04800183b63c95e4b77a848b404ac220f4290) Thanks [@herrKlein](https://github.com/herrKlein)! - Four item fields in `<test-stamp>` and `computedContext`, so a host keeps no list of its own: `changed` (an answer changed since the last ended attempt) and `graded` (an externally scored item got its `SCORE` through `setOutcomes`) are new and saved in `state`; `externalScored` and `completionStatus` were there and are now host API. `<test-scoring-buttons>` gives `graded` to its template. Next in a linear part and a time limit now also score an answer that was changed before the state was restored.

  Host notes: `plans/host-migration/kennisnet.md` and `plans/host-migration/qti-player.md` → "Four item fields replace the lists you keep".

## 10.0.0-next.105

### Patch Changes

- [#629](https://github.com/Citolab/qti-components/pull/629) [`6d3102a`](https://github.com/Citolab/qti-components/commit/6d3102a4fd3db37e71307bb1671eb714b4364990) Thanks [@herrKlein](https://github.com/herrKlein)! - A closed interaction takes no input. A slider, a custom interaction or a portable custom interaction that is `disabled`, also when the item arrives closed with a restored response, keeps its response: the slider ignores mouse and touch, the custom and portable custom interactions set `inert` on their iframe, and a portable custom interaction does not publish an answer its iframe reports while disabled. A drag still running when the item closes changes nothing. The candidate's answer stays visible and unchanged, and input works again when `disabled` is lifted. No host change is needed.

  Known limitation: the iframe of a custom or portable custom interaction is `inert` while closed, which also hides its content, the candidate's answer included, from assistive technology. The slider has no keyboard input. See `plans/show-solution.md` step 1 and `plans/qti-decisions.md` Q-77.

## 10.0.0-next.104

### Major Changes

- [#630](https://github.com/Citolab/qti-components/pull/630) [`981f569`](https://github.com/Citolab/qti-components/commit/981f56902db53b4cc2b2778dc4aebd7371a970fd) Thanks [@herrKlein](https://github.com/herrKlein)! - `submit()` closes the item sessions of an individual test part, as it already does for a simultaneous one (QTI 3 info model §2.2.1). Items never opened are closed too, no attempt ends (an answer changed since its last check stays unscored), the part is listed in `submittedParts` and `activeTestpart.submitted` is true, and `qc-test-part-submitted` is sent for it with the items that had an attempt. A host that calls `submit()` on an individual part and lets the candidate go on must stop doing that.

  Host notes: `plans/host-migration/kennisnet.md` → "submit() closes an individual part", `plans/host-migration/qti-player.md` → "submit() closes an individual part"; `plans/host-migration/peilinglezen.md` checked, no change.

## 10.0.0-next.103

### Minor Changes

- [#627](https://github.com/Citolab/qti-components/pull/627) [`4b7812c`](https://github.com/Citolab/qti-components/commit/4b7812c5801c3b194248f27dfc468c50bc3929b1) Thanks [@herrKlein](https://github.com/herrKlein)! - An empty answer is valid unless the item sets a minimum, as QTI says, so `validate-responses="true"` no longer keeps `<test-end-attempt>` disabled on it. This changes text entry, gap match, graphic gap match, associate, upload, custom interactions and PCIs. To refuse an unanswered item, use `allow-skipping="false"`.

  - `min-associations` is 0 by default on gap match, graphic gap match and associate (it was 1).
  - A `qti-match-tabular` follows `min-associations` and `max-associations` instead of asking for one answer per row. QTI's default maximum is 1, so a table with more rows to answer sets `max-associations`.
  - Once loaded, a PCI is invalid only while its `checkValidity()` gives false, now also before the first answer; undefined is no verdict. While it is still loading, an empty response is invalid.
  - `isDefaultResponse` is true for a multiple response that was given and emptied, so `allow-skipping="false"` refuses it.

  What hosts do: [upgrades](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/upgrades.md), and per host [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

### Patch Changes

- [#628](https://github.com/Citolab/qti-components/pull/628) [`3be76e9`](https://github.com/Citolab/qti-components/commit/3be76e968da1b9d09cb83f094c49d1ab72af088b) Thanks [@herrKlein](https://github.com/herrKlein)! - An unanswered PCI no longer passes validation while its module is still loading. Until the PCI has loaded, an empty response is invalid and a response that is already there is valid; from then on its `checkValidity()` decides. A PCI that fails to load does not keep the item invalid.

## 10.0.0-next.102

### Patch Changes

- [#626](https://github.com/Citolab/qti-components/pull/626) [`a59a5d8`](https://github.com/Citolab/qti-components/commit/a59a5d83a7ce04a13486eed5ac86252c6f0d68bb) Thanks [@herrKlein](https://github.com/herrKlein)! - An attempt that closes the item no longer shows a validation message. With `max-attempts="1"` and an invalid answer (`validate-responses="false"`, QTI's default), End Attempt showed "Please select at least 1 option." under an item the candidate could no longer change. The item now reports its validity after the attempt is processed, and only when it is still open; the same goes for an adaptive item that is completed and for `qti-end-attempt-interaction`. An interaction that becomes disabled takes away the message it was showing. With attempts left the message shows as before, and whether the attempt counts has not changed. Host notes: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [Peiling Lezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

## 10.0.0-next.101

### Minor Changes

- [#624](https://github.com/Citolab/qti-components/pull/624) [`6fcdfae`](https://github.com/Citolab/qti-components/commit/6fcdfaef0201bd91c7b7a4762c3c97dc5824670e) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-modal-feedback` opens its dialog only right after response processing. When the candidate comes back to the question, or a saved state is restored, feedback that still applies shows inline below the question, without a dialog to close; before, the dialog opened over the question on every visit. The next attempt opens the dialog again. `qc-item-feedback-show` and `qc-item-feedback-hidden` are unchanged.

  Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/qti-player.md` → "Modal feedback shows inline when the candidate comes back".

### Patch Changes

- [#625](https://github.com/Citolab/qti-components/pull/625) [`5284383`](https://github.com/Citolab/qti-components/commit/52843832fe96db8d758ec0abbbf2493a5bbee58e) Thanks [@herrKlein](https://github.com/herrKlein)! - Operators treat NULL as QTI does. `qti-match` gives NULL for an unanswered question, an emptied field or a missing correct response, where it gave false, logged an error or threw. `qti-not`, `qti-and` and `qti-or` give NULL when a NULL operand decides the result, so `qti-not` around the match of an unanswered question is no longer true. `qti-any-n` gives true or false when the other operands decide it. An empty container is NULL, like an empty string, also for `qti-is-null`; `qti-sum` no longer counts an empty string as 0, and `qti-string-match`, `qti-equal-rounded`, `qti-member` and `qti-delete` give NULL for a NULL operand.

  Three bugs in the same operators: `qti-not` read the value `false` as true, `qti-match` took `{A,A,B}` and `{A,B,B}` for the same multiple response, and the result of a `qti-and` was lost in the operator around it.

  `qti-map-response` and `qti-map-response-point` count a value that occurs more than once in a response once.

  Scores, and the route through a test with pre-conditions or branch rules, can change for unanswered questions: see `plans/host-migration/upgrades.md`.

## 10.0.0-next.100

### Patch Changes

- [#623](https://github.com/Citolab/qti-components/pull/623) [`346003f`](https://github.com/Citolab/qti-components/commit/346003fb5c3def8eb3b83b6005aa57e8232ada8a) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-map-response` gives 0 for a question without an answer. It threw for a string, pair or directed pair response when the item maps it without a `qti-is-null` check, which stopped the scoring: in a part with simultaneous submission as soon as the question was opened, in an individual part when the candidate ended the attempt. For other base types an unanswered question got the mapping's default value, and an empty container its lower bound; both are 0 now, as in QTI's `map_response` template. `qti-map-response-point` gives 0 instead of NULL. An answer without a map entry still gets the default value and the bounds.

## 10.0.0-next.99

### Patch Changes

- [#621](https://github.com/Citolab/qti-components/pull/621) [`1d04bcb`](https://github.com/Citolab/qti-components/commit/1d04bcbe6858bc3e6cb99cca8ca8b48fe2484a9d) Thanks [@herrKlein](https://github.com/herrKlein)! - `qc-item-feedback-hidden` now also comes for feedback the host took over (it cancelled `qc-item-feedback-show`), when that feedback no longer applies: its condition turned false, also after a reset. A host that shows feedback in its own place adds it on show and removes it on hidden, and no longer has to rebuild the condition itself. Not sent when the item leaves the page: clear on `qc-test-navigation-started`. A repeat attempt with the same outcome still sends neither.

  Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/qti-player.md` → "Feedback you took over is hidden too".

## 10.0.0-next.98

### Patch Changes

- [#619](https://github.com/Citolab/qti-components/pull/619) [`b883cb9`](https://github.com/Citolab/qti-components/commit/b883cb91e031dd9cdc2743d368ecf2bf671564fd) Thanks [@herrKlein](https://github.com/herrKlein)! - Fix: showing the correct response of a select point item no longer draws a `shape="default"` area over the whole image ([#618](https://github.com/Citolab/qti-components/issues/618)).

  - The right areas show without it, and only they decide whether a point is marked right: a point that only the default area holds is marked wrong. Its score is unchanged.
  - When the default area is the only one that earns points, the circles round the correct response show.

  Host notes: `plans/host-migration/kennisnet.md`.

## 10.0.0-next.97

### Major Changes

- [#617](https://github.com/Citolab/qti-components/pull/617) [`5801c8c`](https://github.com/Citolab/qti-components/commit/5801c8ca51b4254af556726ce62caad713186a0c) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** a custom validation message is read only under QTI's names, `data-min-selections-message` and `data-max-selections-message` (shared vocabulary §1.2.8.3). `data-min-associations-message` and `data-max-associations-message` (match, associate, gap match, graphic associate) and inline choice's `data-min-choices-message` are no longer read: an item that uses them gets the default message. `validityMessageAttributes()` is gone from the drag-drop interactions. See `plans/host-migration/upgrades.md` → Unreleased and `plans/qti-decisions.md` Q-71.

## 10.0.0-next.96

### Major Changes

- [#615](https://github.com/Citolab/qti-components/pull/615) [`193dade`](https://github.com/Citolab/qti-components/commit/193dade0b9cc6022107ca70fb417b5d39135d76c) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `inline-choice-prompt` delivery option (`inlineChoicePrompt`, also as a `configContext` key) is removed from `qti-test` and `qti-item`. An inline choice's prompt is the item's `data-prompt`, else `select`. A host that wants its own prompt sets `data-prompt` in a `qc-item-transform` listener, where the item has none ([#611](https://github.com/Citolab/qti-components/issues/611)). Host-migration entries: `plans/host-migration/{kennisnet,citotestuit}.md` → "No `inline-choice-prompt`", and `plans/host-migration/upgrades.md` → Unreleased.

## 10.0.0-next.95

### Patch Changes

- [#613](https://github.com/Citolab/qti-components/pull/613) [`3d9091b`](https://github.com/Citolab/qti-components/commit/3d9091bbe631011dc8c902c54d09314b45d345fd) Thanks [@herrKlein](https://github.com/herrKlein)! - Drag-and-drop no longer animates a chip that has no size (0×0, e.g. in an answer-key copy that is not laid out yet): its FLIP scale was `NaN`, which Firefox logs as "Invalid keyframe value for property transform" ([#610](https://github.com/Citolab/qti-components/issues/610)).

## 10.0.0-next.94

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

## 10.0.0-next.93

### Major Changes

- [#607](https://github.com/Citolab/qti-components/pull/607) [`7ad1770`](https://github.com/Citolab/qti-components/commit/7ad177082cf470e5742759e947bf478696a5f3bc) Thanks [@herrKlein](https://github.com/herrKlein)! - `<qti-item>` has the shape of `<qti-test>`: `src` and `xml` (which wins) load the item into the `item-container` inside it; `state` and `qc-item-state-changed` save and resume it, with the shuffle seed; `endAttempt()`, `reset()`, `getOutcome()`, `item`, `disabled` and `readonly` on `<qti-item>`; `qc-item-transform`, `qc-item-loaded` and `qc-item-load-failed`. The item sends `qc-item-loaded` and `qc-item-state-changed` itself, so they reach `<qti-test>` too. `<qti-item>` handles `qc-item-set-outcomes` from a plugin beside the item, `qc-item-end-attempt` and `qc-item-switch-view`; the corrections' `<qti-item>` handles `qc-item-show-correct-response` (`{ show, mode? }`) and `qc-item-show-candidate-correction`.

  Breaking, with no alias: `item-url`, `itemURL` and `itemXML` on `item-container` are removed (use `src` / `xml` on `<qti-item>`); the internal requests `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction` and `item-switch-correct-response-mode` are removed; `QtiTestStateItem` is `QtiItemState` from `@qti-components/base`; `ItemTransformDetail` moves from `@qti-components/test` to `@qti-components/elements`. Host-migration entries: `plans/host-migration/{citotestuit,kennisnet,examenkompas,peilinglezen,qti-player,qti-editor}.md` → "`<qti-item>` has the shape of `<qti-test>`" and "`QtiTestStateItem` is `QtiItemState`". QTI-Editor's item preview sets `itemXML` and must move to `xml` on `<qti-item>`.

## 10.0.0-next.92

### Minor Changes

- [#606](https://github.com/Citolab/qti-components/pull/606) [`e0fb3ce`](https://github.com/Citolab/qti-components/commit/e0fb3ce312c9c9ca1daddec2e0b61a56188f18f6) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test.item(identifier)` returns the rendered item of an item-ref, or `undefined` when it is not on screen. It replaces reading one item's values from the deprecated `testContext`. Host-migration entries: `plans/host-migration/{kennisnet,citotestuit,examenkompas,peilinglezen}.md` → "`item(id)` on `qti-test` reads one item".

## 10.0.0-next.91

### Major Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - The feedback and rubric events have their final names ([#603](https://github.com/Citolab/qti-components/issues/603)): `qc-item-feedback-show`, `qc-item-feedback-hidden` and `qc-item-rubric-place`. The prerelease names `qc-feedback-show`, `qc-feedback-hide` and `qc-item-rubric-placement`, and the `cito-*` names, are sent too until 11; cancelling works under each name.

  **Breaking** for hosts on a 10.0 prerelease: `qc-item-feedback-hidden` (and so `qc-feedback-hide`) comes after the feedback is hidden and cannot be cancelled, it also comes when the candidate closes a modal, and `detail.itemIdentifier` is now `detail.item`. Subclasses of `QtiFeedback` override `feedbackHidden()` instead of `feedbackHiding()`.

  Host migration: `plans/host-migration/qti-player.md` and `plans/host-migration/kennisnet.md`.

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

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - `<qti-test>` sends `qc-test-transform` and `qc-item-transform` when the XML of the test, or of an item, is loaded and not rendered yet ([#601](https://github.com/Citolab/qti-components/issues/601)). A listener changes it through `detail.transformer`, and holds the rendering with `detail.waitUntil(promise)`. The changes of every listener add up.

  `postLoadTestTransformCallback` and `postLoadTransformCallback` are deprecated: they run after the listeners, warn once, and are removed in 11.

  Host migration (recommended): the entry "The transform callbacks are events ([#601](https://github.com/Citolab/qti-components/issues/601))" in `plans/host-migration/` `qti-player.md`, `kennisnet.md`, `examenkompas.md`, `peilinglezen.md` and `citotestuit.md`.

### Patch Changes

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-modal-feedback` the candidate closed no longer opens again when they change their answer. It shows again after their next attempt.

- [#605](https://github.com/Citolab/qti-components/pull/605) [`3edd79b`](https://github.com/Citolab/qti-components/commit/3edd79b386ec37dc7104b4c293db54d27cd56703) Thanks [@herrKlein](https://github.com/herrKlein)! - Types: `qc-test-loaded`, `qc-item-rendered` and `qc-item-stimulus-place` are in the published event maps ([#600](https://github.com/Citolab/qti-components/issues/600)). `PublicEventMap['qc-test-loaded']`, `PublicItemEventMap['qc-item-rendered']` and `addEventListener('qc-test-loaded', event => event.detail.title)` now type-check in a project that installs `@citolab/qti-components`; a `declare global` of your own for these events can go.

## 10.0.0-next.90

### Patch Changes

- [#604](https://github.com/Citolab/qti-components/pull/604) [`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248) Thanks [@herrKlein](https://github.com/herrKlein)! - Docs: every event and property that `plans/host-api.md` lists for `<qti-test>` and `<qti-item>` now has its description in the custom-elements manifest (`@citolab/qti-components/custom-elements.json`), and so in editor hovers and the docs site's API reference: the events `<qti-test>` and `<qti-item>` send are documented on the element, a mixin's members take their text from its interface (`state`, `clock`, `configContext`), and `getOutcome`, `postLoadTransformCallback` and `postLoadTestTransformCallback` are described. No behaviour changes.

- [#604](https://github.com/Citolab/qti-components/pull/604) [`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248) Thanks [@herrKlein](https://github.com/herrKlein)! - Docs: each interaction's description now opens with the summary from the QTI implementation guide and ends with a link to its section there ("QTI: [3.2.2 Choice Interaction](…)"). No behaviour changes.

- [#604](https://github.com/Citolab/qti-components/pull/604) [`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248) Thanks [@herrKlein](https://github.com/herrKlein)! - Docs: every QTI 3 attribute of an element we register is now described in the custom-elements manifest (`@citolab/qti-components/custom-elements.json`), so in editor hovers and the support matrix: what the element does with it, or `Not implemented.` and what QTI means by it. Among them: `autostart`, `loop`, `min-plays` and `max-plays` on `qti-media-interaction`, `orientation`, `reverse` and `step-label` on `qti-slider-interaction`, `type` on `qti-upload-interaction`, and `match-group`, `template-identifier` and `show-hide` on the choice elements, which are not implemented; `shape`, `coords` and `match-max` on the hotspots, and `shuffle` on `qti-associate-interaction` (applied by the transform), which are. `qti-simple-choice` no longer documents `template-identifier` and `show-hide` as working. No behaviour changes.

## 10.0.0-next.89

### Minor Changes

- [#593](https://github.com/Citolab/qti-components/pull/593) [`6361661`](https://github.com/Citolab/qti-components/commit/63616619b60b0c1f36014b8bc9774e79a4c3e935) Thanks [@herrKlein](https://github.com/herrKlein)! - Look: an item no longer shows its `qti-catalog-info`. The catalog's support content (glossary cards, simplified texts) appeared as plain text below the item body; it is now hidden, as it already was in a stimulus, until catalogs are supported ([#592](https://github.com/Citolab/qti-components/issues/592)).

## 10.0.0-next.88

### Minor Changes

- [#587](https://github.com/Citolab/qti-components/pull/587) [`34ac057`](https://github.com/Citolab/qti-components/commit/34ac05784059c20c11002494ffde68ef68a68d4f) Thanks [@herrKlein](https://github.com/herrKlein)! - Look: the control of a choice or hottext (the radio or checkbox) presses with it again while the pointer is down. Its rule carried an invalid selector, `::part(cell):active ::part(control)`, so browsers dropped the whole rule; that selector is gone, and a spec now asks the browser about every selector in `item.css` and `native.css`. Without the fix, the theme also failed to build under a Lightning CSS minifier (Vite 8, Astro 7).

## 10.0.0-next.87

### Minor Changes

- [#582](https://github.com/Citolab/qti-components/pull/582) [`7f10625`](https://github.com/Citolab/qti-components/commit/7f106258c5ac728619ef45f562b89dd9216d746f) Thanks [@herrKlein](https://github.com/herrKlein)! - The data a `<template item-ref>` renders with is host API: `xmlDoc` (the item, placed by the template), `identifier` (the item instance) and `item` with the stamp item's fields, so `{{ item.index }}` prints the question number next to every question, also when a whole section shows at once. Nothing changes in behaviour. Host migration: [qti-player](../plans/host-migration/qti-player.md) → "The question number in `<template item-ref>`".

## 10.0.0-next.86

### Minor Changes

- [#579](https://github.com/Citolab/qti-components/pull/579) [`cea924e`](https://github.com/Citolab/qti-components/commit/cea924e8342864f51e68496a0bbd6ce46862159f) Thanks [@herrKlein](https://github.com/herrKlein)! - Look: the sheet of `<test-character-sheet>` is `20em` wide instead of `20rem`, so `font-size` on the element scales it. There is no `--qc-size-sheet` token (decided against). Host migration: [qti-player](../plans/host-migration/qti-player.md) → "Tokens for the button box and for feedback".

- [#579](https://github.com/Citolab/qti-components/pull/579) [`cea924e`](https://github.com/Citolab/qti-components/commit/cea924e8342864f51e68496a0bbd6ce46862159f) Thanks [@herrKlein](https://github.com/herrKlein)! - Tokens for the button box and for feedback ([#571](https://github.com/Citolab/qti-components/issues/571)). Five new `--button-*` slots: `--button-padding-inline`, `--button-border-width` and `--button-min-inline-size` on every button, and `--button-justify-content` and `--button-gap` on the test controls, so a question-list row can put its content at the start. Three new optional inputs for feedback: `--qc-color-feedback` (the fill), `--qc-color-feedback-accent` (a bar on the start side) and `--qc-shadow-feedback` (the shadow), which a host can set per feedback element through the item's own class for a colour per verdict. Every default is today's look. Host migration: [qti-player](../plans/host-migration/qti-player.md) → "Tokens for the button box and for feedback".

### Patch Changes

- [#578](https://github.com/Citolab/qti-components/pull/578) [`7ffa372`](https://github.com/Citolab/qti-components/commit/7ffa372e2ec7fe624f55617fc74b08e24953bfb5) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-show-correct-response` paints from the `--button-*` slots, as the other test controls do. While the correct response is shown it takes `--button-selected-background-color` and `--button-selected-color`, so a page gives the on state its own look without a selector on the control (a page's `[shown]` rule is not needed any more). The box also reads `--button-background-color`, `--button-color`, `--button-border-color`, `--button-border-radius` and `--button-size`; with no slot set, the look is the same as before. See `plans/host-migration/qti-player.md` (the corrections toggle's selected look).

## 10.0.0-next.85

### Minor Changes

- [#577](https://github.com/Citolab/qti-components/pull/577) [`f7f5bd2`](https://github.com/Citolab/qti-components/commit/f7f5bd2ab590319e71daae266695958a6a68fa26) Thanks [@herrKlein](https://github.com/herrKlein)! - New hook `qc-item-stimulus-place` ([#573](https://github.com/Citolab/qti-components/issues/573)): before a `qti-assessment-stimulus-ref` loads its text, it sends this cancelable event, `detail` `{ identifier, href, element, item }` (`item` is the item's identifier, `href` the URL that would be loaded). Cancel it and place the text yourself, for example in a column beside the questions, once per `href`, with `detail.element.updateStimulusRef(target)`; nothing of ours then loads it, and a test does not wait for it. Not cancelled, the text goes where it did before. It replaces listening to the internal `qti-assessment-stimulus-ref-connected`, which is still sent until 11. Host notes: [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md).

## 10.0.0-next.84

### Minor Changes

- [#576](https://github.com/Citolab/qti-components/pull/576) [`6f1cf7c`](https://github.com/Citolab/qti-components/commit/6f1cf7c355cb1f7a585d1549400115c7060f1db9) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-item-link>` takes `disabled` (reflected), as the other test controls do: a click on a disabled link does not go to its item, and the link paints the disabled look and is announced disabled (`role="button"`, `aria-disabled`; a role the host sets is kept). A stamp template sets it per link with `?disabled="{{ … }}"`, for a host rule on which items the candidate may open ([#569](https://github.com/Citolab/qti-components/issues/569)). Host notes: [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md) (replaces `inert` on the Wikiwijs pages), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md).

## 10.0.0-next.83

### Patch Changes

- [#574](https://github.com/Citolab/qti-components/pull/574) [`bb57b8a`](https://github.com/Citolab/qti-components/commit/bb57b8aba16bfcf54cb91591250d1edade48d3a4) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` reports validity when the candidate ends an attempt, by End Attempt or by Next in a linear individual part, as the 10.0 notes already said: an interaction with too few answers now shows its message then (in the way `validation-display-mode` sets). Until now it reported only when `reportValidityAfterScoring` was `true`. That key is deprecated and honoured until 11: `false` still keeps the report back. A response change scored in the background and a time-up report only with `true`, as before; a part handed in does not report. Host notes: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [Peiling Lezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

## 10.0.0-next.82

### Patch Changes

- [#567](https://github.com/Citolab/qti-components/pull/567) [`1e82f2d`](https://github.com/Citolab/qti-components/commit/1e82f2db84fc52544fd58117ef7fa37cfa2fc906) Thanks [@herrKlein](https://github.com/herrKlein)! - A resumed item whose attempts are used takes no answer. The item is disabled before its interactions first render, and a choice interaction (choice, hottext, hotspot, graphic order) passed `disabled` and `readonly` on to its choices only when they changed after that render, so its choices still took a click and changed the response. They now take it from the first render, with `:state(disabled)` and `tabindex="-1"`; a choice authored disabled in an enabled interaction stays so.

## 10.0.0-next.81

### Major Changes

- [#565](https://github.com/Citolab/qti-components/pull/565) [`3fe3d1b`](https://github.com/Citolab/qti-components/commit/3fe3d1bdff1d6c48a7d5b80a93fe54b3a64e4e1c) Thanks [@herrKlein](https://github.com/herrKlein)! - The test plugins are in the umbrella: `import '@citolab/qti-components/extended'` registers every plugin of `@qti-components/extended` and exports their classes, next to the package root or `/corrections`. `@qti-components/extended` no longer has the umbrella as a peer: it imports the core packages like the others the umbrella bundles, and its `/react` entry is gone (the umbrella's `/react` lists the plugins). Hosts import the plugins through the umbrella and drop the second package; installing `@qti-components/extended` next to the umbrella loads a second copy of the test's context.

  The umbrella publishes its custom-elements manifest, the one Storybook reads and the JSX types are written from, as `dist/custom-elements.json` (`package.json` → `customElements`, export `./custom-elements.json`), so a host can check its markup against it from `node_modules` (for example with `wctools validate`). Multi-word attributes are kebab-case, as on our other elements: the labels of `test-show-correct-response` and `item-show-correct-response` are `show-correct-text`, `hide-correct-text` and `no-correct-response-text`, those of `item-show-candidate-correction` `show-candidate-correction-text`, `hide-candidate-correction-text` and `no-correct-response-text` (**breaking**: they were Lit's run-together defaults, `showcorrecttext` and so on, with no alias), and `requestTimeout` on `qti-test` reflects to `request-timeout`, the name `plans/host-api.md` gives it. The manifest and the JSX types now list attribute names markup can set; they listed the camelCase property names.

  Host migration: [qti-player](../plans/host-migration/qti-player.md) (also "The corrections buttons' label attributes are kebab-case"), [CitoTestUit](../plans/host-migration/citotestuit.md), [Examenkompas](../plans/host-migration/examenkompas.md), [Kennisnet](../plans/host-migration/kennisnet.md), [PeilingLezen](../plans/host-migration/peilinglezen.md) ("The test plugins are in the umbrella"). Decision: `plans/host-api.md` → "The umbrella bundles the test plugins as `/extended`; one custom-elements manifest".

## 10.0.0-next.80

### Minor Changes

- [#559](https://github.com/Citolab/qti-components/pull/559) [`647ade2`](https://github.com/Citolab/qti-components/commit/647ade280011aa37208df6be238b79030d0ed293) Thanks [@herrKlein](https://github.com/herrKlein)! - A simultaneous test part now records that it was handed in (issue [#558](https://github.com/Citolab/qti-components/issues/558)). `activeTestpart.submitted` in `<test-stamp>` (and `testParts[].submitted` in `computedContext`) is true once the part is submitted by `submit()` or by a time limit on the test or the part, and stays false in an individual part. The state keeps the parts handed in as `session.submittedParts` (optional; a state without it reads as none), so a resumed test still knows. `qc-test-part-submitted` is now sent for every whole-part hand-in, also with `items: []` when no item was opened; a second hand-in of the part sends nothing. Hosts that inferred the hand-in from `numAttempts` should read `activeTestpart.submitted`: [qti-player](../plans/host-migration/qti-player.md) ("A handed-in part is recorded"), recommended, nothing required. Decision: `plans/qti-decisions.md` Q-64.

### Patch Changes

- [#562](https://github.com/Citolab/qti-components/pull/562) [`e39b981`](https://github.com/Citolab/qti-components/commit/e39b981c77c198450e8eb5f278c6e244152050d9) Thanks [@herrKlein](https://github.com/herrKlein)! - An item shown again keeps its candidate-correction verdicts. With `showCandidateCorrection(true)` held on `qti-test`, an item that renders later got its answer back from the test's state, and that restore counted as a changed answer, so its verdicts went at once (a regression in `10.0.0-next.79`, from the fix for [#255](https://github.com/Citolab/qti-components/issues/255)). The first answer an interaction takes over from its item, when it held none before, is now where it starts: the verdicts are judged for it. A changed answer still takes them away.

## 10.0.0-next.79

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

- [#561](https://github.com/Citolab/qti-components/pull/561) [`b59f65a`](https://github.com/Citolab/qti-components/commit/b59f65ad48c1efb79fb2a093fc61c82551f4969c) Thanks [@herrKlein](https://github.com/herrKlein)! - The React and Solid JSX types of `<qti-test>` and `<qti-item>` now include the members their
  mixins declare: `state`, `view`, `startAt`, `clock`, the transform callbacks, `navigate` and
  `requestTimeout` on `qti-test`, and `view` on `qti-item`. Attribute-only props are no longer emitted
  as `undefined?:`. `state` is still typed as its getter, so set it in code, not as a prop.

## 10.0.0-next.78

### Minor Changes

- [#556](https://github.com/Citolab/qti-components/pull/556) [`f82cfa6`](https://github.com/Citolab/qti-components/commit/f82cfa6e7dc1ad10682bf1e365df22fa48dab44e) Thanks [@herrKlein](https://github.com/herrKlein)! - New `qc-item-attempt-ended` event: sent on the item after every counted attempt, once its outcomes are final, however the attempt ended (`<test-end-attempt>`, an end-attempt interaction, `processResponse()`, Next in a linear part, `submit()` of a simultaneous part). `detail` is `{ item, numAttempts, completionStatus }`. Not sent for a run that does not count or for `setOutcomes()`, and an unrendered item of a simultaneous part gets none (use `qc-test-part-submitted`). See the host migration note for adaptive items in `plans/host-migration/citotestuit.md`.

### Patch Changes

- [#555](https://github.com/Citolab/qti-components/pull/555) [`094dc88`](https://github.com/Citolab/qti-components/commit/094dc8855b759f28fc36b13101a3b50a337e95b4) Thanks [@herrKlein](https://github.com/herrKlein)! - `ref` in `@citolab/qti-components/react` takes a React ref (`ref={useRef<QtiTest>(null)}`), as it already did in `@qti-components/extended/react`. One manifest run writes the JSX types of both packages, and the umbrella's file was left without the widened `ref` once the extended package built after it ([#549](https://github.com/Citolab/qti-components/issues/549)). A host can drop its ref wrapper: see [CitoTestUit](../plans/host-migration/citotestuit.md#react-types-ref-takes-a-refobject-mixin-members-become-props-issues-549-551).

- [#554](https://github.com/Citolab/qti-components/pull/554) [`5851c63`](https://github.com/Citolab/qti-components/commit/5851c630efcd11cced5777cc2225ad997cd1d21b) Thanks [@herrKlein](https://github.com/herrKlein)! - Both packages have a README on npm: how to install and start a test, what is public (`plans/host-api.md`, the `qc-*` events, the `--qc-*` and `--button-*` tokens), where the migration notes and the qti-player cookbook are, and, for `@qti-components/extended`, which of a player's own features each plugin replaces.

- [#545](https://github.com/Citolab/qti-components/pull/545) [`79dd6d0`](https://github.com/Citolab/qti-components/commit/79dd6d08ff39c5fadcf59192761fe0ca1a1c0eb7) Thanks [@herrKlein](https://github.com/herrKlein)! - Interactions work again in older Chrome (125 and earlier). An interaction that had no element of its own to attach its validation message to passed itself as the anchor, and those browsers reject that with a `NotFoundError`. The error broke the inline choice, select point and position object interactions, and a choice interaction without choices. Now no anchor is passed in that case, and the browser attaches the message to the interaction itself, as before.

## 10.0.0-next.77

### Patch Changes

- [#529](https://github.com/Citolab/qti-components/pull/529) [`6692d99`](https://github.com/Citolab/qti-components/commit/6692d9918247ff5b817936bdb79d72dd4eac9415) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-printed-variable` in test-level content, such as `qti-test-feedback`, prints the test's outcome. Before, it read only an item's variables, so `<qti-printed-variable identifier="TEST_SCORE"/>` in test feedback printed nothing. Inside an item it still prints the item's variable. Found in [#197](https://github.com/Citolab/qti-components/issues/197).

## 10.0.0-next.76

### Minor Changes

- [#530](https://github.com/Citolab/qti-components/pull/530) [`991362c`](https://github.com/Citolab/qti-components/commit/991362cb7e781eb42d31ea41b3fcd756f4f42dd5) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-feedback>` shows the test's feedback (`qti-test-feedback`) where the host places it. With `access="atEnd"` (the default) it shows the end-of-test feedback that applies once the test is submitted; with `access="during"` the during-the-test feedback after each run of outcome processing. It shows a copy of the feedback's content, styled by the page, and is hidden while nothing applies. Before, a host had to read `getTestFeedback()` and render the feedback itself. Feedback on a test part counts for the whole test until test parts get their boundaries (roadmap 1 T7).

## 10.0.0-next.75

### Minor Changes

- [#528](https://github.com/Citolab/qti-components/pull/528) [`31b5648`](https://github.com/Citolab/qti-components/commit/31b56489048c0087379ab6c01c4b8cbb2b75758b) Thanks [@herrKlein](https://github.com/herrKlein)! - Every exported name `plans/host-api.md` does not list is tagged `@internal` (roadmap 5, phase 10); nothing changes at runtime, and the published `.d.ts` keeps them: the tag says a host cannot rely on them.

  - `@internal`: the Lit context objects `computedContext`, `configContext`, `qtiContext`, `sessionContext` and `testContext` (a host sets the contexts through the properties of the same name); `getItemByUri`; `dispatchPublic`, `listenPublic`, `PUBLIC_EVENTS`, `pluginState` and `controlStyles` from the plugin API, and the item events' `dispatchPublic` / `listenPublic`.
  - `@qti-components/test` now also exports the details of its public events, `NavigationTarget`, `NavigationFailure` and `StateRefusal`, with `PublicEventMap` and `PublicEventName`. Until now only the plugin API did.
  - `ModuleResolutionConfig` stays public: CitoTestUit imports it for `configurePci`.
  - The mixins QTI-Editor builds on and each interaction's `/styles` entry stay public where they are.

  Host-migration entries: `plans/host-migration/qti-player.md` (`test-color-scheme` and the plugin API).

## 10.0.0-next.74

### Minor Changes

- [#527](https://github.com/Citolab/qti-components/pull/527) [`a7fb880`](https://github.com/Citolab/qti-components/commit/a7fb88086a8ec7fb98d2a1f1fbf6ce8456459ef4) Thanks [@herrKlein](https://github.com/herrKlein)! - What the host API shrink (roadmap 5, phase 10) takes out of the public surface, and one field it adds. All of it came in during the 10.0 prereleases, so nothing needs an alias.

  - `ComputedItem.hasCorrectResponse` is typed and documented: true when a response declaration of the item has a correct response, or a mapping or area mapping with an entry. It was already set once the item is fetched; `<test-stamp>` templates read it as `item.hasCorrectResponse`.
  - `computedItemContext` moves from `@qti-components/base` to `@qti-components/base/internal` and leaves the umbrella's root: it is internal, like consuming `computedContext` as a Lit context. Our item plugins import it from there.
  - `--qc-color-order-placed`, `--qc-color-order-placed-content` and `--qc-color-order-placed-border` are no longer tier-1 inputs. A placed order chip keeps the chip's look; tokens only, so a host has no other knob for it (`plans/host-api.md` → Decided, "The shrink").

  Host-migration entries: `plans/host-migration/qti-player.md` (stamp fields).

## 10.0.0-next.73

### Patch Changes

- [#524](https://github.com/Citolab/qti-components/pull/524) [`198fb1f`](https://github.com/Citolab/qti-components/commit/198fb1fa505be312562692f5d1548d10a05ae7c5) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-choices-stacking-N` with `qti-orientation-vertical` keeps to N columns when the choices do not divide evenly: 4 choices in 3 columns now take 2 rows, filled top to bottom, instead of 4 columns (1EdTech Q2-L2-D214).

## 10.0.0-next.72

### Minor Changes

- [#521](https://github.com/Citolab/qti-components/pull/521) [`d719d62`](https://github.com/Citolab/qti-components/commit/d719d621d8c5bcb7627b1770acd49ae1a5734d49) Thanks [@herrKlein](https://github.com/herrKlein)! - The text entry's and extended text's field inherit the text size around them (it was a fixed `1rem`), like the buttons and the inline choice already did. A host sets `font-size` on `qti-test` or `qti-item` and every field follows; there is no size token (CONTRACT §8).

  Look: a field in text set larger or smaller than `1rem` now writes at that size.

## 10.0.0-next.71

### Patch Changes

- [#500](https://github.com/Citolab/qti-components/pull/500) [`b7b8ba8`](https://github.com/Citolab/qti-components/commit/b7b8ba8f7ec1889891a52f8ae86cbc2eaac97639) Thanks [@herrKlein](https://github.com/herrKlein)! - An interaction's `name` property reflects to the `name` attribute, as a native form control's does, so the form data follows a change of name. Before, setting `.name` left the form field under the old name.

## 10.0.0-next.70

### Major Changes

- [#509](https://github.com/Citolab/qti-components/pull/509) [`3bfb166`](https://github.com/Citolab/qti-components/commit/3bfb1666eb1d2bbf678729e33e5d262d1dfd8ec9) Thanks [@herrKlein](https://github.com/herrKlein)! - A hand-scored extended text takes its verdict from the item's score. With `showCandidateCorrection(true)`, the item compares `SCORE` with `MAXSCORE` (set with `setOutcomes`): at or above `MAXSCORE` correct, `0` or below incorrect, in between partially correct, and no verdict when either is missing or `MAXSCORE` is `0`. A score set while the verdicts show updates them, and a changed answer takes the verdict away.

  Breaking: the `candidate-correction` attribute on `qti-extended-text-interaction` (corrections build) is removed. Set the score with `setOutcomes` instead. See `plans/host-migration/kennisnet.md`, "A hand-scored open question takes its verdict from the score".

  `CorrectionConfig` and `CorrectResponseMode` are now public types of `@qti-components/corrections`, so a host can type the corrections keys it passes through `configContext` without a cast.

### Minor Changes

- [#508](https://github.com/Citolab/qti-components/pull/508) [`29adfc9`](https://github.com/Citolab/qti-components/commit/29adfc997f30402918bc20554cf069c4383331f5) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` has `showSolution(show, itemId?)`: a closed item whose `show-solution` is true enters QTI's solution state on request, and leaves it with `showSolution(false)`; the state holds while the candidate goes to other items and back. Anything else is refused with a warning. `delivery` has `showItemSolution`, the lifecycle table's `beginSolution` and `endSolution` for one item session. What the interactions show in the solution state comes in a later change (roadmap 5 phase 18; qti-decisions.md Q-56).

### Patch Changes

- [#502](https://github.com/Citolab/qti-components/pull/502) [`341faa1`](https://github.com/Citolab/qti-components/commit/341faa163716161d8153461094b673113d0af9df) Thanks [@herrKlein](https://github.com/herrKlein)! - Extended text checks `pattern-mask` the way text entry does: whether or not the item has a `data-patternmask-message`, against the whole response (an alternation such as `cat|dog` no longer matches `cats`), and a mask that is not a regular expression accepts no response instead of throwing (Q-55 in `plans/qti-decisions.md`). The check is shared from the interactions core.

- [#501](https://github.com/Citolab/qti-components/pull/501) [`7b5ee68`](https://github.com/Citolab/qti-components/commit/7b5ee684e4c05bbba1721124d931117393da5fa3) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-next>` and `<test-prev>` document their `--button-*` slots and the `button` part. The slots are host API (CONTRACT §8); the old `--test-button-*` names still work for one major.

## 10.0.0-next.69

### Patch Changes

- [#496](https://github.com/Citolab/qti-components/pull/496) [`dfdc0e4`](https://github.com/Citolab/qti-components/commit/dfdc0e40a8e90fadf926dde850e7cbd30faed7ee) Thanks [@herrKlein](https://github.com/herrKlein)! - An empty text entry is invalid when its response is null, as well as when it is the empty string. Before, an untouched or cleared field passed `validate()`.

## 10.0.0-next.68

### Patch Changes

- [#493](https://github.com/Citolab/qti-components/pull/493) [`13cd61d`](https://github.com/Citolab/qti-components/commit/13cd61d178be2b606c1a9253f30f2d92dfbc48e4) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-response-if`, `qti-response-else-if`, `qti-outcome-if` or `qti-outcome-else-if` whose condition is a boolean variable or base value applies only when it is `true`. Before, `false` was read as the string `'false'`, which is truthy, so `<qti-response-if><qti-variable identifier="HINT"/>` ran whenever HINT had a value. The spec's own adaptive examples test booleans this way. Fixes [#340](https://github.com/Citolab/qti-components/issues/340).

## 10.0.0-next.67

### Major Changes

- [#492](https://github.com/Citolab/qti-components/pull/492) [`8e9f455`](https://github.com/Citolab/qti-components/commit/8e9f455aff6536b1721e40c4fac1d0b741ba7baa) Thanks [@herrKlein](https://github.com/herrKlein)! - In a test part with `submission-mode="simultaneous"` the results of the background response processing are held until the part is submitted (QTI 3 info model §2.8.2): before `submit()` or time-up an item's outcomes, a `qti-printed-variable` and the test's outcomes keep their values, and no `qc-item-outcomes-changed` is sent. The held outcomes are kept per item in the state, `QtiTestStateItem.pendingOutcomes` and `ItemDeliveryState.pendingOutcomes` (new, optional), so a resumed part still scores the items not opened again; `submit()` and time-up apply them before `numAttempts`, `completionStatus` and the test's outcome processing. `qti-response-processing`'s `processResponse({ numAttempts, endsAttempt: false })` returns the outcomes instead of sending `qc-item-set-outcomes`. A host that reads scores from a saved state must save it after `submit()`. Host migration: the "A simultaneous part holds its scores until it is submitted" entries in [CitoTestUit](plans/host-migration/citotestuit.md), [Examenkompas](plans/host-migration/examenkompas.md), [Kennisnet](plans/host-migration/kennisnet.md), [PeilingLezen](plans/host-migration/peilinglezen.md) and [qti-player](plans/host-migration/qti-player.md). Decision: `plans/qti-decisions.md` Q-3.

### Patch Changes

- [#466](https://github.com/Citolab/qti-components/pull/466) [`8310fad`](https://github.com/Citolab/qti-components/commit/8310fad36e8058c5a0c9ba2b250e8de9c5a0111b) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - A record response no longer keeps NULL fields. QTI has no NULL field, so a field with a NULL value is not part of the record, and a record without fields is NULL (1EdTech/qti-documentation#18):

  - A field a PCI reports as `"base": null`, or as a list without values, is left out of the stored record. It was stored as `field: null`.
  - A `qti-value` with no text in a record's `qti-default-value` is left out of the record. It was stored as `field: ''`.
  - A record left with no fields is NULL. A PCI that reports only NULL fields (a graph with no points plotted) now leaves the response NULL, so `qti-is-null` on it is true and the item counts as unanswered. Before, the record of NULL fields counted as a response.

  `qti-field-value` on a left-out field is NULL, as it was for a NULL field, so scoring a record that still has fields does not change.

## 10.0.0-next.66

### Major Changes

- [#487](https://github.com/Citolab/qti-components/pull/487) [`c999541`](https://github.com/Citolab/qti-components/commit/c999541f87d84fb517e5245df1698f42a6bffe53) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-order-interaction`'s response is QTI's ordered response: the placed choices in slot order, without the slots left open (`['A']`, not `['', '', 'A']`; `[]` when nothing is placed). A slot left open before a placed choice is the interaction's state: the positions as JSON (`'["","","A"]'`, `null` without a gap) in the item's `state` under the response identifier and in `interactionState` of `qti-test`'s `state`, so a resume shows the gaps again. A 9.x state with `['', '', 'A']` still restores with its gaps. The drag-drop mixin's `saveResponse` takes the interaction state as a second argument. Host migration: the "An order's response has no gaps" entries in [CitoTestUit](plans/host-migration/citotestuit.md), [Examenkompas](plans/host-migration/examenkompas.md), [Kennisnet](plans/host-migration/kennisnet.md), [PeilingLezen](plans/host-migration/peilinglezen.md) and [qti-player](plans/host-migration/qti-player.md). Decision: `plans/qti-decisions.md` Q-1.

## 10.0.0-next.65

### Patch Changes

- [#485](https://github.com/Citolab/qti-components/pull/485) [`01e6fef`](https://github.com/Citolab/qti-components/commit/01e6fef259f5482e8cb954053ef1169b1abb42fe) Thanks [@herrKlein](https://github.com/herrKlein)! - The custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`), list every attribute an element handles. No behaviour changes, except that `<qti-template-processing>` no longer logs a `template` attribute, which QTI does not define there.

  - `<qti-associate-interaction>`, `<qti-graphic-gap-match-interaction>` and `<qti-order-interaction>` list the attributes they inherit (`response-identifier`, `disabled`, `readonly`, `name` and the rest); the analyzer missed them because the mixin chain went through a `const`.
  - Attributes read with `getAttribute` are documented with `@attr`: `identifier` on `<qti-variable>`, `<qti-correct>` and the `qti-set-*` rules, `include-lower-bound` and `include-upper-bound` on `<qti-equal>`, `figures` on `<qti-equal-rounded>`, `field-identifier` on `<qti-field-value>`, `definition` on `<qti-custom-operator>`, `href` on `<qti-stylesheet>`, `template` on `<qti-response-processing>`, `width` and `height` on `<qti-custom-interaction>`, `title` on `<qti-assessment-section>`, and `section-identifier`, `include-category`, `exclude-category` (plus `variable-identifier` and `weight-identifier`) on `<qti-number-selected>`, `<qti-number-presented>` and `<qti-test-variables>`.

## 10.0.0-next.64

### Minor Changes

- [#479](https://github.com/Citolab/qti-components/pull/479) [`95af3ee`](https://github.com/Citolab/qti-components/commit/95af3eec8cd785580b674a7060115b48c546353d) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-order-interaction` reads QTI's `min-choices` and `max-choices` (info model §5.97), as `minChoices` and `maxChoices`. Without `min-choices` every choice must be ordered for a valid response and `max-choices` is ignored; before, an order was valid once one choice was placed. `min-associations`, `max-associations` and their `data-*-associations-message` attributes are no longer read on order, with no alias; the messages are `data-min-selections-message` and `data-max-selections-message`. The drag-drop mixin gets `validityMessageAttributes(kind)` so an interaction can name its own message attributes. Host migration: the "Order reads only `min-choices` and `max-choices`" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen, qti-player).

## 10.0.0-next.63

### Patch Changes

- [#473](https://github.com/Citolab/qti-components/pull/473) [`88bf7b6`](https://github.com/Citolab/qti-components/commit/88bf7b697283fbc5725c1f93a7212459770eb41f) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-multiple` and `qti-ordered` work as QTI 3 says (issue [#393](https://github.com/Citolab/qti-components/issues/393)): a container argument adds its values one by one instead of nesting (`multiple(QUESTIONED, SUSPECT)` gives `TESS, TOM, BAKER`, not `"TESS,TOM", BAKER`), NULL arguments are ignored, and with no arguments or only NULL ones the result is NULL. Around another operator a NULL container is a NULL operand, so `qti-is-null` is true and `qti-container-size` is 0.

  A `qti-set-outcome-value` in a test's outcome processing sets a `multiple` or `ordered` outcome to the value instead of appending it, so a container no longer nests and a NULL outcome no longer throws. On an item and a test, NULL set into a container outcome leaves it NULL instead of a container holding NULL; this also applies to `setOutcomes` on `qti-item`. The deprecated `qti-test.updateOutcomeVariable` still appends, but no longer throws on a NULL outcome. Host migration: the "`qti-multiple` and `qti-ordered` flatten" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen, qti-player).

## 10.0.0-next.62

### Patch Changes

- [#477](https://github.com/Citolab/qti-components/pull/477) [`b192191`](https://github.com/Citolab/qti-components/commit/b1921916918755b3f203d0effd7edfd57ef6aad4) Thanks [@herrKlein](https://github.com/herrKlein)! - Selection and ordering at test load (`qtiTransformTest`) read only the QTI 3 element and attribute names. They no longer also match the QTI 2.x spellings `assessmentItemRef`, `assessmentSection`, `selection`, `ordering`, `itemSessionControl` and `keepTogether`. Only QTI 3 is supported; a test in 2.x names never rendered, so nothing that worked changes.

## 10.0.0-next.61

### Major Changes

- [#468](https://github.com/Citolab/qti-components/pull/468) [`63ee5d1`](https://github.com/Citolab/qti-components/commit/63ee5d1568d4164c9d239e1f7f1e8ff05bdeb157) Thanks [@herrKlein](https://github.com/herrKlein)! - `view` is a property on `qti-test`, with a `view` attribute, as on `qti-item`: who looks at the test (`candidate` by default, `scorer`, …). It shows the matching `[view]` content and reaches plugins as `computedContext.view`. It is an input, never stored in `state` and not reflected. The `qc-test-switch-view` request sets it.

  **Breaking:** `sessionContext.view` follows `view` and is never read back. Assigning a `sessionContext` with another `view` no longer switches the view (set `view` instead), and restoring a session context no longer resets it.

  `testContext` and `sessionContext` on `qti-test`, and the `TestContext`, `ItemContext` and `SessionContext` types, are deprecated and go in the next major. Reading them keeps working. Use `state` to persist, `computedContext` in a plugin, and `item(id)` for one item. `computedContext` keeps its name. Host migration: the "`testContext` and `sessionContext` deprecated; `view` on `qti-test`" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen).

## 10.0.0-next.60

### Major Changes

- [#464](https://github.com/Citolab/qti-components/pull/464) [`cb6b8b9`](https://github.com/Citolab/qti-components/commit/cb6b8b9a3612b6734ba4473840f8eade29bfb91e) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`, `qti-extended-jsx.d.ts`), list only public members. Private, protected, `#private` and static members are gone everywhere. A QTI element keeps only its attribute-backed properties (its QTI attributes, and `response`, `disabled`, `readonly` and `name` on the form-associated interactions), so `value`, `configContext`, `validate()`, `saveResponse()`, `calculate()` and similar internals are no longer JSX props or Storybook controls. Our own elements list only what the host API names, plus the attributes of controls and plugins.

  - `checkDisabled()` on `<test-next>`, `<test-prev>` and `<test-end-attempt>`, and `sectionItems` and `itemIndex` on the first two, are `#private`. `<test-view-toggle>`'s `_switchView()` and `myTemplate`, and `<test-scoring-buttons>`' `myTemplate`, are `#private` too.
  - Tagged `@internal`, so out of the manifest but still on the class: `updateAssessmentItemView` on the correction elements, the `computedContext` of the correction and print controls, `_internalDisabled` and `_handleTestElementChange` on the navigation controls, `testDoc` and `testXML` on `<test-container>`, `itemDoc` on `<item-container>`, and `_ttsContext` on `<test-item-to-speech>`.
  - `<test-lock>`'s `unlock()` is now part of the host API.

## 10.0.0-next.59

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

## 10.0.0-next.58

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

## 10.0.0-next.57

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

## 10.0.0-next.56

### Major Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

## 10.0.0-next.55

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

## 10.0.0-next.54

### Major Changes

- [#444](https://github.com/Citolab/qti-components/pull/444) [`e147d04`](https://github.com/Citolab/qti-components/commit/e147d040f83965a80e912769c7c1516c0d31e2cf) Thanks [@herrKlein](https://github.com/herrKlein)! - Delivery options are attributes on `qti-test` and `qti-item`: `validation-display-mode`, `disable-at-max-choices`, `allow-reorder`, `inline-choice-prompt`, `inline-choice-autosize`, `pci-sandbox` and `pci-allow`, plus `info-item-category`, `timing-save-interval` and `pause-when-hidden` on `qti-test`. Each has a camelCase property that reflects to it. `configContext` is now a view over them. Reading it builds the object from the attributes. **Breaking:** assigning it sets only the keys it names (`undefined` removes one) and keeps the others, where it used to replace the whole object. `pciIframe` reads and writes `pci-sandbox` and `pci-allow`. Keys that are no attribute, such as the corrections options, pass through as given.

  Deprecated until 11, each warns once:

  - `disableAfterMaxReached` and `disableAfterIfMaxChoicesReached`: use `disableAtMaxChoices`.
  - `reportValidityAfterScoring`.
  - `auto-score-items` on `test-navigation`.
  - `require-answer` on `test-end-attempt`.

  `test-navigation.configContext` is now a deprecated alias of the test's, so options set there reach the interactions, which they did not before. Host migration: `plans/host-migration/` (citotestuit, kennisnet, examenkompas, peilinglezen and qti-player, "Delivery options are attributes", roadmap 5 phase 6).

## 10.0.0-next.53

### Patch Changes

- [#366](https://github.com/Citolab/qti-components/pull/366) [`3d3e44f`](https://github.com/Citolab/qti-components/commit/3d3e44f57ed77288e772b1d5467055efac9bd404) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - The QTI 3 shared CSS classes `qti-bordered`, `qti-well` and `qti-underline` now render. The shared sheet (qti3p0.css, 1EdTech's, left untouched) paints them with `--table-border-color`, `--well-bg`, `--well-border`, `--well-box-shadow` and `--foreground`, which nothing declared, so a table or block the author marked bordered showed no border and a well had no fill or frame. They are now declared with the spec's own example values (`native.css`, also inlined into the PCI iframe), and in the theme `--table-border-color` follows `--qti-border-color`. Hosts that declared `--table-border-color` themselves as a workaround can drop it; declaring any of these still overrides the default.

## 10.0.0-next.52

### Patch Changes

- [#431](https://github.com/Citolab/qti-components/pull/431) [`3d0e673`](https://github.com/Citolab/qti-components/commit/3d0e6735b8acc70d44ff22ddd32debe2f08344e6) Thanks [@herrKlein](https://github.com/herrKlein)! - A `<test-next>` added while a test is already running (a host that swaps its footer buttons back in after an overview) no longer throws on connect; it shows the right enabled state at once.

## 10.0.0-next.51

### Patch Changes

- [#365](https://github.com/Citolab/qti-components/pull/365) [`13f8313`](https://github.com/Citolab/qti-components/commit/13f8313f4fcf0ef2f42722fb1909f9116cd265e0) Thanks [@denisebroekman](https://github.com/denisebroekman)! - The PCI iframe keeps its native frame role: it no longer has `role="application"`, so screen-reader users can still move through the PCI by headings and landmarks. A PCI that is a desktop-like widget sets `role="application"` on its own container inside its document. The redundant `aria-hidden="false"` is gone too.

  Each PCI frame now has its own name, set as its `title` (and as the frame document's `<title>`): the `aria-labelledby` or `aria-label` authored on the interaction, else its `qti-prompt`, else "Interactive question N", N counting the PCIs in the item. It used to be "QTI PCI Iframe" for every PCI.

## 10.0.0-next.50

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

## 10.0.0-next.49

### Major Changes

- [#414](https://github.com/Citolab/qti-components/pull/414) [`cb7d5f3`](https://github.com/Citolab/qti-components/commit/cb7d5f3ff9c0d8af492ee6c9f617f0f0ea90ad09) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` keeps the candidate's values in one live `DeliveryState` (roadmap 1, T8d2): each item's variables, interaction state and comment, and the test outcomes. `testContext` is derived from it after every write, at once, so the next rule of an outcome processing run reads the write before it; `state` reads its items and outcomes through the conversion and keeps the same JSON.

  Breaking: `testContext` is read only. Assigning it restores nothing and logs a console warning; to resume, assign `state` (a 9.x context: `state = stateFromContexts(testContext, sessionContext)`). Fields a host writes onto its items are gone the next time the item changes. Its values are QTI's strings, as `state` always had them: a number passed to `updateItemVariables` reads back as `'3'`. `updateItemVariables` and `updateOutcomeVariable` keep working. Hosts: `plans/host-migration/citotestuit.md`, `kennisnet.md`, `examenkompas.md` and `peilinglezen.md` → "`testContext` is read only".

## 10.0.0-next.48

### Minor Changes

- [#417](https://github.com/Citolab/qti-components/pull/417) [`e8a4ffb`](https://github.com/Citolab/qti-components/commit/e8a4ffb8e7bcc17a92c16766c9f2f17fb2e329b8) Thanks [@herrKlein](https://github.com/herrKlein)! - `showCorrectResponse(show)` and `showCandidateCorrection(show)` on the `qti-test` and `qti-item` that the corrections build registers (roadmap 5, phase 3). A host calls the host element instead of reaching into a container's shadow root for the item: `qti-test` applies it to every rendered item, `qti-item` to its item. What was asked holds until the next call, also through navigation and for an item rendered later; scorer view still shows the answer key.

  Host migration: [citotestuit](../plans/host-migration/citotestuit.md), [kennisnet](../plans/host-migration/kennisnet.md).

## 10.0.0-next.47

### Minor Changes

- [#409](https://github.com/Citolab/qti-components/pull/409) [`c961f3a`](https://github.com/Citolab/qti-components/commit/c961f3a09677da7c2207bb7fd7fd772b428fd4b2) Thanks [@herrKlein](https://github.com/herrKlein)! - A `DeliveryState` holds the candidate's values (roadmap 1, T8d1): the test `outcomes`, and per item its `variables` as they are now (`{ identifier, type?, value }`, in the item's order, as `QtiTestState` keeps them), its `submitted` variables at the last submission (QTI 3 info model §7.47; null before the first), and its `interactionState` and `comment` when it has them. `createDeliveryState` starts them empty; `parseDeliveryState` checks them and refuses a state without them (0.x: the version stays 1, since nothing stores a `DeliveryState` yet). New exports: `DeliveryValue`, `DeliveryVariable`, `DeliveryOutcome`, `DeliveryVariableType` and `DELIVERY_VARIABLE_TYPES`. `qti-test` does not use them yet (T8d2).

### Patch Changes

- [#410](https://github.com/Citolab/qti-components/pull/410) [`603f2a1`](https://github.com/Citolab/qti-components/commit/603f2a180e86e4eacb61062afc880bc3520c5b37) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-default` reads an item variable the way `qti-variable` does (QTI 3 info model §7.47):
  `Q01.2.SCORE` is the default of the second instance of a `with-replacement` item, and an item-ref
  or variable identifier with a `.` in it resolves. Before, it split on `.` and gave NULL for both.

## 10.0.0-next.46

### Minor Changes

- [#412](https://github.com/Citolab/qti-components/pull/412) [`496c830`](https://github.com/Citolab/qti-components/commit/496c8300549006ef54c7b0b1e54e863661ce3c74) Thanks [@herrKlein](https://github.com/herrKlein)! - When a `max-time` runs out in a part with `submission-mode="simultaneous"` (roadmap 1, T5 follow-up on T6), the items under the limit are now submitted before their sessions close: each opened item's one attempt is counted (`numAttempts` 1, `completionStatus` `completed`), as when the candidate hands in the part, and nothing is scored again, since those answers were scored as they changed. Before, they closed with no attempt counted, and a later `submit()` left them so. A limit on the test or on that part submits the whole part and sends `qc-test-part-submitted`; one on a section or an item submits only its items. Documented on the site's qti-test → Time limits page. Host migration: [kennisnet](../plans/host-migration/kennisnet.md), [citotestuit](../plans/host-migration/citotestuit.md), [peilinglezen](../plans/host-migration/peilinglezen.md), [examenkompas](../plans/host-migration/examenkompas.md), [qti-player](../plans/host-migration/qti-player.md), all "nothing required".

## 10.0.0-next.45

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

## 10.0.0-next.44

### Major Changes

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

## 10.0.0-next.43

### Minor Changes

- [#406](https://github.com/Citolab/qti-components/pull/406) [`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` measures the time spent under `qti-time-limits` (roadmap 1, T5b). A test with time limits saves a stopwatch for the test, each part and section entered, and each item (counting only while its session is interacting) in `state.session.timing`, folded in up to the moment `state` is read; it is saved when the page is hidden and every 10 seconds, which the new `timingSaveInterval` option changes (`0`: only when hidden), and the time the test was closed never counts after a restore. Time keeps running in a hidden tab unless the new `pauseWhenHidden` option is set (both in `ConfigContext`, `qti-test` only). A test without time limits saves no timing. `computedContext.time`, and `time` on each part, section and item, gives the time spent and left in seconds, whether it expired, and whether `min-time` is met (`ComputedTimeLimit` in `@qti-components/base`). The new `clock` property (`{ now(): number }`, the browser's monotonic clock by default) is where the time is read from; `syncedClock(serverNow)` from `@qti-components/delivery` keeps to a server's time. The delivery timing functions now take any record with the timing fields (`TimingState`, `StoredTiming`), so a runtime's own state works with them. Running out of time does not end anything yet (T5b2). Host migration: [kennisnet](../plans/host-migration/kennisnet.md), [citotestuit](../plans/host-migration/citotestuit.md), [peilinglezen](../plans/host-migration/peilinglezen.md), [examenkompas](../plans/host-migration/examenkompas.md), [qti-player](../plans/host-migration/qti-player.md), all "nothing required".

- [#406](https://github.com/Citolab/qti-components/pull/406) [`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53) Thanks [@herrKlein](https://github.com/herrKlein)! - When a `max-time` runs out without `allow-late-submission` (roadmap 1, T5b), `qti-test` ends what it limits through the item session lifecycle: the item on screen in an individual part is scored as it stands (once: not when it was scored already and its responses did not change), then every item session under the test, part, section or item-ref is closed and its item disabled, and `qc-test-time-up` (`{ scope, identifier }`, new) is sent once per limit, and again after a state whose time was up is restored. A closed item's `qc-test-end-attempt` is refused and its changes are not auto-scored. The test is not submitted: a host listens for the event, or places `<test-time-up>`. In `@qti-components/delivery`, `closedByTimeUp` and `timeUps` say which item instances and which levels a time-up ends, and `ItemSessionFacts.timeUp` closes a session (`followItemSession`, `endItemAttempt`) and seeds a restored one closed. New site page: qti-test → Time limits. Host migration: [kennisnet](../plans/host-migration/kennisnet.md), [citotestuit](../plans/host-migration/citotestuit.md), [peilinglezen](../plans/host-migration/peilinglezen.md), [examenkompas](../plans/host-migration/examenkompas.md), [qti-player](../plans/host-migration/qti-player.md), all "nothing required".

## 10.0.0-next.42

### Minor Changes

- [#405](https://github.com/Citolab/qti-components/pull/405) [`e382534`](https://github.com/Citolab/qti-components/commit/e382534e2eed087c3f3ef55ce66dfd4b6dbfa909) Thanks [@herrKlein](https://github.com/herrKlein)! - A test part with `submission-mode="simultaneous"` is a paper exam, as QTI 3 says (info model §2.8.2, §5.159; implementation guide §4.1; roadmap 1, T6):

  - Every item is scored in the background when it is first shown, and again on every response change, without ending the attempt: the item's outcomes follow the answer, `numAttempts` stays 0 and `completionStatus` is not set to `completed`, so a saved state holds the scores at any moment. An item whose `SCORE` is `external-scored` is left alone, as before. `auto-score-items` adds nothing there.
  - No feedback shows until the part is submitted (`rules.mayShowFeedback` is false); then `show-feedback` decides. `<test-scoring-feedback>` shows only `data-in-progress` until then.
  - Nothing ends an attempt before the part is submitted: `<test-end-attempt>` and `qti-end-attempt-interaction` are disabled, and `qc-test-end-attempt` is ignored with a warning. Items are not locked.
  - `submit()` / `qc-test-submit` submits the part first (`submitTestPart`): each item the candidate opened gets `numAttempts` 1, a non-adaptive one `completionStatus` `completed`, and is locked; an item never opened stays `not_attempted`. The new notification `qc-test-part-submitted` (`{ testPart, items }`) is sent per part, before the test's outcome processing.
  - Adaptive items are not compatible with a simultaneous part (§5.159); they run as a single attempt, without their loop.

  `@qti-components/delivery` (0.x): `hasAttemptsLeft` gives a simultaneous part one attempt, and `itemRules` shows no feedback there before the session is over. Host migration: "A simultaneous part is a paper exam (roadmap 1, T6)" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

### Patch Changes

- [#404](https://github.com/Citolab/qti-components/pull/404) [`1ef4806`](https://github.com/Citolab/qti-components/commit/1ef48067b939c5c2eeca44e0e37d81ba9af79921) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-variable` looks up a variable of one instance of an item selected more than once
  (`with-replacement`) as `ITEMREF.n.VAR`, e.g. `Q01.2.SCORE` for the clone `Q01#2` (QTI 3 info model
  §7.47). A plain `Q01.SCORE` on such an item is NULL, with a console warning, instead of the first
  instance's value. An item-ref or variable identifier with a `.` in it now resolves too: the item-ref
  is the longest prefix that names one, and the rest is the variable (roadmap 1 T8c).

## 10.0.0-next.41

### Major Changes

- [#403](https://github.com/Citolab/qti-components/pull/403) [`2e1a163`](https://github.com/Citolab/qti-components/commit/2e1a163e16d049ecde28a1d53e30b3f33e2866c7) Thanks [@herrKlein](https://github.com/herrKlein)! - Sequencing between items follows QTI 3 implementation guide §4.5.3 and runs on the test model (roadmap 1, T8b). `@qti-components/delivery` gains `nextItem`, `firstItem` and `sequencingErrors` (with JSON vectors), and the test model gains each level's `preConditions`, `branchRules` and, on a section merged from a `qti-assessment-section-ref`, `fromSectionRef`; `qtiTransformTest` marks such a section `data-qc-section-ref`. Breaking: a test whose `qti-branch-rule` targets something QTI forbids (back, into another test part, a part rule to anything but a later part, or inside a referenced section from outside it; info model §2.8.3.2, §7.5; impl. guide §4.5.3) no longer loads. A test part's pre-conditions and branch rules now count when the candidate moves on to the next part, from the last item of a linear part or from anywhere in a nonlinear one, and on a fresh start. Host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md).

## 10.0.0-next.40

### Minor Changes

- [#401](https://github.com/Citolab/qti-components/pull/401) [`45b17a9`](https://github.com/Citolab/qti-components/commit/45b17a960810d5abc06df9e404eb9955e4cd650f) Thanks [@herrKlein](https://github.com/herrKlein)! - `submitTestPart` (experimental): submits a part with simultaneous submission as a whole, as QTI 3 says (info model §2.8.2, §2.9; implementation guide §4.1). Every item the candidate opened has its one and only attempt counted (its responses were already processed in the background while the part ran), an item never opened is closed with its NULL responses and counts no attempt, and every item session ends closed; the effects ask for outcome processing once. A part with individual submission is refused. JSON vectors in `part-submission.vectors.json`. Nothing calls it yet; `qti-test` submits simultaneous parts with it from roadmap 1 T6.

- [#400](https://github.com/Citolab/qti-components/pull/400) [`36dd2ba`](https://github.com/Citolab/qti-components/commit/36dd2ba9d54fab45c2dda8a5cd48459f00867ea4) Thanks [@herrKlein](https://github.com/herrKlein)! - The test's outcome processing runs each time the candidate submits an item in an individual test part, right after the item's response processing (QTI 3 info model §2.9; roadmap 1, T8a). Branch rules and pre-conditions that read a test outcome now see the item just submitted, as implementation guide §4.5.3 orders it, and `getOutcome()` returns current test outcomes during the test, not only after `submit()`. Every run starts from the declared defaults, so a test outcome set from outside (`updateOutcomeVariable`) is replaced at the next submission. A simultaneous part is processed when the part is submitted (T6). No surveyed host reads test outcomes during the test, so no host has to change.

## 10.0.0-next.39

### Minor Changes

- [#398](https://github.com/Citolab/qti-components/pull/398) [`2161982`](https://github.com/Citolab/qti-components/commit/21619821c44116735bac9d2878a57e2d8773aa92) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` takes the test's URL as `src`: `<qti-test src="assessment.xml"><test-container></test-container></qti-test>`.
  Changing `src` loads another test. `test-url` / `testURL` on `test-container` is a deprecated alias,
  used while the test has no `src` and removed in 11; it warns once per container. Host migration:
  [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md),
  [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

- [#395](https://github.com/Citolab/qti-components/pull/395) [`0dde6bb`](https://github.com/Citolab/qti-components/commit/0dde6bb99634a34098d9bdefad905895ad2a8821) Thanks [@herrKlein](https://github.com/herrKlein)! - The delivery package reads and measures time limits (roadmap 1, T5a). The test model reads `qti-time-limits` where the test, a test part, a section or an item-ref declares it (`timeLimits`, with `minTime` and `maxTime` in seconds or null, and `allowLateSubmission`), never inherited. A `DeliveryState` holds `timing` (a stopwatch for the test and for each part and section entered) and each item's `duration` (the time its session was `interacting`), in milliseconds from the injected clock: `spent` plus the start of the running stretch, so time is measured, never counted by a timer. `createDeliveryState` starts them stopped; `parseDeliveryState` refuses a state without them (0.x: the version stays 1, since nothing stores a `DeliveryState` yet). New pure functions: `followTiming` runs each stopwatch exactly when it should, `checkpointTiming` folds the running stretches in for storing, `resumeTiming` stops them where a stored state left off (the time a test was closed never counts), and `timeLimitRules` answers per level the time spent and left, whether it expired, whether time is up (without `allow-late-submission`) or the response is late (with it), and whether `min-time` is met, which is reported only. `qti-test` does not use them yet (T5b). The timing vectors cover all of it.

## 10.0.0-next.38

### Patch Changes

- [#397](https://github.com/Citolab/qti-components/pull/397) [`7ddd0d2`](https://github.com/Citolab/qti-components/commit/7ddd0d2c4e4e733a1d4c4b98531160419fbdd0f2) Thanks [@herrKlein](https://github.com/herrKlein)! - The core no longer knows the corrections package (roadmap 5 phase 3, [#245](https://github.com/Citolab/qti-components/issues/245)). The rule that hides the
  bank of an answer-key clone moved from the order, match, gap-match and associate interactions into
  their correction classes, and the text-entry interaction's `answer-key` element is now rendered by
  `QtiTextEntryInteractionCorrection` (the base renders nothing there; nothing filled it without the
  corrections package). What a page shows is unchanged, with or without corrections. No host has to
  change anything.

## 10.0.0-next.37

### Minor Changes

- [#394](https://github.com/Citolab/qti-components/pull/394) [`a441127`](https://github.com/Citolab/qti-components/commit/a4411276b1fe4b300e90934012d10c4c8c5acac6) Thanks [@herrKlein](https://github.com/herrKlein)! - The theme's tier-1 inputs (`--qc-*`) now have one source, `qc.tokens.json`, in the W3C Design Tokens
  Format 2025.10. Both packages publish it, as `@qti-components/theme/tokens.json` and
  `@citolab/qti-components/tokens.json`: every input with its default, its description and its old
  name. The colours, `px`/`rem` lengths, numbers and border style are format tokens a design tool can
  take; the inputs whose default is CSS the format cannot hold (`em`, `url()`, `calc()`, `color-mix()`,
  `inherit`) carry it as a string. The theme's CSS is generated from it and declares the same values as
  before: no input, default or old `--cito-*` name changes. See `CONTRACT.md` §8.

## 10.0.0-next.36

### Major Changes

- [#391](https://github.com/Citolab/qti-components/pull/391) [`edc5427`](https://github.com/Citolab/qti-components/commit/edc5427dfc3b01fd7e15f63726776b623a975a83) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-stamp>`'s view is typed and derived from `computedContext` (roadmap 1, T2a). `stampContext` keeps its keys (`view`, `test`, `activeTestpart`, `activeSection`, `activeItem`) and is exported as the `StampContext` type; it holds only the test part the candidate is in. The documented contract is `view`, `test.title`, `test.plugins`, `activeTestpart.items` (every item of the part in document order, each its computed entry without `variables`), `activeTestpart.sections` (flat, with `parentId`, `depth` and their own items) and `activeItem`; other keys stay but are outside it. `<test-item-link>` and `<test-section-link>` are documented as the links a template stamps. `test` now holds only `identifier`, `title` and `plugins` (no `view` or `itemElement`). The stamp's event is now `qc-stamp-context-updated`; `qti-stamp-context-updated` is sent next to it with the same `detail` until the next major (host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md)).

## 10.0.0-next.35

### Major Changes

- [#385](https://github.com/Citolab/qti-components/pull/385) [`25d613b`](https://github.com/Citolab/qti-components/commit/25d613b655545abcf6e884711411b6ffcfbb925c) Thanks [@herrKlein](https://github.com/herrKlein)! - `computedContext` is the tree of the test (roadmap 1, T2d). `testParts[].sections` nest as the test nests them, and each section's `content` holds its item-refs and subsections in document order (`kind: 'section' | 'item'`); a section has `visible`, and no `items` of its own any more. Each item gains `kind: 'item'` and `instance`, which is what the candidate's state, `navItemRefId`, `navigateTo` and `itemElement` name it by: the item-ref identifier, or `item-3#2` for a `with-replacement` clone, whose `identifier` is now the item-ref it copies (`item-3`). `itemOrder` and `allowSkipping` on parts and sections are removed (an item's `sessionControl.allowSkipping` is the one that applies), and the types (`ComputedContext`, `ComputedTestPart`, `ComputedSection`, `ComputedItem`) are read-only. A context a host builds by hand (in its tests) nests its sections the same way and gives each item `kind: 'item'`, `instance`, `index`, `active` and `categories`, now required: without `kind` the helpers below find no items. For flat reading, `@qti-components/test` and its `plugin-api` export `itemsInOrder(testPart)`, `sectionsInOrder(testPart)`, `activeTestPart`, `activeSection` and `activeItem`; a reader of `part.sections.flatMap(section => section.items)` calls `itemsInOrder(part)`. The plugins and controls read the tree through them. `<test-stamp>` keeps its template names, and `activeTestpart.items` now follows document order. `<test-scoring-feedback>` shows its `data-informational` text for an item in `config.infoItemCategory`, no longer for a `category` field only host data set, and nothing for such an item when `data-informational` is not set (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

### Minor Changes

- [#388](https://github.com/Citolab/qti-components/pull/388) [`7dd6bb8`](https://github.com/Citolab/qti-components/commit/7dd6bb880d29e502315b26a4d4f4d6a5b66ae567) Thanks [@herrKlein](https://github.com/herrKlein)! - Each item in a `DeliveryState` carries its session (roadmap 1, T3d): `lifecycle` (one of `ITEM_LIFECYCLE_STATES`), `numAttempts` (the attempts ended so far) and `completionStatus` (one of the new `COMPLETION_STATUSES`). `createDeliveryState` starts every item `initial`, with no attempts and `not_attempted`; `parseDeliveryState` refuses an item without them or with a value QTI does not have (0.x: the version stays 1, since nothing stores a `DeliveryState` yet). The internal conversion from a version 1 `QtiTestState` derives each item's state from its attempts, session control and position. What a session may do (the can\* answers) stays derived (`itemRules`), never stored. The state vectors cover all of it.

## 10.0.0-next.34

### Minor Changes

- [#386](https://github.com/Citolab/qti-components/pull/386) [`bf60867`](https://github.com/Citolab/qti-components/commit/bf60867e121551d107d161b03f88ea4a3437ef4f) Thanks [@herrKlein](https://github.com/herrKlein)! - `allow-comment` is carried (roadmap 1, T3c): a host or plugin sends `qc-test-update-comment` `{ itemId, comment }` from inside `<test-navigation>` (`null` clears it); the comment is kept in the item's state, in `QtiTestState` (`test.items[].comment`, also read by `stateFromContexts`) and on the `computedContext` item (`comment`). It is refused, with a warning, unless the item's `allow-comment` allows it and its session is interacting: the new `rules.mayComment` (`itemRules` in `@qti-components/delivery`, with vectors). New spec stories show `validate-responses`, `allow-skipping="false"` and `allow-comment` in a test.

  Host migration: "The candidate's comment under `allow-comment`" (recommended) in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 10.0.0-next.33

### Minor Changes

- [#384](https://github.com/Citolab/qti-components/pull/384) [`05bb7d1`](https://github.com/Citolab/qti-components/commit/05bb7d1946a166210a9000d03e74da05fa19335c) Thanks [@herrKlein](https://github.com/herrKlein)! - Item session control follows QTI 3 only (roadmap 1, T3b2b). `<test-end-attempt>`, `<test-next>`, `<test-prev>`, `qti-feedback-*`, the attempts lock and the corrections overlay read each item's `rules` instead of working the rules out themselves; the score decides nothing:

  - `computedContext` items' `done` means the item session is over (attempts used, a completed adaptive item); a right answer with attempts left keeps End Attempt enabled.
  - Next in a linear part with individual submission ends the attempt the candidate did not end and leaves the item; it waits only while `allow-skipping="false"` has no answer or `validate-responses` an invalid one, and `navigateTo` is refused the same way (`qc-test-navigation-failed`, `details: { reason, itemId }`).
  - `allow-skipping="false"` refuses only a skipped item; an invalid answer is `validate-responses`'.
  - A completed adaptive item is locked; with `show-solution` the correct response shows once the attempts are used.
  - Feedback after the last attempt follows `show-feedback` from the item's session, without showing for a moment while the context catches up.

  `@qti-components/delivery` (0.x, breaking): `ItemSession` gains a required `adaptive`, so `followItemSession` re-seeds a session whose item turns out adaptive; the `follow` and `endAttempt` vectors carry it. Host migration: "Item session control follows QTI: no "optimal" stop, linear Next ends the attempt" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 10.0.0-next.32

### Major Changes

- [#382](https://github.com/Citolab/qti-components/pull/382) [`5928092`](https://github.com/Citolab/qti-components/commit/5928092db7355c9f27e5eb3ea91c0c950f78ed4b) Thanks [@herrKlein](https://github.com/herrKlein)! - Host fields no longer override computed fields (roadmap 1, T2b). The fields a host passes per item through `initContext` on `test-navigation` now arrive under `data` on each `computedContext` item (`{}` when there are none), never at the item's top level, so a host field can no longer replace `sessionControl`, `adaptive`, `variables`, `externalScored` or any other field the test, the item or the candidate's state gives. A `<test-stamp>` template reads `activeItem.data.<field>`. A restored `testContext` item likewise contributes only the fields an item context holds. `externalScored` comes only from `external-scored` on the item's `SCORE` outcome declaration, and `<test-scoring-feedback>` and `<test-scoring-buttons>` both read that one typed field; a host that scores items by hand sets the attribute in `postLoadTransformCallback`. `ComputedItem` gains `data` and `externalScored` and loses `type`, which nothing set (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 10.0.0-next.31

### Minor Changes

- [#383](https://github.com/Citolab/qti-components/pull/383) [`86a7fcf`](https://github.com/Citolab/qti-components/commit/86a7fcfab4cb3b02a3eee1aaa976762e05dfa71e) Thanks [@herrKlein](https://github.com/herrKlein)! - Every item in `computedContext` carries `lifecycle`, its session's state in QTI's item session lifecycle, and `rules`, what the session may do now (`attemptsLeft`, `mayEndAttempt`, `maySubmit`, `maySkip`, `mayShowFeedback`, `mayBeginReview`, `mayBeginSolution`, …), following `qti-item-session-control` only. `test-navigation` moves each session through the lifecycle table as items come on screen, attempts end and the candidate moves on; host data never overrides either field. Nothing reads them yet: `done` and the attempts lock keep their rules (roadmap 1, T3b2a). `@qti-components/delivery` adds `followItemSession`, `endItemAttempt` and `seedItemLifecycle`, with vectors.

  Host migration: "Each item's `lifecycle` and `rules` in `computedContext`" (recommended) in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 10.0.0-next.30

### Minor Changes

- [#380](https://github.com/Citolab/qti-components/pull/380) [`81ecfb4`](https://github.com/Citolab/qti-components/commit/81ecfb46116bb8a2e3d953c5a551ec773b0da029) Thanks [@herrKlein](https://github.com/herrKlein)! - `itemRules` and `navigationRules`: what one item session may do now (end its attempt, submit or skip, show feedback, enter review or solution) and whether the candidate may go to the next or previous item, answered from its lifecycle state, its session control and its responses, following QTI 3 (`qti-item-session-control`) only. Pure, with JSON vectors for other runtimes. Nothing in `qti-test` reads them yet (roadmap 1, T3b1).

## 10.0.0-next.29

### Patch Changes

- [#375](https://github.com/Citolab/qti-components/pull/375) [`575b22a`](https://github.com/Citolab/qti-components/commit/575b22a105d12ed72e0c6058dce68cc593f4897f) Thanks [@herrKlein](https://github.com/herrKlein)! - `computedContext` is derived anew on every update by one function, from the test, the item facts, the candidate's state and `initContext`, never from the previous context (roadmap 1, T2c). A field taken out of `initContext` is gone at the next update, and an item's `maxScore` follows its current `MAXSCORE` instead of lagging one update behind (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 10.0.0-next.28

### Minor Changes

- [#374](https://github.com/Citolab/qti-components/pull/374) [`d80ab69`](https://github.com/Citolab/qti-components/commit/d80ab6947413b95b0bc611db96e5ec0d76722c92) Thanks [@herrKlein](https://github.com/herrKlein)! - The item session lifecycle (QTI 3 info model §2.2.1) as a transition table (experimental): `ITEM_LIFECYCLE` with the six states QTI names plus `modalFeedback`, and QTI's events, a pure `transition(state, event, guards)` that refuses any transition the table does not list, and `itemLifecycleGuards` / `hasAttemptsLeft`, which read the guards from an item's session control, facts, test part and variables. Nothing calls it yet; `qti-test` follows it from roadmap 1 T3b.

### Patch Changes

- [#379](https://github.com/Citolab/qti-components/pull/379) [`4edd417`](https://github.com/Citolab/qti-components/commit/4edd417c9a72cdee5585062e6deefd8d9bf49ab6) Thanks [@herrKlein](https://github.com/herrKlein)! - `createDeliveryState({ order })` reads the rendered test's instance ids: a `with-replacement` clone listed as `item-3#2` keeps occurrence 2 wherever ordering put it, even before its original; a bare repeat still takes the next free occurrence, and an instance listed twice is refused with a `RangeError`. `parseItemInstanceId` is the inverse of `itemInstanceId`. The delivery-state vectors gain both cases.

  `QtiTestState` documents that a `with-replacement` clone is stored, navigated to and updated by its instance id (`item-3#2`), and a session with a clone resumes with each instance's own answer.

## 10.0.0-next.27

### Minor Changes

- [#378](https://github.com/Citolab/qti-components/pull/378) [`f2b2a07`](https://github.com/Citolab/qti-components/commit/f2b2a074f32f3c6709089e0d9d8648c98b842f93) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-selection` takes effect: when a test loads, each section presents the item-refs and subsections its selection picks, required ones always, the same for the same `qtiContext` seed, before ordering shuffles them (implementation guide §4.5.1). `qtiTransformTest().applySelection(seed)` does it, and `test-container` calls it before `shuffleOrdering`. A `with-replacement` clone is a copy of the item-ref (or subsection) with the next instance id, `item-3#2`. A selection QTI calls an error stops the test loading; a `qti-selection` with attributes or children it does not know is ignored. Answers in a restored state for items the test does not present are dropped with a console warning. Conformance S3-L2-D1/D2 and S4-L2-D1 pass (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 10.0.0-next.26

### Minor Changes

- [#376](https://github.com/Citolab/qti-components/pull/376) [`8719d6c`](https://github.com/Citolab/qti-components/commit/8719d6c8658c42b0649ca2a38f79386f074c4a9c) Thanks [@herrKlein](https://github.com/herrKlein)! - Section ordering follows QTI 3 (implementation guide §4.5.2): in a section with `<qti-ordering shuffle="true">`, a subsection moves as one block and stays a section, with its rubric blocks and session control, unless it is both `visible="false"` and `keep-together="false"`; only then do its item-refs and subsections merge into the parent, carrying its `qti-item-session-control`. A visible subsection with `keep-together="false"` is no longer split up. A `qti-ordering` with attributes or children other than `shuffle` is an extension for another algorithm and is ignored (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 10.0.0-next.25

### Minor Changes

- [#373](https://github.com/Citolab/qti-components/pull/373) [`ffd4e9a`](https://github.com/Citolab/qti-components/commit/ffd4e9a581f59bc790b442b4ab28876c8176a378) Thanks [@herrKlein](https://github.com/herrKlein)! - A test loaded by URL includes every `qti-assessment-section-ref`: the referenced section replaces the reference before ordering and the transform callback, under the reference's `identifier`, with its URLs still pointing at its own files (QTI 3 info model §7.5). A test given as a string keeps the reference, with a warning.

  Next and Previous follow the test's document order in nested sections; in a linear part where a section's item-refs and subsections interleave, Next could get stuck. Each `computedContext.testParts[]` carries `itemOrder`, and `itemsInOrder(testPart)` from `@qti-components/test` reads a part's items in that order (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 10.0.0-next.24

### Minor Changes

- [#371](https://github.com/Citolab/qti-components/pull/371) [`7bd2a63`](https://github.com/Citolab/qti-components/commit/7bd2a63bf8961431aaba82a3aeaf3b787a7d2e1d) Thanks [@herrKlein](https://github.com/herrKlein)! - `qtiTest.state` reports a value it cannot read with `qc-test-state-refused` (`{ message, state }`), sent once the test has loaded, instead of only a console warning; the test goes on without it (host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md)).

  `DeliveryState` (experimental) gets `order`, the item instances after selection and ordering, and `plugins`. `createDeliveryState` takes an `order`, and `parseDeliveryState` checks every field and refuses a state with a missing or mistyped one.

## 10.0.0-next.23

### Minor Changes

- [#370](https://github.com/Citolab/qti-components/pull/370) [`a0a4549`](https://github.com/Citolab/qti-components/commit/a0a4549bfb42ccb1ef197701d9bf58bb3f14eb4e) Thanks [@herrKlein](https://github.com/herrKlein)! - `stateFromContexts(testContext, sessionContext?)` turns a `testContext` and `sessionContext` a 9.x host stored into a `QtiTestState`, so `qtiTest.state = stateFromContexts(saved, { navItemRefId })` resumes a session saved before `state` existed. It reads plain JSON as hosts stored it (no `type`, numbers as JSON numbers) and keeps values only, written as strings. `qtiTest.state` now reads the live contexts the same way, so a number in the test context is saved as a string (host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md)).

## 10.0.0-next.22

### Major Changes

- [#368](https://github.com/Citolab/qti-components/pull/368) [`584ea3d`](https://github.com/Citolab/qti-components/commit/584ea3dc567afb8b5a9a8b94e84dbf583f257f7d) Thanks [@herrKlein](https://github.com/herrKlein)! - `navigation-mode` and `submission-mode` come from the test part only, as the QTI 3 XSD defines them: a section that declares either is now ignored, so the part's mode decides Prev and Next, jumps between items and the attempts lock.

  Breaking: `navigationMode` and `submissionMode` are gone from `computedContext.testParts[].sections[]` and from `QtiAssessmentSection`; read them from `computedContext.testParts[]` (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 10.0.0-next.21

### Minor Changes

- [#367](https://github.com/Citolab/qti-components/pull/367) [`a21ff80`](https://github.com/Citolab/qti-components/commit/a21ff8027f0169abad74ef4dd4bc346f18035211) Thanks [@herrKlein](https://github.com/herrKlein)! - `readItemFacts(item)` in `@qti-components/delivery` reads what a `qti-assessment-item` says about itself from its XML (`adaptive`, `timeDependent`, `hasCorrectResponse`, `hasResponseProcessing`, `externalScored`, `label`, `title`, `identifier`), with no browser and no element registered. `qti-test` reads them when it fetches an item, and `computedContext` items carry them from there instead of from the rendered item on `qti-assessment-item-connected` (roadmap 1, T1c).

  Fix: a computed item's `externalScored` now has the `external-scored` value of the item's `SCORE` outcome declaration (`human` or `externalMachine`). It was always null, because the attribute was read as `externalScored`; `test-scoring-feedback` now shows the external-scoring texts for such items. A host's `itemData` still overrides it.

## 10.0.0-next.20

### Major Changes

- [#360](https://github.com/Citolab/qti-components/pull/360) [`f1718a8`](https://github.com/Citolab/qti-components/commit/f1718a843fafef1e339daa4ddac38d3338f1f34e) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/delivery` builds the test model from a `qti-assessment-test`'s markup: `buildTestModel` returns the test parts and, in document order, the nested sections and item-refs, with `qti-item-session-control` resolved per attribute, under Node (xmldom) and in the browser alike.

  `test-navigation` now builds `computedContext` from that model instead of querying the rendered test. Two behaviour changes for tests that nest sections or declare part of a `qti-item-session-control` below another one (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)):

  - A nested section is listed once in `computedContext.testParts[].sections`, with only its own item-refs, so every item appears once; item `index` follows the test's document order.
  - Session control inherits per attribute, as QTI 3 says: an item-ref that declares only `show-feedback` keeps its section's `max-attempts`, and a nested section inherits from its parent section.

- [#364](https://github.com/Citolab/qti-components/pull/364) [`2efa756`](https://github.com/Citolab/qti-components/commit/2efa7567eed99e5a6f2203b9003d9387d1f206c8) Thanks [@herrKlein](https://github.com/herrKlein)! - Each item in `computedContext` carries its resolved `qti-item-session-control` as `sessionControl`: all seven attributes (`maxAttempts`, `showFeedback`, `allowReview`, `showSolution`, `allowComment`, `allowSkipping`, `validateResponses`), each from the closest level that declares it, else its QTI default. The type is `SessionControl` from `@qti-components/base`.

  Breaking: the flat `maxAttempts`, `showFeedback`, `showSolution` and `allowSkipping` on the computed item are gone; read `item.sessionControl.<name>` (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)). `allow-review`, `allow-comment` and `validate-responses` are carried, with no effect in the player yet (roadmap 1, T3).

### Minor Changes

- [#358](https://github.com/Citolab/qti-components/pull/358) [`8df1bea`](https://github.com/Citolab/qti-components/commit/8df1beaa8b9833661cb91f5daa067101eb5c8f99) Thanks [@herrKlein](https://github.com/herrKlein)! - New, experimental package: `@qti-components/delivery`, the QTI 3 delivery engine with no browser globals, so the same code runs in the browser and on a Node server. This first release holds the seeded random and the fixed-aware shuffle (moved from `@qti-components/transformers`, with identical output), the versioned delivery state (`DeliveryState`), the command and effect types, an injected clock and the interface to response and outcome processing. Its API may change in any 0.x release.

### Patch Changes

- [#358](https://github.com/Citolab/qti-components/pull/358) [`8df1bea`](https://github.com/Citolab/qti-components/commit/8df1beaa8b9833661cb91f5daa067101eb5c8f99) Thanks [@herrKlein](https://github.com/herrKlein)! - The seeded shuffle of sections and interactions now comes from `@qti-components/delivery`, a new dependency. The order for a given seed is unchanged.

## 10.0.0-next.19

### Minor Changes

- [#356](https://github.com/Citolab/qti-components/pull/356) [`7f5175a`](https://github.com/Citolab/qti-components/commit/7f5175a47b0024b1f1119915ea75fd29c819c264) Thanks [@herrKlein](https://github.com/herrKlein)! - `ConfigContext.pciIframe` sets the `sandbox` and `allow` attributes of the iframe every portable custom interaction runs in, so a delivery environment decides it once: on `qti-test` for every item of the test (`test.configContext = { pciIframe: { sandbox: 'allow-scripts' } }`), or on `qti-item` for one item. `sandbox: 'allow-scripts'` gives PCIs an opaque origin, away from the host page's DOM, storage and login (for PCIs from a source the host does not trust); `allow` delegates permissions such as `autoplay` or, without a sandbox, `microphone`. An opaque origin never gets the microphone or camera, so a host that sandboxes cannot run a recording PCI. Without the setting nothing changes: the frame is same-origin with the page and has no `allow`.

### Patch Changes

- [#356](https://github.com/Citolab/qti-components/pull/356) [`7f5175a`](https://github.com/Citolab/qti-components/commit/7f5175a47b0024b1f1119915ea75fd29c819c264) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-inline-choice-interaction` now shows the author's `data-min-selections-message` when an empty response is invalid (`required="true"` or `min-choices="1"`). It read `data-min-choices-message` instead, so the message the QTI 3 vocabulary and every other interaction use was ignored and the default "Please select an option." appeared. `data-min-choices-message` is still read as a fallback. Conformance item `Advanced/Q12-inline-choice/inline-choice-sv-3` (Q12-L2-D103) now asserts the message text.

## 10.0.0-next.18

### Patch Changes

- [#351](https://github.com/Citolab/qti-components/pull/351) [`0497eab`](https://github.com/Citolab/qti-components/commit/0497eab926dbaa5f315fd519737ce60c33a3723e) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - A PCI bound to a response with base-type `file` no longer loses its file. The item now stores the PCI's `{ data, mime, name }` as a data URL, the value `qti-upload-interaction` stores for the same file, instead of `"[object Object]"`. A PCI gets `{ data, mime }` back in `boundTo`, also for a data URL an upload interaction stored. The same applies to `list` file responses, `file` record fields, and template and context variables. The file name is not kept, as with an upload.

## 10.0.0-next.17

### Major Changes

- [#349](https://github.com/Citolab/qti-components/pull/349) [`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4) Thanks [@herrKlein](https://github.com/herrKlein)! - New package `@qti-components/extended`: the test plugins. These move here out of `@qti-components/test`: `<test-item-link>`, `<test-section-link>`, `<test-scoring-buttons>`, `<test-scoring-feedback>`, `<test-view>`, `<test-view-toggle>`, `<test-print-context>`, `<test-print-item-variables>`, `<test-print-state>` (with `formatVariableValue`), `<test-stamp>`, `<test-bookmark>` (with `bookmarkedItems`) and text-to-speech (`<test-item-to-speech>`, the `test-tts-*` buttons, `ttsElements`). The new zoom and character-sheet plugins are here too. `@qti-components/test` keeps `<test-next>`, `<test-prev>`, `<test-end-attempt>`, `<test-container>`, `<test-navigation>` and the plugin `<test-submit>`.

  **Removed:** `<test-check-item>` (`TestCheckItem`), and with it the corrections build's `TestCheckItemCorrection`. It ended the attempt of the item on screen without the guards `<test-end-attempt>` has (attempts used, answer not valid yet) and then switched the test to the scorer view. Use `<test-end-attempt>`, and `<test-view-toggle>` where the view should change too. No surveyed host used it.

  **Breaking:** `@qti-components/test`, `@citolab/qti-components` and `@citolab/qti-components/corrections` no longer register or export these plugins, and the umbrella's CDN bundle and React types no longer contain them. The extended package is not part of the umbrella: install it next to it and import it once (`import '@qti-components/extended'`). It has `@citolab/qti-components` as a peer dependency and imports from its subpaths, so the plugins share the umbrella's single copy of the test and its contexts. It registers only its own tags, so it loads in any order next to the package root or `/corrections`. `@qti-components/extended/elements` gives the `{ tag, ctor }` pairs (`qtiExtendedElements`) for a scoped registry. Tags, attributes, parts, tokens and the state entries (`session.plugins.bookmarks`) are unchanged. Two type changes come with the move: `QtiTestPluginState` no longer declares `bookmarks`, so `pluginState(context, 'bookmarks')` is a type error now (use `bookmarkedItems(context)`); and the umbrella's React types (`@citolab/qti-components/react`) no longer list the moved tags, which come from `@qti-components/extended/react` instead. The umbrella's CDN bundle is self-contained, so the extended package needs the npm build of the umbrella: loading the CDN bundle by script tag and the plugins from npm gives two copies of the test, and the plugins never see it.

  `@qti-components/test` gains a `plugin-api` entry, and the umbrella exposes it as `@citolab/qti-components/qti-test/plugin-api`. It registers nothing: the public events and their helpers, `pluginState`, the state types and `controlStyles`, the look of the test controls. A plugin in its own package builds on it through the umbrella, with the umbrella as a peer dependency.

  Host notes: `plans/host-migration/citotestuit.md` (uses text-to-speech; item links and scoring in templates), `plans/host-migration/examenkompas.md`, `plans/host-migration/kennisnet.md`, `plans/host-migration/peilinglezen.md`.

### Patch Changes

- [#349](https://github.com/Citolab/qti-components/pull/349) [`e059bf8`](https://github.com/Citolab/qti-components/commit/e059bf818ff8cb52e1ae9235718b45ccd447d4c4) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-show-correct-response` paints its box again. Its padding and border moved to an inner `div` (so a page's CSS reset leaves them alone), but its render still put the text straight in the shadow root, so the control showed as bare text. The text is in the `div` now, which is also `part="button"`, like the other test controls.

  It also stays "shown" after a click: it reset itself to "show" whenever the computed context was rebuilt, because it compared the active item by object identity, and the context is rebuilt on every change, including the one its own toggle causes. It compares the item's identifier now, so it switches back only when another item comes on screen.

## 10.0.0-next.16

### Major Changes

- [#347](https://github.com/Citolab/qti-components/pull/347) [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa) Thanks [@herrKlein](https://github.com/herrKlein)! - Drag and drop: two internals cleaned up.

  - The legacy drag-drop mixins (`DragDropInteractionMixin`, `drag-drop-api`, under
    `mixins/drag-drop/`) are removed. They were deprecated and no interaction used them; use
    `DragDropSlottedMixin` or `DragDropSlottedSortableMixin` from `mixins/drag-drop-observables`.
  - The attribute that marks a draggable chip is `data-draggable="true"`, was `qti-draggable` (`qti-`
    is 1EdTech's prefix). It is internal plumbing, not a styling hook: style chips with `:state(chip)`
    and `::part(chip)`. A selector passed to a drag-drop mixin that names the old attribute must use
    the new one.

- [#347](https://github.com/Citolab/qti-components/pull/347) [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa) Thanks [@herrKlein](https://github.com/herrKlein)! - Every interaction that carries a response now works inside a `<form>`.

  - Inline choice, select point and upload write a form value (the chosen identifier; the points as
    `x y,x y`; the file as a base64 data URL). Select point sets validity with `min-choices` /
    `max-choices` and renders `::part(message)`.
  - Graphic associate reads `min-associations` and `max-associations`; the latter defaults to 1, as
    QTI specifies (breaking: an item without the attribute used to accept any number of lines). It
    writes a form value and sets validity. Its points are visible (rings), its lines are black with a
    white outline, a point cannot be paired with itself, "B A" is the existing "A B", each point's
    `match-max` is enforced (`:state(full)`), the chosen start point carries `:state(checked)`, Escape
    or a click on the image cancels a started line, lines have a wide remove target, and points and
    lines are reachable by keyboard.
  - Graphic order validates after the click is applied (it was one click behind).
  - Extended text reports as the candidate types, not only on blur.

  Host notes: `plans/host-migration/citotestuit.md`.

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

- [#347](https://github.com/Citolab/qti-components/pull/347) [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-position-object-interaction` is a real QTI interaction (3.2.16). It extends `Interaction`, so it
  has a `response-identifier`, a `point` response (each placement's centre point in the stage image's
  own coordinates), a form value, validity with `min-choices` / `max-choices` (default 1) and the
  change/submit message timing, `center-point`, `reset`, and restore through `response`. Placing: drag
  the object onto the stage or click it and then the stage; drag a copy to move it or off the stage
  to remove it; keyboard Enter places a copy at the stage centre, arrows move it, Delete removes it.
  Parts `object` (tokens `selected`, `used`), `point`, `message`; state `used`.

  `qti-position-object-stage` is now layout only: it no longer moves the object image itself.

  `mapResponsePoint` no longer throws on an unanswered single `point` response.

  Host notes: `plans/host-migration/citotestuit.md`.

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

## 10.0.0-next.15

### Major Changes

- [#345](https://github.com/Citolab/qti-components/pull/345) [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8) Thanks [@herrKlein](https://github.com/herrKlein)! - Drag-and-drop interactions (match, gap match, graphic gap match, associate, order) no longer disable their drop targets once `max-associations` is reached, unless the host sets `configContext.disableAfterMaxReached: true`. The candidate can go over the maximum and the max-selections message reports it, as QTI describes ("upon violation of the max-associations constraint", vocabulary §1.2.8.3) and as choice interactions already did. Per-choice `match-max` still refuses a full target. Conformance: Q13-L2-D2, D108, D110. Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/citotestuit.md`, `plans/host-migration/examenkompas.md`.

- [#345](https://github.com/Citolab/qti-components/pull/345) [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8) Thanks [@herrKlein](https://github.com/herrKlein)! - A match interaction without `max-associations` now allows one association, QTI's default (information model §5.89), instead of any number; a second association is reported with the default max-selections message (refused only where the host sets `disableAfterMaxReached`). Without `min-associations` it requires none, also QTI's default, instead of one. Items that leave `max-associations` out and expect several pairs need `max-associations="0"` (unlimited) or their real limit. Conformance: Q13-L2-D110. Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/citotestuit.md`. Each drag-and-drop interaction now declares its own QTI default: the shared mixin's `max-associations` is a plain property (0), and gap match and graphic gap match set 1 themselves instead of the mixin checking their tag names; their behaviour is unchanged.

### Minor Changes

- [#346](https://github.com/Citolab/qti-components/pull/346) [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3) Thanks [@herrKlein](https://github.com/herrKlein)! - Feedback asks the host before it shows or hides: `cito-feedback-show` and `cito-feedback-hide`, both cancelable, so a host can show feedback its own way (a toast, a dialog, an animation).

  Both are sent by `qti-feedback-block`, `qti-feedback-inline` and `qti-modal-feedback`, just before `showStatus` changes, bubble and are composed. `detail` is `{ kind: 'block' | 'inline' | 'modal', identifier, outcomeIdentifier, element, itemIdentifier? }`. Calling `preventDefault()` on `cito-feedback-show` keeps the element hidden (a modal does not open), with its content still in the DOM for the host to read or clone; the host is not asked again until the condition has gone. Cancelling `cito-feedback-hide` keeps it showing. A feedback the host took over sends no hide event. A repeat attempt that ends in the same outcome sends nothing: the item publishes the final values once, so the feedback never passes through the reset to its default. Without a listener that cancels, nothing changes.

- [#345](https://github.com/Citolab/qti-components/pull/345) [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8) Thanks [@herrKlein](https://github.com/herrKlein)! - A tabular match interaction shows its `data-first-column-header` text in the table's top-left cell (Q13-L2-D107).

- [#345](https://github.com/Citolab/qti-components/pull/345) [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8) Thanks [@herrKlein](https://github.com/herrKlein)! - A tabular match interaction with the shared vocabulary class `qti-header-hidden` does not display its column-header row, the top-left cell included (Q13-L2-D106).

- [#346](https://github.com/Citolab/qti-components/pull/346) [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3) Thanks [@herrKlein](https://github.com/herrKlein)! - The default theme gives rubric blocks and feedback a look of their own, makes its cards white, and gives its focus ring a colour.

  - `qti-rubric-block`: a light-grey callout with a thick grey border on its start side, instead of the blue info border.
  - `qti-feedback-block`, `qti-feedback-inline`, `qti-modal-feedback`: one look, a light-grey bubble with large rounded corners, no border and a hard darker shadow below it; inline feedback is the same as a pill and keeps the height of its line. Rubric and feedback are told apart by shape, so it holds in black and white.
  - `.qti-well` is white by default (it was a light tint), for items on a light-grey page. `--cito-color-well` still sets another fill.
  - The focus ring is a mid blue in the default theme (3:1 against both surfaces). A brand that sets `--cito-color-primary` keeps its primary as the ring, as before; `--cito-color-focus` sets the ring on its own.

- [#345](https://github.com/Citolab/qti-components/pull/345) [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8) Thanks [@herrKlein](https://github.com/herrKlein)! - `qtiTransformItem()` has a `validateBindings()` step: it throws a `QTI validation error` listing every interaction bound to a response it cannot hold, by the base-type, cardinality and max-choices / max-associations rules the information model states for each interaction (for example an inline choice interaction bound to multiple cardinality, §5.74). `load()` and `parse()` do not run it; a host calls it and shows the error. Conformance: Q12-L2-I21, Q12-L2-D21.

## 10.0.0-next.14

### Major Changes

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - `completionStatus` follows QTI 3 (info model §2.2.2, §2.5) and the 1EdTech conformance suite's Results Reporting reference results.

  - **completionStatus is no longer derived from validity.** Before, a non-adaptive item set `completed` or `incomplete` on every answer, from whether its interactions were valid. Now it is `not_attempted` until the item is presented, `unknown` from then on, and `completed` once an attempt of a non-adaptive item ends (after `processResponse()`), unless response processing set a value itself. An adaptive item is completed only by its response processing, as before. Whether the answers are valid is `valid` in the item context and in the computed context; to know whether an item is answered, read `valid && !isDefaultResponse` per item instead of `completionStatus === 'completed'`.
  - An item that is presented is never `not_attempted`: after a reset or a restore that says so, it is `unknown`. The test context still holds `not_attempted` for items that were never presented.
  - Response processing no longer resets `completionStatus` before a run of a non-adaptive item: it is built in and has no default.
  - `test-scoring-feedback` shows its "no response" text from the item's validity and default response, not from completionStatus.

  Host migration: [Kennisnet](../plans/host-migration/kennisnet.md#next-major), [CitoTestUit](../plans/host-migration/citotestuit.md#next-major), [PeilingLezen](../plans/host-migration/peilinglezen.md#next-major), [Examenkompas](../plans/host-migration/examenkompas.md#next-major).

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-end-attempt-interaction` counts the attempt it ends unless it says `count-attempt="false"`. Before, only `count-attempt="true"` counted. QTI 3 gives the attribute no default; an absent value now counts, as QTI 2.x's default `true` did and as amp-up and QTI.JS do. Fixes [#341](https://github.com/Citolab/qti-components/issues/341).

  An item whose hint or "show solution" button has no `count-attempt` now uses up an attempt when the candidate presses it, and in a test with the default `max-attempts` of 1 the item is then locked. Give such a button `count-attempt="false"`.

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

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-navigation` disables an item once it has used its attempts, so the candidate can no longer change the answer after the last attempt is ended (`test-end-attempt`). The rule is the one `test-end-attempt` already used for its own button: a non-adaptive item with `max-attempts` above 0 (default 1) and `numAttempts >= max-attempts`. Adaptive items, `max-attempts="0"` (unlimited) and items in a `submission-mode="simultaneous"` part (one attempt each, processed when the part ends; the answer may change until then) are never disabled, and nothing is locked with `auto-score-items`, where every change is scored as an attempt.

  It reads the computed context, so it holds for every item on screen (`navigate="section"`) and for a restored `qtiTest.state` (disabled as soon as the item loads), and it releases the item when its attempts are back to zero. Only an item the navigation disabled itself is released: a host or view that sets `disabled` on an item keeps it so.

  A practice test that lets the candidate check again must say so in its package: `<qti-item-session-control max-attempts="0" />`. QTI's default is one attempt, also without `qti-item-session-control`, so a plain package now locks each item after its first attempt. Host migration: [Kennisnet](../plans/host-migration/kennisnet.md#next-major).

### Minor Changes

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - When an attempt ends, the response of every `qti-end-attempt-interaction` other than the one used is `false` (QTI info model §2.4.5): a hint requested in an earlier attempt no longer stays `true` when the candidate ends the next attempt another way.

- [#344](https://github.com/Citolab/qti-components/pull/344) [`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-end-attempt-interaction` follows its item: it cannot be pressed while the item is `disabled` or `readonly`, or once an adaptive item has set `completionStatus` to `completed`. QTI says an adaptive item that sets `completed` closes its session, so no further attempt can start (info model §2.2.2). Before, the button stayed enabled and every press ran response processing again. Fixes [#342](https://github.com/Citolab/qti-components/issues/342).

- [#307](https://github.com/Citolab/qti-components/pull/307) [`fbfc478`](https://github.com/Citolab/qti-components/commit/fbfc4785212a7ef6e146551b10057b995f99396d) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-end-attempt require-answer>` stays disabled until the item has a valid, non-default response, independent of `allow-skipping`.

### Patch Changes

- [#307](https://github.com/Citolab/qti-components/pull/307) [`7bb058f`](https://github.com/Citolab/qti-components/commit/7bb058ff4a4755677fda7c4a2ebdddac42767f68) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-response-if`, `qti-response-else-if`, `qti-outcome-if` or `qti-outcome-else-if` whose condition is a boolean variable or base value applies only when it is `true`. Before, `false` was read as the string `'false'`, which is truthy, so `<qti-response-if><qti-variable identifier="HINT"/>` ran whenever HINT had a value. The spec's own adaptive examples test booleans this way. Fixes [#340](https://github.com/Citolab/qti-components/issues/340).

- [#307](https://github.com/Citolab/qti-components/pull/307) [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53) Thanks [@herrKlein](https://github.com/herrKlein)! - An inline choice can have an empty placeholder: `data-prompt=""` (or an empty `inlineChoicePrompt` in the item configuration) is kept. Before, an empty value counted as missing and the placeholder fell back to `select`.

  An empty placeholder now lines up with the sentence: the closed field keeps the same text baseline as when it shows an answer, so the line no longer changes height once a choice is made.

- [#307](https://github.com/Citolab/qti-components/pull/307) [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53) Thanks [@herrKlein](https://github.com/herrKlein)! - An auto-sized inline choice opens a menu exactly as wide as the closed field. The option rows (`qti-inline-choice`) were `inline-flex`, so the shrink-to-fit menu measured them side by side and came out as wide as all options together; they are block-level `flex` rows now. The measured trigger width also counts the gap before the chevron (the widest option was cut off by a few pixels) and no longer adds the menu's border. An empty value or prompt (`data-prompt=""`) keeps the field and the prompt row one line tall instead of collapsing.

- [#307](https://github.com/Citolab/qti-components/pull/307) [`26cdb6e`](https://github.com/Citolab/qti-components/commit/26cdb6e1e3206392d226f70fe6f7bd90af99fe53) Thanks [@herrKlein](https://github.com/herrKlein)! - The open inline choice menu reads as one shape with the field: one border on the seam instead of the field's and the menu's stacked, and square corners at the bottom of the menu.

  With an empty `data-prompt`, the empty prompt row is no longer shown while nothing is chosen. Once a choice is made, that row is a clear button (an x glyph) that empties the answer again; its accessible name is `Clear`, overridable with `data-clear-label`.

- [#307](https://github.com/Citolab/qti-components/pull/307) [`b1cb7e9`](https://github.com/Citolab/qti-components/commit/b1cb7e90df09765608e1ffe2d766e7974883f8a2) Thanks [@herrKlein](https://github.com/herrKlein)! - A select-point picture scales with its column by default. The component already sized the slotted picture `max-width: 100%; height: auto`, but the item theme's reset gives every picture inside an interaction `max-width: none`, a light-DOM rule that outranks `::slotted()`, so a 1024px picture overflowed a narrower column. The theme now restates the fluid sizing for the select-point picture (a direct child), as it does for graphic-gap-match. A picture smaller than its column keeps its own size. Clicks are still recorded in the picture's own pixels (its `width`/`height`) and markers placed in percentages, so the answer is the same at any displayed size.

- [#307](https://github.com/Citolab/qti-components/pull/307) [`5856bfc`](https://github.com/Citolab/qti-components/commit/5856bfc3bc60075b9c19b9e3a6a77f77ac50a3cd) Thanks [@herrKlein](https://github.com/herrKlein)! - The test controls look the same on a page that uses a CSS reset, such as Tailwind's preflight.

  A reset like `*, ::before, ::after { margin: 0; padding: 0; border: 0 solid }` is a rule of the page, and a page rule beats the `:host` rules of a shadow root, whatever its layer or specificity. `test-next`, `test-prev`, `test-end-attempt`, `test-item-link`, `test-section-link`, `test-submit`, `test-check-item` and `test-bookmark` painted their padding and border on the host, so on such a page they lost both: a label against the edge of its fill, and no border.

  The look now sits on an inner element, `<span class="control" part="button">`, in the shadow tree, where the page's `*` does not reach. The host keeps only what a reset leaves alone: its display, the cursor and the radius its focus ring follows. Nothing changes on a page without a reset. The inner element is also a new part: `test-next::part(button)` repaints the control from a host stylesheet.

  `item-show-correct-response`, `item-show-candidate-correction` and `test-show-correct-response` get the same treatment: their padding is on the inner `div`.

  If a host styled the controls by their host box (a `padding` or `border` set on `test-next` itself), that moves to `::part(button)`. The `--test-button-*` slots work as before.

- [#307](https://github.com/Citolab/qti-components/pull/307) [`fbfc478`](https://github.com/Citolab/qti-components/commit/fbfc4785212a7ef6e146551b10057b995f99396d) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-end-attempt` ends the attempt of its own item when it has one, like `test-bookmark`.

  Stamped into a `<template item-ref>`, each item gets its own button, which ends the attempt of that item and is `disabled` by that item's state (`max-attempts`, `numAttempts`, an optimal or completed attempt). With `<qti-test navigate="section">` every item of the section is on screen, so a candidate can check them one by one in any order. A new `item` attribute (an item-ref identifier) names the item from anywhere. In the toolbar, without either, it follows the item on screen as before.

  `cito-test-end-attempt` carries the item as `{ itemId }`; `test-navigation` then processes that item's response instead of the one on screen. Without `itemId` nothing changes.

- [#307](https://github.com/Citolab/qti-components/pull/307) [`85437ae`](https://github.com/Citolab/qti-components/commit/85437aef3e4febe3c8b1540485bdbfc6f2bc9540) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-navigation` no longer throws while building a section's `completed` when one of its items has no `completionStatus` in the test context.

## 10.0.0-next.13

### Major Changes

- [#339](https://github.com/Citolab/qti-components/pull/339) [`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6) Thanks [@herrKlein](https://github.com/herrKlein)! - `inlineChoiceAutosize` is on by default. An inline choice is as wide as its widest option from the start, so choosing an option no longer widens the field and reflows the sentence around it. A `qti-input-width-*` class still wins; set `configContext.inlineChoiceAutosize: false` for the old behaviour, where the field sizes to the option shown. Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/citotestuit.md`.

## 10.0.0-next.12

### Patch Changes

- [#335](https://github.com/Citolab/qti-components/pull/335) [`e0aed5d`](https://github.com/Citolab/qti-components/commit/e0aed5d24309fef6dbe350b503d86e0e2bc6064f) Thanks [@herrKlein](https://github.com/herrKlein)! - With `navigate="item"`, a `test-section-link` (a `cito-test-navigate` request of type `section`) now makes the section's first item the active one. Before, no item was active, so `test-next` and `test-prev` stayed disabled and item links highlighted nothing. The whole section still loads, and `navigate="section"` is unchanged. Since that first item is now the active item, `test-check-item`, `test-end-attempt` and the scoring buttons act on it. Hosts: see "Section link in item mode" in `plans/host-migration/kennisnet.md` and `plans/host-migration/citotestuit.md` ([#332](https://github.com/Citolab/qti-components/issues/332)).

## 10.0.0-next.11

### Minor Changes

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - The default theme is black and white, and dark mode works.

  - **Black and white.** The default `--cito-color-primary` is the text colour itself: near-black on a light page, near-white on a dark one, with `--cito-color-primary-content` the opposite. A selected choice is a black fill with white text; the focus ring, the active border, the drop highlight and the placeholder tint follow. Only the four state colours keep their hue, because they carry meaning (answer key, correct, partially correct, incorrect). A brand sets its colour with `--cito-color-primary`; a brand that sets `--qti-primary` still wins, as before.
  - **Dark mode.** `qti-item-body` now takes its text colour from `--cito-color-base-content`, a `light-dark()` pair, so the words flip together with the surfaces when the page's `color-scheme` is dark. Before, an item inherited the page's text colour, which left dark text on dark fields on a page that had not set its own. The dark surfaces are neutral greys now (`oklch(20% 0 none)` and `oklch(96% 0 none)`) instead of a blue-tinted slate.

  **Hosts:** item text is the theme's colour now, not the page's. A host that wants its own body text colour in items sets `--cito-color-base-content`.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - Chips answer the pointer more clearly, and the drop a chip will land in shows.

  - **Hover:** a chip's edge takes the active border colour under the pointer (`--qti-border-active`); its fill stays. Before, 8% of the text colour was mixed into the fill, which turned every white chip grey. Only on a fine pointer that can hover.
  - **Focus ring on release:** a chip shows its focus ring once the button is released, not while it is pressed (`:focus:not(:active)`), because a press may be the start of a drag.
  - **Placeholder:** the hole a lifted or placed chip leaves hides the chip's handle too, not only its text. A theme that colours its handles (`--cito-color-drag-icon`) left the handle standing in the hole.
  - **Drop target under the chip:** while you drag, the drop the chip is over gets the highlight fill and a ring in the active border colour just outside its edge (new `@mixin drop-over`), in order, associate, match, gap match and graphic gap match. The drag code already flagged that target (`:state(hover)`, or `::part(hover)` on order and associate slots), but the faint wash every droppable target gets (`enabled`) came later in each stylesheet and painted over it.
  - **No hover on other chips during a drag:** the chips a dragged chip passes over keep their resting edge while the interaction is in `:state(dragzone-active)`.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - A choice selects the moment it is pressed.

  - **`qti-simple-choice` activates on `pointerdown`** (primary button), not on release: holding a choice down already shows it selected. The `click` that follows is swallowed, so a checkbox does not toggle back. Keyboard (Space, Enter) and a programmatic `.click()` work as before. A choice used as a drag chip (order interaction, `qti-draggable`) still waits for the click, because there a press starts the drag. `ActiveElementMixin` takes this as an option, `ActiveElementMixin(Base, type, { activateOn: 'press' })`; the default stays `'click'`.
  - **No grey press tint on choices and chips.** The selection is a choice's press feedback now, and a chip's is its drag; the `:active` wash on top of either is gone. The test controls keep theirs, because they act on release.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - Compact chips and boxed choices, and the extended-text badge on the end side.

  - **Chips** (order, match, associate) and **choices drawn as boxes** (`qti-input-control-hidden`) have a compact box: `--qti-drag-padding` is ¾ by 1½ spacing units (6px × 12px, was 8px × 0.8em), with the field line height, so they are 38px tall instead of 48px. A boxed choice reads it through the new `--qti-choice-box-padding`. Drops follow the chip they are sized from. Gap-match chips keep their inline-field box; choices with a radio or checkbox are unchanged.
  - **Extended text** reserves the correction gutter at the end of the line instead of the start, and the badge sits there, top end corner. An ungraded answer no longer starts indented by the badge's room.

  Six Kennisnet VRT baselines are regenerated: the four match items and the two order items, whose chips and drops get smaller. The open question is unchanged: that suite does not grade it.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - A disabled interaction looks disabled.

  - **Disabled paints in one muted grey**, `--qti-color-disabled` (40% of the text colour into the surface): its text, edges, controls, chips and handles, and the mark of what is selected, which stays visibly selected. Not opacity, which faded the selected answer with the rest and let the background through. It applies to every interaction with the `disabled` attribute and to a single choice with `:state(disabled)`, by re-valuing the paint tokens on that element (`interactions/qti-disabled.css`). Before, only the cursor changed. Corrections still show their verdict colours.
  - **Readonly is unchanged**: full look, only the cursor, so an answered test in review stays readable.
  - **A disabled choice takes no focus** from a mouse press (`ActiveElementMixin`), as a disabled native control does; before, a click on it showed the focus ring.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - A theme sets a chip's handle and edge.

  - **Drag handle:** six small round dots by default (was six square blocks). Set the shape with the new optional input `--cito-icon-drag` (a mask `url()`) and its colour with `--cito-color-drag-icon` (the chip's text colour by default). A correction still recolours the handle along with the chip.
  - **Chip edge:** `--cito-color-chip-border` (new, optional) is a drag chip's border colour; `transparent` gives borderless cards. It defaults to the component border, as before.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - One focus ring, on everything you can pick, and a tabular match you can answer from the keyboard.

  - **The ring shows when you pick with the mouse too.** Choices (on the radio or checkbox, or round the box for `qti-input-control-hidden`), hottext, hotspots, graphic order and associate hotspots, select-point points, an inline choice's trigger, the slider and a tabular match cell ring on `:focus`, not only `:focus-visible`. Chips and drops too, except a lifted chip's placeholder. A gap in gap match swaps its dashed edge for the solid ring while it has focus; before, a gap reached with Tab, or by a keyboard drag, showed no focus at all.
  - **Slider:** the ring goes round the knob.
  - **Hottext** has a pointer cursor in every variant.
  - **Tabular match** (`qti-match-tabular`): each cell's radio or checkbox is a real input, visually hidden over the cell, instead of `hidden`. It takes Tab focus; the arrow keys move within a row and Space toggles a checkbox, natively. Before, the grid could not be answered from a keyboard at all. The cell rings inside its edge. The row and column header cells leave the tab order (`tabindex="-1"`).
  - **Corrections:** `qti-simple-choice` registered by the corrections package had a focusable inner control (`tabindex="0"`), so every choice took two Tab presses. One now.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - Words on an image, and points in the right place.

  - **Select point:** a response given in the markup (`response="203 159"`) now shows its marker where it belongs. It was rendered before the image's size was read and placed against a width of 1, thousands of percent off the image.
  - **Graphic gap match with words:** a `qti-gap-text` chip is a label box, the inline-field box that gap-match chips have, in the bank and once placed on the image; an image tile (`qti-gap-img`) stays plain. A placed word carries the part `drag drag-text` (new) next to `drag`, so a theme can tell a word from a tile. A placed chip no longer shrinks in a hotspot narrower than it (`qti-associable-hotspot`). An empty hotspot shows a dashed edge at rest, unless the interaction has `qti-unselected-hidden`.
  - **Select point marker on any picture:** the marker gets a halo that follows its colour, white round a dark marker and black round a light one (lightness below or above 0.7, derived with relative colour syntax), so it stays visible on a dark or busy image. Set the colour with the new optional input `--cito-color-marker` (the primary by default) and the shape with `--cito-icon-marker` (a mask; the pin by default), with `--cito-marker-anchor` saying where that shape points: `-100%` stands it on the point by its bottom, like the pin, `-50%` centres it, for a ring or a star. `--qti-select-point-halo` overrides the derived halo. The marker's shape is now drawn by its `::before`, so the halo can follow it.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - Everything that sits in a sentence has one box. A text entry, an inline choice, a hottext, a gap-match chip and the gap it goes into are all the same height as a line of text (`--qti-line-height`, 30px at 16px), with the same padding: `--qti-inline-padding-block` above and below (`--cito-size-field`, 2px) and the new `--qti-inline-padding-inline` either side (one `--qti-spacing`, 8px). They share the field line height (`--qti-field-line-height`) too.

  - **Inline choice** was about 6px shorter than a text entry: its trigger had `line-height: normal`.
  - **Text entry and inline choice** have 8px either side instead of 16px; their correction badge sits 8px from the end, the same distance.
  - **Hottext** takes the inline-field padding (was 2px 4px) and margins, so a word to select is the size of a field.
  - **Gap match** chips take the inline-field padding instead of a chip's 8px × 0.8em, in the bank and in a gap, so a sentence with gaps is no taller than one without. A gap draws its dashed edge as an inset outline, not a border, so it is exactly the chip's size.

  Six Kennisnet VRT baselines are regenerated: the two text entry items, the dropdown, the two hottext items and the gap-match item. Those with gaps or hottext get shorter (the gap-match item from 608px to 462px).

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - The test controls (`test-prev`, `test-next`, item and section links, end attempt, ...) look neutral by default, and `test-next` is the primary action.

  They used to be white with a blue border and black text, painted from the shared `--qti-component-*` tokens. Now the neutral look is a white button with a thin gray border and the surrounding text colour, with a faint gray hover, and `test-next` is solid dark with white text. There are no shadows, glows or transitions. The focus ring and the disabled look are unchanged.

  The controls no longer read `--qti-component-border-color`, `--qti-component-background-color` or `--qti-component-color`, so changing those tokens repaints interactions and no longer the test controls. To repaint the controls, set the `--test-button-*` slots on the test:

  - `--test-button-background-color`, `--test-button-color`, `--test-button-border-color`, `--test-button-hover-background-color` for the neutral look.
  - New: `--test-button-primary-background-color`, `--test-button-primary-color`, `--test-button-primary-hover-background-color` for `test-next`. Setting the neutral slots no longer repaints `test-next`.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - One focus ring, and a neutral border by default.

  - **Neutral border.** `--qti-border-color` is a grey derived from the base colours (`color-mix(in oklab, var(--cito-color-base-content) 45%, var(--cito-color-base-100))`, about 3.3:1 on white) instead of the primary colour, so fields, choices, tables and drops are no longer drawn in the brand blue at rest. The primary still marks what is active or selected. A brand that wants its colour on every edge sets `--qti-border-color: var(--qti-primary)`, as the Kennisnet sheet now does.
  - **One focus ring.** `@mixin foc` is an `outline` (`--qti-focus-border-width` in `--qti-focus-color`, now the primary colour, `--qti-focus-offset` outside the box) on `:focus-visible`, not a `box-shadow` on `:focus`. A mouse click on a choice or a chip no longer shows a ring, and a focused chip keeps its lift. The theme no longer writes `outline: none` anywhere.
    - A text entry is ringed on its host (`:focus-within`), around the border you see; the input inside draws no ring of its own (Chrome drew an orange one). An extended text is ringed on its textarea, an inline choice on its trigger, pushed out past the field's border (`--qti-focus-offset-past-border`) so it sits where a text entry's does. Rows in the inline choice menu are ringed inside (`--qti-focus-offset-inset`), because the menu clips.
    - A choice with a radio or checkbox shown rings the control, as a native one does. A choice drawn as a box (`qti-input-control-hidden`) rings the whole box.
    - A stacked choice is pulled out by the ring's reach less (`--qti-choice-outdent`), so the ring round its radio stays inside the column.
    - Associate's bank chip gets the theme's ring; before, only a placed chip did.
  - **`qti-simple-choice` takes focus on its host.** It no longer delegates focus into its shadow root, and its `part="control"` no longer has a `tabindex`. The host already carried `tabindex="0"` and handled the keys. Delegating meant the host never matched `:focus-visible`, so a theme could not ring it, and a choice whose control is hidden (`qti-input-control-hidden`) had nothing to delegate to and could not be reached with Tab at all. `document.activeElement` is the choice, as before.

  The two Kennisnet multiple-choice VRT baselines are regenerated: their radios and checkboxes sit 4px further right, inside the prose edge, so a focus ring round them stays inside the column. Nothing else in the suite moved.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - The chip you drag is opaque and raised.

  - **No more half-transparent clone.** The drag code no longer writes `opacity: 0.8` on the clone, and a dropped chip no longer fades in from 0.8. It also no longer copies the chip's resting `box-shadow` onto the clone inline, where it outranked the theme.
  - **The theme raises it.** A chip in flight (`[data-drag-clone]`) takes `--qti-drag-elevation`, a soft shadow from the text colour. Set your own with the new optional input `--cito-shadow-drag` (any `box-shadow`, `none` for flat). A graphic-gap-match image tile stays as it is.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - The hole a lifted or spent chip leaves is a tint of the primary colour with an inset shadow and no border, in every theme (`--qti-placeholder-bg`, `--qti-placeholder-shadow`). Before, the theme left the resting chip there without its label: a bordered white box by default, and a solid block for a brand with filled chips. The rule is a bare `:state(placeholder)` in the `interactions.states` layer, so a brand restyles the hole with the same selector and no specificity contest. Graphic gap match keeps its own placeholder.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-well` and `qti-bordered` are drawn by the theme.

  The QTI 3 shared CSS the theme ships (vocabulary §2.12) leaves their colours to hooks it never defines, so a `.qti-bordered` box drew no border at all (its `border` declaration pointed at an undefined `--table-border-color` and was dropped), and a `.qti-well` got its padding and nothing else. The theme now fills those hooks from its own tokens: `--table-border-color` is `--qti-border-color`, `--foreground` the text colour, and a well is `--qti-color-base-200` inside `--qti-border` with no inset shadow (`--well-bg`, `--well-border`, `--well-box-shadow`). Its corner follows `--qti-radius-box` instead of a fixed 4px. A brand that restyles its borders restyles both with them.

  One Kennisnet VRT baseline is regenerated: _Woorden selecteren (niet herkenbaar)_ wraps its sentences in `qti-bordered`, which now shows its border (4px taller).

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - Items read more comfortably by default: a taller line height, columns that start level, choices aligned with the prose, and air around inline fields.

  - **Line height.** `qti-item-body` sets `line-height: var(--qti-line-height)`. Browsers and normalize sheets leave it at about 1.15, which put every sentence against the next. The token is derived from the height of an inline field (a field line, plus its block padding and border, about 30px for 16px text), so a line holding a text entry is no taller than the lines around it. Rendered items only: an editor document keeps its own. Re-value `--qti-line-height` to change it, or set it to `normal` to get the old look back. **Items get taller**, from 2% for a short item to about 30% for a matrix or a hottext, so a host that fixes the height of an item box may need more room.
  - **Aligned tops.** A `qti-prompt` no longer carries space above itself, and the first child of a `qti-layout-col*` starts at the column's top edge. Side-by-side columns line up whatever opens them: a heading, a paragraph or an interaction.
  - **Inline elements.** `qti-text-entry-interaction`, `qti-inline-choice-interaction` and `qti-gap` get `var(--qti-inline-gap)` of margin on both sides (a quarter of the spacing unit), so they no longer touch the words around them. Text entry and inline choice also take a block padding of `var(--qti-inline-padding-block)` (a quarter of the spacing unit, not a whole one), so the line holding a field stays close to the height of the lines around it. Both tokens are re-valued on the host or any ancestor.
  - **Choices line up with the text.** A choice with a visible control is pulled out by the room it reserves for its selected paint (`--qti-choice-outdent`, its padding plus its border), so the radio or checkbox sits on the same edge as the paragraphs around it and the selected paint reaches into the gutter. Set `--qti-choice-outdent: 0` for the old indent, or inside a box that clips its content.
  - **Choice spacing.** `qti-choice-interaction` no longer puts a fixed `10px` between its choices: its gap is `--qti-choice-gap`, `0` by default, because each choice's own padding already spaces a list. The theme sets it to the spacing unit for choices drawn as boxes (`qti-input-control-hidden`), where the visible borders need air between them.

  The Kennisnet VRT baselines are regenerated: every item is 8px to 310px taller, and stacked choices sit one padding further left, level with the prompt.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - The test controls take their colours from the theme, and everything a candidate presses answers the press.

  - **Test controls** (`test-next`, `test-prev`, item and section links, submit, check, end attempt, bookmark, the text-to-speech buttons) read the theme's tier-1 tokens instead of literal colours. The neutral button is the page's surface (`--cito-color-base-100`) with the theme's border; `test-next` is filled with `--cito-color-neutral` and labelled in `--cito-color-neutral-content`. Hover and press mix the content colour into the fill (`--qti-hover-mix`, `--qti-active-mix`). Without the theme they fall back to the system colours `Canvas`, `CanvasText` and `Highlight`, so they follow the page's `color-scheme`. Every `--test-button-*` slot still works; new are `--test-button-active-background-color` and `--test-button-primary-active-background-color`. Hover now applies only on a device with a fine pointer, so it no longer sticks after a tap.
  - **A press is visible.** Test controls, choices and chips (gap-match, match, associate, order) darken a little while pressed (`@mixin press`), paint only.
  - **Text to speech.** The highlights are see-through tints of `--cito-color-info` (the element being read) and `--cito-color-warning` (the word being spoken), re-valued with `--test-tts-element-highlight` and `--test-tts-word-highlight`. A pressed TTS button falls back to `Highlight` without the theme.
  - **A choice with a radio or checkbox shown has no fill**: it shows the page behind it, not the theme's white surface. Its selection and its correction are painted on the radio or checkbox, as before. A choice drawn as a box (`qti-input-control-hidden`) keeps its fill. While pressed, a chip that has been lifted (its placeholder) does not darken.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - A small set of tier-1 tokens, modelled on a daisyUI theme block, is now enough to give QTI its own look. They are the public styling API, so they carry the public prefix `cito-`, like the `cito-` events; everything derived from them keeps `qti-`. Everything else is derived from them with `color-mix(in oklab, …)`. See `packages/qti-theme/CONTRACT.md` §8 and [the host notes](../plans/host-migration/README.md).

  - **Colours**, in oklch: `--cito-color-base-100` and `--cito-color-base-content` (the surface and what is drawn on it); `--cito-color-primary`, `--cito-color-neutral` and `--cito-color-chip`, each with a `-content` colour that reads on it; and `--cito-color-info`, `--cito-color-success`, `--cito-color-warning`, `--cito-color-error`. The base and neutral colours are `light-dark()` pairs, so an item follows the `color-scheme` of the page it sits in. The theme sets no `color-scheme` itself, so a page that declares none stays light. Two darker surfaces, `--qti-color-base-200` and `-300`, are derived from these.
  - **Chips**: `--cito-color-chip` and `--cito-color-chip-content` are a drag chip's fill and text. They default to the surface and the surrounding text (an outlined chip); a brand sets them for filled chips.
  - **Radii**: `--cito-radius-field` (text entry, choice, dropdown), `--cito-radius-selector` (checkbox, chip, hottext), `--cito-radius-box` (menu, validation message, modal feedback, rubric block, match table and cards). Selector and box default to the field radius.
  - **Sizes**: `--cito-size-selector` (a quarter of a radio or checkbox) and `--cito-size-field` (an inline field's block padding).
  - **`--cito-border-width`**, the width of every border. `--qti-border` stays the border shorthand.
  - **`--cito-font-family`**, the item's typeface, set on `qti-item-body`. `inherit` by default, so an item keeps the page's font.
  - **`--cito-depth`**, 0 (default) or 1: at 1 a chip at rest gets a small lift under it.

  Today's names still work. `--qti-primary`, `--qti-primary-fg`, `--qti-success`, `--qti-warning`, `--qti-error`, `--qti-info`, `--qti-bg`, `--qti-border-thickness`, `--qti-border-radius` and `--qti-control-size` are now aliases of the tier-1 tokens, and the rules keep reading them, so a brand that sets them looks as before.

  Tints that mixed in sRGB and with `white` (the active surface, the placeholder, the correction and answer-key washes, the validation message, the rubric block) now mix in oklab with the theme's surface, so they follow a dark or tinted base. The difference on a light page is at most 3 of 255 in a channel; the Kennisnet VRT baselines pass unchanged. The literal greys left in the theme (the slider tick, a placed chip's ring in gap-match and graphic-gap-match, the match table's cells, the graphic-order pin) now read the base colours.

  `--qti-inline-padding-block` now reads `--cito-size-field` instead of a quarter of `--qti-spacing`. It is the same 0.125rem; a host that changes `--qti-spacing` no longer changes an inline field's block padding with it.

  The `--cito-*` tokens are inputs: the theme never declares them, it reads each one (with its default as the fallback) into a `--qti-` name. So a value set on the page reaches every item, including items inside a shadow root that adopts the theme, such as `test-container`. `--cito-color-border` is an optional extra input for a brand that wants every edge in its own colour.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - The theme's tokens are sorted into tiers, written down in `packages/qti-theme/CONTRACT.md` §8: tier 1 are the brand knobs (the only tokens with literal values), tier 2 is derived from them, tier 3 are the variables the theme hands to a component. In `qti-variables.css` a tier-1 token is tagged `/* t1 */`.

  Every token block is now also declared on `[data-qti-theme]`. Set tier-1 tokens on an element with that attribute and the derived tokens inside it follow, so a part of a page can carry its own theme. Before, a derived token such as `--qti-bg-active` kept the value worked out at `:root`, whatever an ancestor of the item set.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - End attempt and upload look like the test controls.

  - **End attempt:** its button (`::part(button)`) is drawn like Previous and the item links: the theme's surface, border and radius, with the same hover, press and focus ring, and muted when disabled. It was the browser's default button.
  - **Upload:** the file input carries a new part, `input`, and its button (`::part(input)::file-selector-button`) is drawn the same way; the file name beside it takes the item's type and colour.
  - Both read the `--test-button-*` slots with the test controls' defaults, through the new `@mixin test-button`, so a host that repaints its test buttons repaints these too.

### Patch Changes

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - Radio and checkbox marks sit dead centre at any size, and a plain hottext has the field surface.

  - **Marks:** `--qti-control-size` and the marks drawn inside a control (the radio's dot, the checkbox's tick box) are rounded to an even number of pixels. At a fractional size (19.2px with `--cito-size-selector: 0.3em`) the gap round the dot was fractional, the ring and the dot antialiased differently, and the dot looked off centre. At the default 16px nothing changes.
  - **Hottext:** a hottext without `qti-input-control-hidden` or `qti-unselected-hidden` fills with the field surface (`--qti-bg`), as a text entry does, so on a tinted page or in a theme without borders a word still shows it can be picked. On a white page nothing changes.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - A chip placed in a drop now gets the theme's hover, press and focus ring (gap-match, match, associate, order). These rules were nested under `::part(drag)` and compiled to `:is(…::part(drag)):hover`, a selector the browser drops because a pseudo-element cannot sit inside `:is()`. They are written flat now and sit in the `interactions.states` layer, after the chip's own paint, so the hover and press tint win over it. A placed chip reached with Tab shows one solid `--qti-focus-color` outline. The order interaction's drop shows the theme ring on `:focus-visible` too. Two nested attribute rules after `::part()` (`[dragging]` on a placed chip, `[enabled]` on an order drop) are removed; they could never match.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - The theme's keyboard focus ring now shows on the placed chip in graphic-gap-match and on the point in select-point. Those rules were nested under `::part()` and compiled to `:is(…::part(…)):focus-visible`, which matches nothing in any browser; they are written as one selector now. Graphic-gap-match bank chips and match targets get the theme ring too, where they showed the browser's default ring: they had no focus rule, and match's ring sat on the drop part, which never takes focus.

  The build no longer wraps a `:state()` that follows `::part()` in its `[data-state]` fallback (`::part(drag):is(:state(x), [data-state~='x'])`). That form worked only because browsers parse `:is()` forgivingly; it is now emitted as plain `::part(drag):state(x)`, in a rule of its own when it shared a selector list with other selectors. No visible change.

- [#329](https://github.com/Citolab/qti-components/pull/329) [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-stamp` is no longer described as deprecated. Its JSDoc (and so the custom-elements manifest and the Storybook docs) said it would be removed, but it is the kept `stamp` plugin; the description now says what it renders.

## 10.0.0-next.10

### Minor Changes

- [#318](https://github.com/Citolab/qti-components/pull/318) [`b410a9f`](https://github.com/Citolab/qti-components/commit/b410a9f628da90986044a664f5aa12e46ed3b0ea) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-submit>` scores the test: on click it asks the test to submit (`cito-test-submit`), which runs outcome processing and then dispatches `cito-test-submitted`. `qtiTest.submit()` does the same from code. `qtiTest.outcomeProcessing()` now starts every run from the test outcomes' declared defaults, as QTI does and as the documentation already said; before, a rule that adds to its own outcome, such as `SCORE_TOTAL = sum + SCORE_TOTAL`, grew on every run.

## 10.0.0-next.9

### Patch Changes

- [#316](https://github.com/Citolab/qti-components/pull/316) [`b58d409`](https://github.com/Citolab/qti-components/commit/b58d4093456e38c992bf08cbbbc85ddf97abea40) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - The PCI iframe is now exactly as high as its content: it no longer adds 100px of empty space below it. The iframe keeps the width of its host instead of a fixed pixel width, so a PCI follows the item layout when it gets narrower, e.g. when QTI layout columns stack.

## 10.0.0-next.8

### Patch Changes

- [#310](https://github.com/Citolab/qti-components/pull/310) [`16a7f1d`](https://github.com/Citolab/qti-components/commit/16a7f1d92be2a25dcb866460ccc2cb7dfdc94609) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - `test-print-item-variables` prints a record value field by field (`time: 3.6, point: 455 250`, e.g. the response of a portable custom interaction) instead of `[object Object]`, for the value and the correct response. A correct response of `0` is printed instead of left out.

## 10.0.0-next.7

### Minor Changes

- [#309](https://github.com/Citolab/qti-components/pull/309) [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - The PCI iframe no longer loads anything from a public CDN. RequireJS (2.3.8, minified) and the QTI 3 shared vocabulary stylesheet (`native.css`: `qti-layout-row`, `qti-well`, `qti-padding-*`, …) are inlined into the iframe from this version of qti-components. It used to load RequireJS from cdnjs, and the whole qti-components bundle and `item.css` from unpkg (`@latest`). That bundle and the full `item.css` are not needed to run a PCI and are no longer loaded by default: a host that wants them in the iframe names its own copy with `data-components-cdn-url` / `data-components-css-url` (for example its own build of `@citolab/qti-components/cdn/index.js` and `item.css`). `data-require-js-url` still loads a different RequireJS instead of the inlined one. `@qti-components/theme` exports the vocabulary sheet as text: `@qti-components/theme/native-css`.

### Patch Changes

- [#309](https://github.com/Citolab/qti-components/pull/309) [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Record-cardinality responses for portable custom interactions. A `qti-response-declaration` with `cardinality="record"` now reads its correct response (`qti-value field-identifier="…" base-type="…"`) into a field map and keeps the declared field base types. A PCI that reports a record in QTI Appendix C JSON (`{ record: [{ name, base: { float | point | … } }] }`) has it stored as that field map (`{ time: '4.12', point: '455 250' }`) instead of `"[object Object]"`, gets it back in `boundTo` typed by the declaration, and receives the record correct response in `responseDeclaration`. `qti-field-value` accepts a variable declared with `cardinality="record"` and reports the field's base type, so `qti-gte`/`qti-lte` compare a float field and `qti-inside` tests a point field. `qti-correct` returns a record's correct response. `BaseType` gains `point`, and `@qti-components/base` exports `RecordValue`, `isRecordValue`, `readRecordFieldValues` and `inferRecordFieldBaseType`.

  Comparisons (`qti-gt`, `qti-gte`, `qti-lt`, `qti-lte`) with a NULL operand are NULL (false), as in QTI: a missing response or a missing record field used to count as 0, so `lte(RESPONSE, 5)` passed without a response.

  The PCI iframe takes the language of the interaction (the nearest `lang` or `xml:lang`, else the page's `lang`) instead of always `lang="en"`, so a PCI that follows `lang` shows its own texts in the item's language.

## 10.0.0-next.6

### Patch Changes

- [#305](https://github.com/Citolab/qti-components/pull/305) [`f700c5d`](https://github.com/Citolab/qti-components/commit/f700c5d4d0acd4219797211b1078c539fa43c62c) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Graphic gap match: when the graphic is drawn narrower than its declared width, the drop areas and the gap images now scale with it. The measured chip size no longer acts as each hotspot's minimum size (a hotspot's box is its `coords`), gap images scale by the graphic's factor (`--qti-graphic-scale`) in the bank and in the hotspot, and the drag clone accounts for that zoom so a drop lands where it is aimed.

## 10.0.0-next.5

### Major Changes

- [#261](https://github.com/Citolab/qti-components/pull/261) [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd) Thanks [@herrKlein](https://github.com/herrKlein)! - Removed `<test-paging-buttons-stamp>` and `<test-section-buttons-stamp>`, deprecated since before 9.0. Use `<test-stamp>` with a repeat: `<test-stamp><template><template type="repeat" repeat="{{ activeTestpart.items }}">…</template></template></test-stamp>` for items, `activeTestpart.sections` for sections. The repeated variable is still `item`.

  Behaviour difference: the removed elements listed the items (or sections) of every test part; the repeat lists those of the active test part. No surveyed host source uses either element.

- [#261](https://github.com/Citolab/qti-components/pull/261) [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd) Thanks [@herrKlein](https://github.com/herrKlein)! - The optional pieces of `qti-test` become plugins (`print`, `scoring`, `stamp`, `tts`, `view`): sets of files that use only the test's public API, with nothing in the core referring to them. Text-to-speech has its own folder; the others stay in `components/`. `@qti-components/test` still registers them, and the package root still exports them. The new entry `@qti-components/test/plugins/elements` lists every plugin's `{ tag, ctor }` entries for a scoped registry. A boundary spec (`plugin-boundary.spec.ts`) fails on a reference to a plugin from outside its folder and on an import of test internals; guide: Storybook "Guides / Test plugins".

  - **`computedContext.itemElement(identifier)`** (`@qti-components/base` type, set by `test-navigation`): the rendered `qti-assessment-item` for an item-ref identifier, looked up when called. Text-to-speech now reads only `computedContext`; it no longer uses the session context, reaches into `test-container`'s shadow root, or uses the test's internal context. A player that follows navigation must sit inside `<test-navigation>` (CitoTestUit and qti-player already place it there).

  Breaking:

  - A text-to-speech player that follows navigation must sit inside `<test-navigation>`, where `computedContext` is provided. Before, it found the item from anywhere on the page; outside `<test-navigation>` it now reads nothing. CitoTestUit and qti-player already place it inside.
  - Deep imports of the plugin files change: `components/test-item-to-speech/test-item-to-speech.js` is now `tts/test-item-to-speech.js`, and `components/index.js` no longer exports the plugins. Import from the package root or `@qti-components/test/plugins/elements`.

### Minor Changes

- [#261](https://github.com/Citolab/qti-components/pull/261) [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd) Thanks [@herrKlein](https://github.com/herrKlein)! - Test plugins can keep state that survives a reload. `QtiTestState.session.plugins` holds one JSON entry per plugin name; a plugin writes it with the request `cito-test-update-plugin-state` (`{ plugin, value }`, `null` removes the entry) and reads it from `computedContext.plugins` (or `pluginState(computedContext, name)`, typed by augmenting `QtiTestPluginState`). A host that already stores `state` stores it, because a change fires `cito-test-state-changed`. Entries of plugins that are not loaded are kept on a round trip. No `version` bump: the field is optional.

- [#261](https://github.com/Citolab/qti-components/pull/261) [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd) Thanks [@herrKlein](https://github.com/herrKlein)! - New plugin `<test-bookmark>`: a toggle (`role="button"`, `aria-pressed`) inside `<test-navigation>` that marks an item to come back to. In the toolbar it marks the item on screen; in `<template item-ref>` each item gets its own button, which marks that item. The marks are the item-ref identifiers in `state.session.plugins.bookmarks`, so a host that stores `state` stores them and a reloaded test shows them again. It reflects `bookmarked` and `disabled` on the host for styling; `bookmarkedItems(computedContext)` gives a host's own navigation the marks.

  CitoTestUit can replace `marked` on its context items with it; see `plans/host-migration/citotestuit.md`.

### Patch Changes

- [#261](https://github.com/Citolab/qti-components/pull/261) [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-stamp>` updates its context in `navigate="section"` too. It used to wait for an active item, and a test showing a section has none, so the template kept its empty defaults. `activeItem` is `{}` there; `activeSection`, `activeTestpart` and `test` (with `test.plugins`) are filled.

## 10.0.0-next.4

### Major Changes

- [#302](https://github.com/Citolab/qti-components/pull/302) [`c585b34`](https://github.com/Citolab/qti-components/commit/c585b346a510c533ae253c22335f7d6f578dda42) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-check-item>` no longer reaches into `<test-container>`'s shadow root. After ending the attempt it switches the test to a view, named by its new `view` attribute (default `scorer`), through `cito-test-switch-view`.

  Behaviour change: `[view]` content for other views, including `candidate`, is hidden while that view is active; before, every `[view]` element was shown. Use `<test-view-toggle>` to switch back. No surveyed host uses `<test-check-item>`.

## 10.0.0-next.3

### Minor Changes

- [#300](https://github.com/Citolab/qti-components/pull/300) [`e7bee3a`](https://github.com/Citolab/qti-components/commit/e7bee3a22d2f7ea1ae515ccc92a9e87e7eec5aeb) Thanks [@herrKlein](https://github.com/herrKlein)! - New test-level expression `qti-number-presented`: the number of selected item refs that have been presented to the candidate, with the same `section-identifier`, `include-category` and `exclude-category` filters as `qti-number-selected`. An item is presented once its `completionStatus` has left `not_attempted`, so items a linear test part passed over (pre-conditions, branch rules) and items not reached yet are not counted. Use it for totals over the candidate's own route, such as a maximum score of one point per presented item.

  - A presented item no longer keeps a `not_attempted` the test context held for it (a restored session, or values set with `updateItemVariables` before the item was reached): presenting an item starts its first attempt, so it takes the item's own status.

- [#300](https://github.com/Citolab/qti-components/pull/300) [`e7bee3a`](https://github.com/Citolab/qti-components/commit/e7bee3a22d2f7ea1ae515ccc92a9e87e7eec5aeb) Thanks [@herrKlein](https://github.com/herrKlein)! - `qtiTest.getTestFeedback(access?)` returns the `qti-test-feedback` elements that apply after outcome processing, so a host no longer filters them by hand. `qti-test-feedback` reads its `access` attribute (`atEnd`, the default, or `during`) and gets `matches(value)`: whether it applies for a value of its `outcome-identifier`, honouring `show-hide` and container values. It still renders nothing where it is declared: where and when to show it stays up to the host.

## 10.0.0-next.2

### Patch Changes

- [#298](https://github.com/Citolab/qti-components/pull/298) [`54ad14e`](https://github.com/Citolab/qti-components/commit/54ad14e4cf57ea95ccbc917ed734e46c6184c528) Thanks [@herrKlein](https://github.com/herrKlein)! - Adaptive items (`adaptive="true"`) are done when their response processing sets `completionStatus` to `completed`, not when `max-attempts` is reached. QTI 3 does not apply `max-attempts` to adaptive items, but the player did, so in a linear test with `max-attempts="1"` Next unlocked after a wrong first attempt while the item still had its next phase to show.

  - `test-navigation`: `done` for an adaptive item is `completionStatus === 'completed'`.
  - `test-end-attempt` is disabled once an adaptive item is completed.

## 10.0.0-next.1

### Minor Changes

- [#289](https://github.com/Citolab/qti-components/pull/289) [`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7) Thanks [@herrKlein](https://github.com/herrKlein)! - Sequencing in linear test parts: new `qti-pre-condition` and `qti-branch-rule` elements (`target` is an item ref, section or test part, or `EXIT_SECTION` / `EXIT_TESTPART` / `EXIT_TEST`). A "next" step in a linear part now skips items, sections and test parts whose pre-condition is false and follows the first branch rule that is true; nonlinear parts, deep links and item links are untouched. An expression that throws fails open for a pre-condition and does not branch for a rule; one that gives NULL (e.g. an unknown variable) is false. The first item of a linear part is checked against its pre-conditions too.

  - New public notifications: `cito-test-items-skipped` (`detail.ids`: the item refs passed over) and `cito-test-end-reached` (`EXIT_TEST`, or no eligible item left).
  - `qti-variable` can read an item session with `ITEMREF.VAR` (e.g. `Q01.SCORE`); an item that was never presented gives NULL.
  - `qti-match` and the other comparisons now work on `boolean` values (they were always false), so the `qti-end-attempt-interaction` pattern can be matched.

## 10.0.0-next.0

### Major Changes

- [#292](https://github.com/Citolab/qti-components/pull/292) [`8984eab`](https://github.com/Citolab/qti-components/commit/8984eab2eacc6b7d7a9b9454c3c21334cb18dfc3) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-extended-text-interaction` reads `min-strings`, defaulting to 0 as in the QTI spec. An empty field is now valid unless `min-strings="1"` is set; it used to be invalid. Items that relied on that (e.g. gating next or end-attempt on an answer) must add `min-strings="1"`.

### Minor Changes

- [#285](https://github.com/Citolab/qti-components/pull/285) [`b1ea89b`](https://github.com/Citolab/qti-components/commit/b1ea89b72109f8acc7f73b88fce920cb453c21a3) Thanks [@herrKlein](https://github.com/herrKlein)! - The test's public events get the `cito-` prefix, declared in one module (`public-events.ts`): requests `cito-test-navigate`, `cito-test-end-attempt`, `cito-test-update-outcome`, `cito-test-switch-view`; notifications `cito-test-navigated` (new: sent only after a navigation succeeded and rendered), `cito-test-navigation-started`, `cito-test-navigation-failed`, `cito-test-rendered`, `cito-test-loaded`, `cito-test-state-changed`, `cito-item-ref-connected`.

  - **Deprecated:** the old names (`qti-request-navigation`, `test-end-attempt`, `test-update-outcome-variable`, `on-test-switch-view`, `qti-navigation-loading-started`, `qti-navigation-error`, `qti-test-loaded`, `qti-assessment-test-connected`, `qti-state-changed`, `qti-assessment-item-ref-connected`) are still sent and handled, with the same `detail`. They go in the next major. A request sent under an old name (`qti-request-navigation`, `test-end-attempt`, …) logs a one-time `console.warn` naming the new one.
  - `qti-navigation-loading-ended` is unchanged and deprecated without a replacement: it also fires on failure and cancellation. Use navigated / failed.

  Host entries: `plans/host-migration/{kennisnet,citotestuit,peilinglezen}.md`.

- [#285](https://github.com/Citolab/qti-components/pull/285) [`b1ea89b`](https://github.com/Citolab/qti-components/commit/b1ea89b72109f8acc7f73b88fce920cb453c21a3) Thanks [@herrKlein](https://github.com/herrKlein)! - The item's public events get the `cito-` prefix, declared in `public-events.ts` and exported from `@qti-components/elements`: `cito-item-response-changed`, `cito-item-outcome-changed`, `cito-item-rendered` and `cito-item-rubric-placement` (cancelable). `detail` is unchanged.

  - **Deprecated:** `qti-interaction-changed`, `qti-outcome-changed` and `qti-rubric:discretionary-placement` are still sent and handled next to the new names, and go in the next major. An old name sent into the test logs a one-time `console.warn` naming the new one. A rubric listener that cancels either name keeps the block where it is.
  - `qti-assessment-item-connected` stays: it is internal plumbing for the test and item container. Hosts use `cito-item-rendered`.

  Host entries: `plans/host-migration/{kennisnet,citotestuit,peilinglezen}.md`.

### Patch Changes

- [#283](https://github.com/Citolab/qti-components/pull/283) [`4476095`](https://github.com/Citolab/qti-components/commit/4476095f7cb1939ce780980f3a7a3317fc86c5c0) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Make `qti-graphic-gap-match-interaction` fit its container, with its drop areas scaling along — as `qti-hotspot-interaction` already does.

  **The graphic overflowed, and its drop areas could not follow it.** An item declares the graphic at the size its `coords` were authored in — often a full-resolution picture, `width="1600"`. The interaction rendered it at exactly that size, so in a two-column layout or on a phone it ran far past its column. Capping the picture alone would not have helped: the drop areas were written as pixel offsets (`left: 79px`), so a narrower picture would have left them on the wrong part of it.

  The drop areas are now placed with `positionShapes`, the helper the hotspot interaction uses: percentages of the graphic's declared size, inside a slot that is exactly the graphic's box. The graphic takes `max-width: 100%; height: auto` and keeps the aspect ratio its width/height attributes declare (pinned as `aspect-ratio`, because an `<object>` derives none from its attributes and an `<img>` defers to its bitmap's). It never upscales. `ellipse` and `poly` drop areas, which the pixel code skipped, are positioned too.

  The theme restates the fluid sizing for the graphic (a direct child of the interaction), because `reset.css` gives every picture inside an interaction `max-width: none`, which outranks the component's `::slotted()` rule. A draggable's own picture is untouched and keeps the same size in the bank and in its drop area.

  With `qti-choices-left` / `qti-choices-right` the image slot is now capped at 75% instead of forced to it, so it stays the graphic's box.

  Not covered: a drop area still grows to fit the largest draggable (`--qti-dropzone-min-*`), so on a heavily scaled graphic a small drop area can be larger than its authored shape. `qti-hotspot-interaction` has the same `reset.css` override issue and is left for a separate change.

- [#291](https://github.com/Citolab/qti-components/pull/291) [`0fb1914`](https://github.com/Citolab/qti-components/commit/0fb19146d8015e6b76a576671adea0d92051d891) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-slider-interaction` starts at the response declaration's `qti-default-value`, and no longer saves its lower bound as the response before the candidate moves it ([#290](https://github.com/Citolab/qti-components/issues/290)).

  QTI 3 gives a slider no initial position of its own: it starts at the default of its response variable, or has no value. The slider used to seed itself with `lower-bound` on connect and publish that, which overwrote a declared default, and let a candidate pass `allow-skipping="false"` with a value they never chose. Now:

  - With a `qti-default-value`, the slider shows it and the response is that value.
  - Without one, the response is `null` until the candidate moves the slider. The knob rests at the lower bound with no value label. (With `lower-bound="0"` nothing was saved before either.)
  - Setting `response` (or `reset()`, which used to do nothing) shows the value without publishing it; only the candidate's input is published.
  - The slider exposes `aria-valuemin`, `aria-valuemax` and `aria-valuenow` through `ElementInternals`.

## 9.4.0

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

- [#230](https://github.com/Citolab/qti-components/pull/230) [`7937fd5`](https://github.com/Citolab/qti-components/commit/7937fd52870a18938f24c3f835d591f6b644cc3c) Thanks [@herrKlein](https://github.com/herrKlein)! - `qtiContext` (the `QTI_CONTEXT` variable: test, candidate and environment identifiers plus the optional shuffle `seed`) is now provided by `qti-test`, and the test reads the seed from itself instead of reaching into `test-navigation`. Set it with `qtiTest.qtiContext = …`.

  `test-navigation.qtiContext` is deprecated and kept as an alias: reading it returns the enclosing test's value and writing it replaces that value, so hosts that set the seed there keep working. It is removed in the next major, and writing it prints one console warning per element naming the replacement. Reading it does not warn, and neither does the library's own writing. Before this change it was a second provider; now there is one value, so the two can no longer disagree. The alias finds the test across shadow roots. Set before the navigation is inside a `qti-test` (a React host sets props before attaching the element), a write is held and handed over when it connects.

  Covered by this repo's stories: the seed through both routes gives the same shuffle order, including a story that builds the elements in the order React does, which also passes on the previous release. Not run against a host application. CitoTestUit, which passes its per-session seed as the `qtiContext` prop of `<test-navigation>`, is the flow to check.

  Host migration: [CitoTestUit](plans/host-migration/citotestuit.md).

  Everything deprecated, and what is planned for the next major: the new Deprecations page.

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

- [#232](https://github.com/Citolab/qti-components/pull/232) [`c572724`](https://github.com/Citolab/qti-components/commit/c572724b9f2a57cabac632354b49f6caf8911533) Thanks [@herrKlein](https://github.com/herrKlein)! - Components inside a `qti-test` now find it through context instead of `closest('qti-test')`. `closest()` stops at the first shadow root, so a `test-container` or item-ref that a host renders inside its own component skipped `postLoadTestTransformCallback` and `<template item-ref>` without a word; context crosses shadow roots. The context is internal to `@qti-components/test` and not exported.

  A `ContextRoot` is attached to `document.documentElement`, once per page, when `@qti-components/base` loads. It holds a context request nobody answered and asks again when a provider connects, so a component that upgrades before the element providing its context still gets the value. It holds subscribing requests only, which every `@consume` in the library is, and holds them weakly. Code that registers elements in order is not affected.

  What to check in a host:

  - Anything that renders `test-navigation`, `test-container` or items inside a custom element's shadow root under a `qti-test`: `postLoadTestTransformCallback` and `<template item-ref>` now apply there.
  - Pages that run other Lit contexts of their own: the root is page-wide and sees their unanswered requests too. It only replays them when a provider shows up, so nothing changes unless one was being missed.

  Covered by this repo's stories and specs; not run against a host application. Host migration: [CitoTestUit](plans/host-migration/citotestuit.md).

- [#254](https://github.com/Citolab/qti-components/pull/254) [`24337a8`](https://github.com/Citolab/qti-components/commit/24337a83f98677b5f5152009ca215f70d6fa611a) Thanks [@herrKlein](https://github.com/herrKlein)! - `<test-item-to-speech>`:

  - Skips content that is not rendered (hidden feedback, a scorer-only rubric block) and reads it once it is shown.
  - Decides which item to read from where it is placed: inside a `qti-assessment-item-ref` (e.g. a `<template item-ref>`) it reads that item; anywhere else it follows the navigation cursor, as before.
  - Keeps working after navigating to the item already on screen.

  `item-ref-id` is removed: a player in a `<template item-ref>` already reads its own item without it. A player outside any item ref that used `item-ref-id` to pin one item now follows navigation instead.

### Patch Changes

- [#253](https://github.com/Citolab/qti-components/pull/253) [`614c666`](https://github.com/Citolab/qti-components/commit/614c666eb28117e9dd8d432c00465793704448a2) Thanks [@herrKlein](https://github.com/herrKlein)! - A shared stimulus is placed as its whole `qti-assessment-stimulus` instead of only its `qti-stimulus-body`, so the content inherits the stimulus' `xml:lang` and text-to-speech and screen readers read it in the right language. The new `qti-assessment-stimulus` element generates no box (`display: contents`), so layout is unchanged. It drops the stimulus' QTI `title` when placed, which would otherwise show as a tooltip over the whole passage.

- [#234](https://github.com/Citolab/qti-components/pull/234) [`aeda9f1`](https://github.com/Citolab/qti-components/commit/aeda9f10f7a816a90b671632957b96cce3502d90) Thanks [@herrKlein](https://github.com/herrKlein)! - `qtiTest.outcomeProcessing()` now finds the test's own outcome processing when the test is loaded through `test-container`. The container renders the test into its own shadow root, which the old lookup on `qti-test` could not see, so the call found nothing, returned `false` and did nothing. With a test rendered straight into `qti-test` it behaved as before.

  No surveyed host calls it. If one does, it now runs where it used to be a silent no-op, so check what it was relied on to do.

  Covered by a story that loads a test with an `<qti-outcome-processing>` through `test-container`, which fails on the old code.

- [#226](https://github.com/Citolab/qti-components/pull/226) [`9e52bb7`](https://github.com/Citolab/qti-components/commit/9e52bb7720ab9b47895e57fd80410486bacf29b1) Thanks [@herrKlein](https://github.com/herrKlein)! - Keep restored template values. An item handed template values through `variables` — when it is revisited in a test, or a session is resumed — no longer draws new ones in template processing, so the candidate sees the question they answered. Template processing still runs, so correct responses are derived from the restored values, and values restored after processing re-derive them. Values restored before a template declaration has registered are kept too.

  ## Migration for hosts

  No API change. A behaviour change for hosts that resume sessions: an item revisited or restored with template values now shows those values instead of drawing new ones. A host that relied on a fresh draw on every visit must clear the item's template values before restoring. Hosts that restore through `qtiTest.state` (or `testContext`) need no change: **Kennisnet**, **CitoTestUit** and **PeilingLezen** all benefit without code changes.

- [#227](https://github.com/Citolab/qti-components/pull/227) [`0fe97cf`](https://github.com/Citolab/qti-components/commit/0fe97cf00fa96710ce38754c05282b1eb03ef53d) Thanks [@herrKlein](https://github.com/herrKlein)! - Label the session context `sessionContext` instead of `testContext`, so it is told apart from the test context in devtools. The context itself is unchanged.

  ## Migration for hosts

  Only affects code that finds the context by its label, such as devtools filters. Components consuming the context, including PeilingLezen's custom interactions, are unaffected.

## 9.3.0

### Minor Changes

- [#221](https://github.com/Citolab/qti-components/pull/221) [`c156699`](https://github.com/Citolab/qti-components/commit/c1566999833777e5c95d4759fe72600bcdd0b1ee) Thanks [@herrKlein](https://github.com/herrKlein)! - Add `item` to the `<template item-ref>` model on `qti-assessment-item-ref`.

  `item` is this ref's entry in the computed context — the same object the stamps iterate as `item` —
  so a template can show `{{ item.index }}`, `{{ item.score }} / {{ item.maxScore }}` and the rest of
  the item's state. The element subscribes to the context, so the template re-renders as scores come
  in. Undefined until the test has computed it.

- [#221](https://github.com/Citolab/qti-components/pull/221) [`c156699`](https://github.com/Citolab/qti-components/commit/c1566999833777e5c95d4759fe72600bcdd0b1ee) Thanks [@herrKlein](https://github.com/herrKlein)! - The test controls (`test-next`, `test-prev`, `test-item-link`, `test-section-link`,
  `test-check-item`, `test-end-attempt` and the text-to-speech buttons) share one resting look that
  reads the qti-theme tokens — `--qti-component-*` for the box, `--qti-bg-active` on hover,
  `--qti-focus-*` for a `:focus-visible` ring — with the theme's defaults as fallbacks, so they
  follow a brand and still look the same without qti-theme loaded. This replaces the light-grey
  fill. `--test-button-*` slots (`background-color`, `color`, `border-color`, `border-radius`,
  `hover-background-color`, `size`) repaint the test controls alone.

- [#221](https://github.com/Citolab/qti-components/pull/221) [`c156699`](https://github.com/Citolab/qti-components/commit/c1566999833777e5c95d4759fe72600bcdd0b1ee) Thanks [@herrKlein](https://github.com/herrKlein)! - `test-item-to-speech`: speak each element in its own language, a player per item, and pick mode.

  - **Language resolution.** Each reading element is spoken in the language of the nearest `lang`
    (or `xml:lang`): the element, its closest ancestor — across shadow roots — then `<html lang>`,
    and only then the `language` attribute, which is now a fallback.
  - **A player per item.** `item-ref-id` pins a player to one `qti-assessment-item-ref`, so it reads
    that item whatever the navigation cursor points at. That makes a player per item possible on a
    section page, for instance from a `<template item-ref>`:
    `<test-item-to-speech item-ref-id="{{ identifier }}">`. Unset, the player follows
    `navItemRefId` as before.
  - **Several players on a page** share the browser's one speech queue: starting one stops any other,
    a player never cancels speech or clears highlights it does not own, and moving to another section
    stops every player, pinned or not.
  - **Pick mode.** `<test-tts-pick>` highlights every reading element; a click on one starts reading
    from there. The player reflects it as `:state(picking)`.
  - Reading elements now include `qti-prompt` and `qti-simple-choice`, and nested matches are read
    once. Prev/next stay enabled before the elements have been collected, and play after the last
    element starts the item over.
  - **Icon buttons.** The controls draw SVG icons instead of text glyphs, so every button has the
    same box, each with an English accessible name. Slotted content still replaces the default, and
    a slotted `<svg>` is sized like it; `label` (plus `pause-label` on `<test-tts-play>`) names the
    button, which a slotted icon needs. The controller lays its controls out as a wrapping row.

## 9.2.0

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

- [#219](https://github.com/Citolab/qti-components/pull/219) [`aee42e6`](https://github.com/Citolab/qti-components/commit/aee42e664e5c2dce5630cce0493118bff8655e7c) Thanks [@herrKlein](https://github.com/herrKlein)! - Finish the `<template item-ref>` hook on `qti-assessment-item-ref`.

  The element has carried a `myTemplate` property and a `render()` that branches on it since the
  stamp components were written, but the one line that resolves the template was commented out, so
  `myTemplate` was never assigned and the branch was dead. A host that wanted to put its own chrome
  around every item — a bookmark, an index number, a score badge — had no seam at all, and the only
  way in was to replace the registered element.

  Put a `<template item-ref>` in the light DOM of your `<qti-test>` and every item-ref in the test
  renders with it:

  ```html
  <qti-test>
    <template item-ref>
      <div class="badge">{{ identifier }}</div>
      {{ xmlDoc }}
    </template>
    …
  </qti-test>
  ```

  The template is the whole render, so it places `{{ xmlDoc }}` itself; leaving it out renders the
  chrome and no item. Without a template the element renders the item exactly as before, so this is
  additive — nothing that works today changes.

  The model is `ItemRefTemplateModel`: `xmlDoc`, `identifier`, `href`, `category`, and `itemRef` as
  the escape hatch for a template that needs a handler or a host value, reached through a property on
  the element.

  Two fixes to the commented code it replaces. The lookup assumed the ref always sits directly inside
  a shadow root (`getRootNode().host.closest('qti-test')`), which throws for a ref in plain light DOM
  and for one nested deeper than one root; it now climbs root by root and gives up quietly when there
  is no enclosing `<qti-test>`. And `myTemplate` was declared as an always-assigned
  `TemplateFunction`, which it never was — it is now `TemplateFunction | null`, matching
  `test-scoring-buttons`.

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

- [#214](https://github.com/Citolab/qti-components/pull/214) [`f08846d`](https://github.com/Citolab/qti-components/commit/f08846d28d4df75bcce80ea443b3c2662f4a7d9b) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Fix a dropped picture rendering low and hanging out of its hotspot in `qti-graphic-gap-match-interaction` ([#213](https://github.com/Citolab/qti-components/issues/213)).

  `qti-gap-img` never called `super.connectedCallback()`, so Lit never enabled updating and the element had no shadow root — which made `qti-gap-img.styles.ts`, the stylesheet that centres the picture, dead code. The source already carried a note saying exactly that. Without it the authored `<img>` / `<object>` was laid out as an inline replaced element on a text baseline rather than centred: it sat low in the chip with the line box's descender space below it.

  On the 1EdTech "Airport Tags" example, whose hotspot `A` is authored `coords="12,108,39,121"` (27x13) around an 18x9 picture, the picture rendered 7px down from the hotspot top, 2.5px below its centre, with its bottom 3px past the box. The chip also measured 18px tall for a 9px picture, and that measurement feeds `--qti-dropzone-min-height` — so the hotspot itself was inflated to 27x18 and the box on screen was not the box in the item either.

  `qti-gap-img` now calls `super.connectedCallback()` and renders a `<slot part="label">`, matching `qti-gap-text`, the sibling chip that always did this correctly. The chip is the size of its picture, the hotspot keeps the size its `coords` declare, and the picture lands centred inside it.

- [#212](https://github.com/Citolab/qti-components/pull/212) [`ef9793e`](https://github.com/Citolab/qti-components/commit/ef9793ef56ae950989e6d8e1e5b35d2ea3c64606) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Fix `qti-graphic-order-interaction` on the QTI 3 spec form of an ordering item ([#209](https://github.com/Citolab/qti-components/issues/209)). Two defects, either of which broke it on its own.

  **RESPONSE ignored the candidate's ordering.** The interaction only wrote `aria-ordervalue` on each hotspot; the response itself was published by `ChoicesMixin` as the set of _checked_ choices in **DOM order** — the one thing an ordering must not do. `ChoicesMixin.maxChoices` also defaults to `1`, so each click cleared the previous hotspot and made the interaction a `radiogroup` of `radio`s. Clicking A, D, C, B left `RESPONSE` as the single identifier `"B"` where the `ordered` cardinality declaration expects `["A","D","C","B"]`, so response processing never scored the item — while the pins painted 1-2-3-4 and made it look right.

  The response is now the ordering: `max-choices` defaults to `0` (no limit, QTI's default for an ordering), the interaction publishes the ordered identifier list itself, and pins plus `aria-ordervalue` are derived from the response rather than kept as a second copy of it. Deselecting a hotspot renumbers the rest by falling out of the array, and a response set from anywhere else — a restored attempt, a correct-response display, an author setting the property — now repaints the pins.

  **An `<object>` graphic left every hotspot unpositioned.** QTI 3 carries the graphic as `<object type="image/png" data="…">`, which is what the spec's own graphic interaction examples use, but the hotspots were positioned against `querySelector('img')`. On a spec-form item that is `null`, `positionShapes` threw, and no hotspot got a position — so all of them collapsed onto the theme's `100%x100%` and stacked as one large box below the graphic. Only items that had been through a converter rendered at all.

  `findGraphic` now accepts `<img>` and `<object type="image/*">` alike, and `positionShapes` resolves the coordinate space from either — including the two forms where the attributes cannot supply it. `width`/`height` are **optional** on the QTI `<object>` (only `data` and `type` are required), so a graphic that declares no size falls back to the bitmap's own, probed by loading the same URL and cached per element. And QTI's `LengthDType` is `[0-9]+%?`, so `width="50%"` is valid markup on either form: a percentage is a layout instruction, not a coordinate space, and reading it as `50px` used to push every hotspot off the graphic — it now falls back to the intrinsic size too. A graphic whose size cannot be resolved at all is reported instead of silently writing `NaN%` and leaving the hotspots full-size.

  `qti-hotspot-interaction`, `qti-graphic-associate-interaction` and `qti-select-point-interaction` make the same `img`-only assumption and are not covered here.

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

- [#212](https://github.com/Citolab/qti-components/pull/212) [`ef9793e`](https://github.com/Citolab/qti-components/commit/ef9793ef56ae950989e6d8e1e5b35d2ea3c64606) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Report a malformed item instead of rendering the browser's XML parse error as the item ([#211](https://github.com/Citolab/qti-components/issues/211)).

  `DOMParser.parseFromString(text, 'text/xml')` never throws: on a malformed document it returns a _document describing the failure_, an HTML page reading "This page contains the following errors…". `parseXML` and `loadXML` handed that straight back, `toHTML` copied it into the DOM node by node, and the player rendered the browser's error page as the item's content — silently, because `item-container` wraps both entry points in a `try`/`catch` that nothing ever reached.

  Both now detect the parser-error document and throw, carrying the parser's own message so the line and column of the real problem survive. The error document is matched by its namespace rather than by tag name, so an item that legitimately contains an element named `parsererror` is not mistaken for a failure.

  Leading whitespace and a BOM before the XML declaration are stripped before parsing. A blank line in front of `<?xml` is fatal to the letter of the XML spec, and it is also one of the most common artefacts of an item that has been through an editor or a copy and paste — the parser already tolerated the analogous BOM case. That is the input that surfaced this: it rendered as `error on line 2 at column 6: Invalid processing instruction: <?xml`.

- [#215](https://github.com/Citolab/qti-components/pull/215) [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54) Thanks [@BrianCitolab](https://github.com/BrianCitolab)! - Stop mangling fractional outcome values on comma-decimal locales.

  `convertNumberToUniversalFormat` ran `.replace('.', '')` over `Number.prototype.toString()`, which
  always uses `.` regardless of locale. On any browser whose locale uses a decimal comma (nl, de, fr,
  ...) that deleted the separator instead of converting it: a score of `0.5` was stored as `"05"` and
  `1.5` as `"15"`, so every SCORE with a fraction came out ten times too big. On dot-decimal locales
  the other branch called `toLocaleString()`, which grouped thousands — `1234.5` became `"1,234.5"`.

  Both branches are gone. `toString()` already produces QTI's format — a plain decimal with `.` and no
  grouping — on every locale. Affects `qti-set-outcome-value`, `qti-lookup-outcome-value`,
  `qti-set-template-value` and `qti-set-correct-response`.

## 9.1.0

### Minor Changes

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

### Patch Changes

- [#206](https://github.com/Citolab/qti-components/pull/206) [`3984227`](https://github.com/Citolab/qti-components/commit/39842270a207dfb43e0cd95a9a63faaaaf6a8989) Thanks [@herrKlein](https://github.com/herrKlein)! - Make `@heximal/templates` a dependency of `@qti-components/test` instead of a peer.

  A peerDependency says "there must be exactly one of these, and you own the choice". Neither half is
  true here: `@heximal/templates` is a templating library used by seven files inside one package, it
  has no singleton requirement, and no consumer has any reason to hold an opinion about its version.
  Peering it just forced every consumer to install a transitive implementation detail by hand.

  That was a real failure, not a theoretical one. Under an install that does not auto-install peers —
  Yarn 2+, or pnpm with `auto-install-peers=false` — the published `@qti-components/test@1.6.1` cannot
  resolve its own import:

  ```
  @heximal/templates  ->  MODULE_NOT_FOUND
  ```

  As a plain dependency it now installs automatically, and the consumer declares nothing.

  `lit` and `@lit/context` stay peers, where the reasoning does hold: two copies of Lit mean two
  `ReactiveElement` base classes, so `instanceof` fails across them, and Lit's own multi-version
  warning fires.

- [#204](https://github.com/Citolab/qti-components/pull/204) [`bea30e9`](https://github.com/Citolab/qti-components/commit/bea30e9c6df3e2e71d14b4deaa6c3de288a6e92d) Thanks [@herrKlein](https://github.com/herrKlein)! - Declare the shared runtime dependencies through a pnpm catalog, so Lit cannot drift out of
  alignment again.

  `lit` was hand-written in 62 places across 34 manifests at two different ranges — `^3.3.1` in every
  `peerDependencies` block, `^3.3.3` in every `devDependencies` block — and `@citolab/qti-components`
  declared `^3.3.3` as a hard `dependency`. A consumer pinned to 3.3.1 or 3.3.2 could satisfy the
  parts and not the umbrella, which is how a package manager ends up installing a second copy of Lit.
  Two copies mean two `ReactiveElement` base classes (`instanceof` fails across them) and two
  `@lit/context` registries; because the contexts in `@qti-components/base` are keyed with a unique
  `Symbol()` rather than `Symbol.for`, every `@consume` then silently never resolves — no error, no
  log.

  `lit`, `@lit/context` and `@heximal/templates` now live in the `catalog:` block of
  `pnpm-workspace.yaml`, and every manifest references them as `"catalog:"`. The peer and dev ranges
  are unified on `^3.3.1`, the wider of the two: it still installs 3.3.3 locally, and narrowing it
  would exclude consumers the sibling packages already accept.

  The only change to a published manifest is `@citolab/qti-components`'s `dependencies.lit`, which
  widens from `^3.3.3` to `^3.3.1` to match its own parts. Every other packed manifest is byte
  identical — `pnpm pack` and `pnpm publish` resolve `catalog:` back to the real range in
  `dependencies`, `devDependencies` and `peerDependencies` alike. No resolved version changes.

  Two pieces of tooling had to move with it, because **npm does not understand the `catalog:`
  protocol and copies the literal string through**:

  - `tools/testing/consumer-types.mjs` now packs with `pnpm pack` instead of `npm pack`, and asserts
    the packed manifest contains no leftover `catalog:` or `workspace:` range.
  - The pkg.pr.new prerelease workflow now passes `--pnpm`. pkg-pr-new shells out to `<pm> pack` and
    that pm defaults to npm, so without the flag every prerelease tarball would have declared
    `"lit": "catalog:"` — not a version range — and failed to install downstream.

  The `storybook` override also moves to the catalog, retiring the deprecated `$storybook`
  version-reference syntax that publint was warning about.

## 9.0.0

### Major Changes

- [#203](https://github.com/Citolab/qti-components/pull/203) [`a5739c6`](https://github.com/Citolab/qti-components/commit/a5739c6327dd3e850081dfd76f6b5923d3fbbfdd) Thanks [@herrKlein](https://github.com/herrKlein)! - `@citolab/qti-components/corrections` is now a drop-in alternative to the package root. Where the root registers the standard delivery elements, this registers the same set with the correction variants substituted for the tags they cover, plus the correction-only controls:

  ```html
  <script type="module">
    import '@citolab/qti-components/corrections';
  </script>
  ```

  Elements without a correction variant — the processing operators, most test controls, interactions like media and upload — still get their standard constructor, so the page works as a whole.

  **Breaking:** that subpath previously only re-exported `@qti-components/corrections` and registered nothing. It still exports everything it did, but importing it now defines custom elements. Anything importing it purely for the mixins, types or constructors should move to the package root.

  Importing `@citolab/qti-components` is unchanged.

  Registration is first-wins and silently so — every `register.ts` guards with `if (!customElements.get(tag))` — so importing both entry points leaves the correction variants inactive with no error. The corrections entry detects that and warns, naming the tags it could not claim.

### Minor Changes

- [`0822231`](https://github.com/Citolab/qti-components/commit/0822231381b8b4d5d6f98c524e86cf2ef42f12ce) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Implement the `qti-printed-variable` formatting attributes: `format`, `base`, `index`, `power-form`, `field`, `delimiter` and `mapping-indicator`.

  The element rendered its value with `JSON.stringify(value, null, 2)` and declared none of these attributes, so every printed variable came out as JSON: a single value carried its quotes (`"ChoiceA"`, `"1"`), and an ordered or multiple variable printed as a pretty-printed array —

  > Here is a set of numbers: `["-98",\n  "2",\n  "-70",\n  "48"]`

  — instead of a delimited list. That is what made the mc_stat2 example look like it was printing nothing useful ([#134](https://github.com/Citolab/qti-components/issues/134)).

  Now a container prints its values joined by `delimiter` (default `;`), a record prints `name=value` pairs using `mapping-indicator` (default `=`), `index` selects one value of an ordered variable (1-based), `field` selects one field of a record, `base` prints an integer in another number base, `power-form` prints numeric values in exponential form, and `format` applies a printf-style conversion string (`%.2f`, `Score: %d`, flags `-+ 0#`, width, precision, and the conversions `d i u o x X f F e E g G s c`). A NULL variable — absent, null, or an empty container — prints nothing.

  Closes [#202](https://github.com/Citolab/qti-components/issues/202).

### Patch Changes

- [#201](https://github.com/Citolab/qti-components/pull/201) [`eac8b80`](https://github.com/Citolab/qti-components/commit/eac8b80db65b08c01314fc5a6fd9630afbae3541) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - No-op `test-navigation`'s candidate events when there is nothing to act on.

  The navigation buttons are clickable before a test document has loaded — a failed
  `assessment.xml` fetch leaves them enabled indefinitely — so a click could reach a handler
  that dereferenced the test element, the item-ref and its assessment item unguarded, throwing
  `TypeError: Cannot read properties of undefined (reading 'querySelector')`.

  `test-end-attempt` now resolves the item through the existing `activeAssessmentItem` getter and
  `test-update-outcome-variable` through `#assessmentItemFor`, each returning early when nothing is
  rendered. Autoscoring resolves the item from the interaction event's own path, so
  `qti-interaction-changed` also returns early for a change raised outside an assessment item.

  `test-show-correct-response` and `test-show-candidate-correction` need no change: they are handled
  by `TestNavigationCorrection` in qti-corrections, which already resolves the item through optional
  chaining.

- [`1252a5b`](https://github.com/Citolab/qti-components/commit/1252a5b0f6c9dc1205101ab9844729c6a9e2918c) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Fix drops being refused by a drop target that spans the full width of its interaction.

  `closestCornersWithInventoryPriority` — the default collision algorithm for slotted drag-drop — ranks zones by **average corner distance**, which grows with a zone's own dimensions: the corners of a wide target are far from the drag even when the drag sits dead centre in it. The inventory container then won the `distance <= droppableDistance * 1.5` comparison, so the chip animated back to the source set and the response stayed empty.

  A `qti-match-interaction` whose second match set holds a single target hit this every time, because one target renders full-width. That is the item reported in [#145](https://github.com/Citolab/qti-components/issues/145): four image choices and one "The biggest obtuse angle" target that nothing could be dropped into.

  The closest droppable now wins outright when the drop point is inside it, which is size-independent — mirroring the absolute priority the inventory container already had for the same test. Scoped to the closest droppable on purpose: it settles droppable-vs-inventory and never which droppable wins, so overlapping targets (a filled `qti-associable-hotspot` grown over its neighbour, say) stay the corner ranking's business.

## 8.2.0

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

- [#194](https://github.com/Citolab/qti-components/pull/194) [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Keep the test-level outcomes a test document declares.

  Test-level `qti-outcome-declaration` elements register themselves into the test context as they
  connect, by dispatching `qti-register-variable`. They are children of `qti-assessment-test`, so they
  connect — and register — _before_ the test element announces `qti-assessment-test-connected`.

  The test host reset its context on that announcement, which threw every one of those registrations
  away. No test-level outcome could then be read or set: `getOutcome` returned nothing, and
  `qti-set-outcome-value` at test level reported the identifier as unavailable.

  `test-container` now announces a new test document with `qti-testdoc-loaded` at the point it assigns
  it, and the host resets on that instead. Lit's re-render is async, so the reset still lands before
  any child of the new document connects. `qti-assessment-test-connected` keeps its remaining job of
  adding the item-refs, and now preserves what the document registered.

  This also removes a dead guard: the old handler tested `testContext.items.length > 0` immediately
  after assigning the initial context, so the condition could never hold.

### Patch Changes

- [#199](https://github.com/Citolab/qti-components/pull/199) [`9073338`](https://github.com/Citolab/qti-components/commit/9073338d093389485b43449e53043c451e04159a) Thanks [@herrKlein](https://github.com/herrKlein)! - Fix inherited attributes/members/slots/events/csspart metadata silently missing from the generated custom elements manifest and JSX types for components that only inherited an API from a mixin/base class and didn't declare an entry of their own. Caused by a breaking change in `@wc-toolkit/cem-utilities@1.6.0` that `@wc-toolkit/cem-inheritance` relies on; `@wc-toolkit/cem-utilities` is now pinned to `1.2.0` until upstream is fixed ([wc-toolkit/cem-inheritance#30](https://github.com/wc-toolkit/cem-inheritance/issues/30)).

- [`bad7a8a`](https://github.com/Citolab/qti-components/commit/bad7a8a052c009d80c343e828bee99df363c739b) Thanks [@herrKlein](https://github.com/herrKlein)! - Fix the drag-handle grip rendering off-centre on `qti-gap-text` chips and `qti-simple-associable-choice` chips (used by gap-match, associate and match interactions).

  The grip is a theme-drawn `::before` on `::part(control)`, centred with `vertical-align: middle` — a line-box/font-metric alignment, not a geometric one. `qti-gap-text` and `qti-simple-associable-choice` gave their `control` div no layout of its own, so the glyph's position drifted with font/line-height. `[part='control']` now flex-centres its content (`display: flex; align-items: center; justify-content: center`), matching the fix `qti-simple-choice` already had for its own control.

- [#198](https://github.com/Citolab/qti-components/pull/198) [`0173d1d`](https://github.com/Citolab/qti-components/commit/0173d1d93e6e780d97cf5c1412fad89cccf6743c) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Resolve test-level outcomes in variable expressions.

  The `variable` expression and `getVariables()` only consulted item scope, so a test-level outcome
  that had just been set — a total summed in outcome processing, say — could not be read back:
  `<qti-variable identifier="TEST_SCORE"/>` resolved to `undefined` and threw once used in a
  comparison.

  Item scope is resolved first, then the test-level outcome variables, mirroring how
  `qti-printed-variable` already does it — and an unresolved identifier now returns `null` instead of
  throwing. This is the pattern the QTI 3.0 spec's own feedback examples rely on: set a total via
  `qti-test-variables`, then branch on it with `qti-variable` in an `outcomeCondition`.

## 8.1.0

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

- [#193](https://github.com/Citolab/qti-components/pull/193) [`7c7619c`](https://github.com/Citolab/qti-components/commit/7c7619c4a9ab8e98ec6ab7e5bfcc5475bc32aa3e) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Add `qti-outcome-condition` with its `qti-outcome-if` / `qti-outcome-else-if` / `qti-outcome-else`
  branches.

  `outcomeCondition` is the QTI 3.0 counterpart of `responseCondition` and the element the spec's
  own feedback examples branch on. Without it, an `outcomeProcessing` block that uses one had no
  element to match and its rules never ran.

  The two conditions are structurally identical — a container that walks its branches in order and
  processes the sub-rules of the first one that applies — so that behaviour now lives in a shared
  `QtiConditionBase` / `QtiConditionIfBase` / `QtiConditionElseBase` family that both the response-
  and outcome- elements extend. `qti-response-condition` and its branches keep their existing
  behaviour.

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

- [#190](https://github.com/Citolab/qti-components/pull/190) [`d14ea7d`](https://github.com/Citolab/qti-components/commit/d14ea7d5bfac76a138c9c870e11491c9c63469f9) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Flatten native CSS nesting in the published stylesheet, and state the browser support floor.

  The theme sources use `&`-nested rules throughout and the postcss pipeline passed them through, so
  `dist/item.css` shipped 283 nested selectors. Safari below 16.5 cannot parse native nesting and
  dropped those rules. `postcss-nesting` now runs after `postcss-mixins` — the mixins can themselves
  emit nesting — leaving none in the built stylesheet.

  `.browserslistrc` gives autoprefixer an explicit floor in place of the implicit `defaults`.
  Safari/iOS 16.4 is the hard minimum, imposed by the unguarded `ElementInternals.attachInternals`
  calls in the interaction base classes.

  The same postcss config feeds the inline-css esbuild plugin, so shadow-DOM component styles get
  both behaviours too.

- [#191](https://github.com/Citolab/qti-components/pull/191) [`3fab714`](https://github.com/Citolab/qti-components/commit/3fab714904293e58e53c0661792f564d84f76bed) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Reject `load()` when the XML fetch fails.

  `qtiTransformTest().load()` and `qtiTransformManifest().load()` wrapped `loadXML` in a `new
Promise` that only ever called `resolve`. When the fetch failed — offline, CORS, a 404 — the
  rejection had no handler, so it escaped as an unhandled rejection and the promise the caller was
  awaiting never settled. A player awaiting `load()` hung there with no error to render and no way
  to retry.

  Both now `await loadXML` directly, so the failure propagates to the caller and an abort still
  surfaces as `AbortError`. Successful loads resolve with the api as before.

## 8.0.2

### Patch Changes

- [`46665d7`](https://github.com/Citolab/qti-components/commit/46665d7b8fca9a285089db230f1da8f65e1eed5d) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Make the published types usable from outside the workspace, and stop shipping a second copy of Lit.

  - **qti-components**: stop bundling Lit into the npm build. `noExternal` included `lit`, while `package.json` also declared it a dependency, so a consumer received the bundled copy _and_ installed one — and anything with its own Lit components ran two. Two copies mean two `ReactiveElement` base classes (`instanceof` fails across them), two `@lit/context` registries, and lit's "Multiple versions of Lit loaded" warning, which counts registered instances rather than comparing versions. `lit`, `lit-html`, `lit-element` and `@lit/*` are now external for the npm build; the CDN builds still bundle everything, as they must.
  - **qti-components**: emit self-contained declarations. `dts: { resolve: true }` only inlines types behind bare specifiers, so the ~20 deep subpath imports of `@qti-components/*` — devDependencies, deliberately not published — stayed in the output. The runtime worked while the types were unresolvable, and consumers had to install those devDependencies by hand to type-check at all. The declaration build now resolves each specifier to the sibling package's built `.d.ts`; nothing but real runtime dependencies (`lit`, `@heximal/templates`) is left external.
  - **qti-components**: accept a React ref. The generated JSX types declared `ref` as the element or a callback taking it, which is right for a Lit template and wrong for React — and unfixable downstream, since the generator emits both `declare module "react"` and `declare global`, so a consumer's augmentation merges rather than replaces. `ref` now also accepts a `RefObject`.
  - **qti-item**, **qti-test**: type `itemURL` / `itemDoc` / `itemXML` and `testURL` / `testDoc` / `testXML` as `| null`. All six initialise to `null` while declaring a non-null type, which compiled only because the workspace builds without `strictNullChecks`. Consumers on `strict` were unable to pass the `null` these properties already hold — note that they now have to handle it.
  - **base**, **interactions-core**, **inline-choice-interaction**: take `PropertyValues` rather than `PropertyValues<this>` in `firstUpdated`, `willUpdate` and `updated`. The polymorphic `this` narrowed the parameter per subclass, which made every interaction structurally incompatible with `LitElement` — so `Constructor<LitElement>`, the standard constraint for a Lit mixin, rejected all of them and a consumer could not wrap an interaction in a mixin without casting.
  - **qti-test**: describe what `TestNavigationMixin` actually adds. Its interface placeholder was an empty `declare class`, so the returned `Constructor<…> & T` contributed nothing and `navigate`, `requestTimeout`, `postLoadTransformCallback`, `postLoadTestTransformCallback` and `navigateTo` were all erased from `QtiTest`'s public type — consumers had to intersect the class with `IQtiTest` by hand to describe one element. `ITestNavigationMixin` now carries them, plus the previously undeclared `getLoadingProgress`, and the mixin class `implements` it so the two cannot drift apart.
  - **qti-test**: drop `showLoadingIndicators` and `retryNavigation` from `ITestNavigationMixin`, and so from `IQtiTest`. Nothing implemented either — they existed only in the interface, and `retryNavigation()` would have thrown. No runtime behaviour changes, but code that referenced them in a type position will no longer compile.

## 8.0.1

### Patch Changes

- [`a861f1f`](https://github.com/Citolab/qti-components/commit/a861f1fc72b7185955cfbbaa8544b52e375453c4) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - - **qti-components**: give `./react` a real `default` condition next to its `types`, and emit the matching `dist/qti-components-jsx.js` stub during `cem:react-types`, so bundlers and `attw` can resolve the subpath instead of only type-resolving it.
  - **qti-components**: build `.d.ts` with `dts: { resolve: true }` and raise the tsup heap to 8 GB, so declarations that reference workspace types resolve instead of failing the build.
  - **qti-theme**: reorganize the CSS layers — move item structure into `styles/item-structure.css`, and restructure the native, prose, states and interaction (corrections, prompt, slider, position-object) stylesheets around it.
  - **qti-test**: export `qti-outcome-processing` and `qti-test-variables` from the components barrel; they were shipped but not reachable from the package entry.
  - **text-entry-interaction**: correct the `@csspart` documentation — document `answer` and `message`, and drop the `correct` part that no longer exists.

## 8.0.0

### Major Changes

BREAKING: the umbrella republished on top of the workspace's breaking batch. The umbrella bundles every `@qti-components/*` package into its own `dist`, so their breaking changes are breaking here.

#### Drop sizing and drag-and-drop internals

`interactions-core`, `theme`, `base`, `order-interaction`, `match-interaction`

- A drop is now either a **measured slot** or a **flat-floor card**, decided per interaction rather than per drop. Order's drops size from their chips instead of stretching to a grid track.
- **Six CSS custom properties removed:**

  | removed                        | use instead                                       |
  | ------------------------------ | ------------------------------------------------- |
  | `--qti-drop-min-height`        | `--qti-dropzone-min-height`                       |
  | `--qti-drop-min-width`         | `--qti-dropzone-min-width`                        |
  | `--qti-match-target-min-width` | `--qti-dropzone-min-width` (fallback `150px`)     |
  | `--qti-drop-gap`               | declare `gap` on your own `::part(drop)` rule     |
  | `--qti-dropzone-padding`       | declare `padding` on your own `::part(drop)` rule |
  | `--qti-form-size`              | `--qti-control-size`                              |

- The `qti-droppable` **attribute is gone**; drop targets carry the custom state `:state(droppable)` only. Migrate `[qti-droppable]` and `:state(drop)` → `:state(droppable)`.
- New exports from `interactions-core`: `DropzoneAutoSizeMixin`, `MenuAutoSizeMixin`. Both re-measure on resize and mutation, so a late-loading image no longer leaves a drop the wrong size.
- `DragDropSlottedMixin`'s unreachable `configuration` object is removed, and `applyDropzoneAutoSizing`'s trailing `hostWindow` parameter moved into `options`.

See `packages/qti-theme/DROP-SIZING.md` for the full model.

#### `qti-match-interaction` tabular mode

The `<table>` / `<tr>` / `<td>` scaffolding is replaced by a CSS grid with subgrid wrappers, sharing its shadow structure with the editor's tabular implementation. Input cells are now `<label>`-wrapped, so clicking anywhere on a cell toggles it.

- `::part(table)` → `::part(grid)`
- `::part(row)` → `::part(input-cell)` (or drop it; rows are no longer a styled boundary)
- `::part(checkmark)` is gone — the checkmark is drawn by the `check-checkbox-checked` mask
- `--qti-match-rows` / `--qti-match-cols` are now written on the inner `[part='grid']`, not on the host

#### `qti-inline-choice-interaction`

The open control renders as one shape, and autosizing measures option rows rather than the menu — fixing a control that grew by one chevron on every open, and one that came out ~60px too wide. The measured width is written on `::part(trigger)`, not the host. The anchor is renamed `--qti-inline-choice-trigger` → `--qti-inline-choice-anchor`. Consumer CSS reaching into the old trigger/menu structure needs revisiting.

Four component-local custom properties removed in favour of shared tokens: `--qti-inline-choice-overlay-z-index` → `--qti-overlay-z-index`, `--qti-inline-choice-popover-z-index` → `--qti-popover-z-index`, `--qti-inline-choice-motion-duration-fast` → `--qti-motion-duration-fast`, `--qti-inline-choice-trigger-gap` → `--qti-glyph-gap`.

#### `item.css`

Ships from `@qti-components/theme` 2.0.0, which carries the removed custom properties and the retargeted parts above.

### Minor Changes

- **Portable custom interactions** now receive `responseDeclaration` and `status` in their `getInstance` configuration, so a PCI can render the correct response itself instead of having it pushed in as a candidate response. `correctResponse` is only sent when `status` is `solution` or `review`. Implements the design agreed in [1EdTech/qti-project-management#210](https://github.com/1EdTech/qti-project-management/issues/210).
- **The theme covers editor documents.** `reset.css` is scoped to `.ProseMirror` as well as `qti-item-body`, and a new `prose.css` gives plain author markup (tables, lists, headings, rules) a look.
- **Shared `correct-response` codec** extracted into `@qti-components/base` (`parseCorrectResponseAttribute` / `serializeCorrectResponseAttribute` and value-shape helpers), so the runtime and downstream editors cannot drift.
- `::part(drag)` selectors added for associate, match, order, gap-match and graphic-gap-match, letting host applications style a placed fake-drag element with the same declarations as runtime drags.

### Patch Changes

- **The drag clone stays visible in fullscreen.** `createDragClone` now resolves its host instead of assuming the interaction's root, and corrects for a containing block that establishes a new coordinate space for `position: fixed` children.
- **A placed chip can shrink to its drop**, so it is the same box in the bank and in the drop when the bank is narrower than the chip's label (`flex: 0 0 auto` → `0 1 auto`).
- **PCI show-correct-response repaired** — the correction viewer no longer clones the live iframe or relies on an instance-level `connectedCallback`, and no longer duplicates the original's `id`.
- **Inline-choice answers the internal correct-response mode with the full variant**, matching text-entry, instead of painting a competing `part="correct-option"` marker that blanked the candidate's answer. The withholding rule is now an overridable `withholdsFullCorrectResponseWhenCorrect` hook.
- **The PCI iframe is built with `srcdoc`** instead of a `blob:` object URL, so a player serving package resources through a Service Worker sees the interaction's requests. `<base href>` now points at `data-base-url` rather than the site origin.
- `::part(drag)` selectors no longer silently drop in Chrome — an in-list CSS comment made Chrome's nesting parser discard the selector that followed it.

### Vocabulary

Three non-spec `qti-`-prefixed presentation classes removed — `qti-layout-offset12`, `qti-choices-stacking-6`, `qti-input-width-5` — and two internally-minted ones moved to the `cito-` prefix: `qti-dialog` → `cito-dialog`, and `qti-graphic-order-marker` → `cito-graphic-order-marker`. The last is applied to light-DOM children, so **any downstream stylesheet targeting `.qti-graphic-order-marker` must be updated**. The `qti-` prefix is reserved by 1EdTech for standardized vocabulary maintained outside the schema, so minting names inside it risks a silent collision.
