# Kennisnet migration

Baseline: `@kennisnet/qti-components` 7.28.1, most likely a republish of ours. Survey is read-only
(2026-10-05): `projects/shared/src/lib/{qti,player}`, `projects/player`. Nothing here was run.

Build and test check of 2026-10-09 (typecheck of the QTI layer, nothing run in a browser):
`kennisnet-rapport-bouwen-en-testen.md` (report for Kennisnet, Dutch),
`kennisnet-migration-guide-9x.md` (step-by-step guide for a developer or coding agent).

## Can Kennisnet upgrade to 10.0?

Judged 2026-12-12, read from the player's source (`PrototypesQTI/Kennisnet/projects/shared/src/lib/player`,
`model/play-mode.ts`: `preview`, `formative`, `summative`) against the entries below. Only the
formative flow was run, in qti-player's wikiwijs example; the host itself was not run.

- **Formative (oefentoets): yes.** The flow runs on QTI in qti-player's `examples/wikiwijs` and
  its `tests/Wikiwijs.test.ts` (wrong, wrong again, right; Volgende held until checked; the candidate
  grades the open question; Resultaat, then the review with the answer key): "The formative flow on
  10.0" below is the recipe. The player still keeps three things itself: the questions changed since
  their last check (`itemData`), whether an open question was graded, and the lock of each item in
  review (`disabled`; `submit()` at Resultaat closes an individual part's items instead, see the 2026-12-22 entry at the end). Use the
  release after PR #562: on `10.0.0-next.79` an item shown again in review lost its marks.
- **Summative (toets): yes, on QTI in qti-player (2026-12-14).** `examples/wikiwijs-summative` and its
  `tests/WikiwijsSummative.test.ts` run hand-in, grading the open question with `setOutcomes`, the
  result, the review with the answer key and a reload after hand-in; the host itself was not run.
  What the player does and where it lands on 10.0:
  - free Vorige/Volgende up to the furthest item reached (`maxIndex`), no Nakijken: the player's
    own navigation over `navigateTo`, as today;
  - "Toets inleveren" on the last item runs the item's response processing without counting
    (`processResponse(false)`, `actions/submit.ts:102-110`) and posts every response to the backend
    (`postAllSummativeResponses`, `ExternalResponseProcessService`); the backend's scores go back in
    with `setOutcomes` ("`setOutcomes` replaces …" below). Backend scoring through a hook (roadmap 5
    phase 21) would replace the post; it is not needed to upgrade;
  - the backend strips `qti-correct-response` and the scorer rubric until the session is
    submitted, so the player fetches each item again after hand-in: `navigateTo` to the item on
    screen fetches it again (run in `delivery.spec.ts`);
  - grading the open questions after hand-in, then the result: `external-scored="human"` and
    `setOutcomes`, with the verdict from the score (Q-54; "A hand-scored open question …" below).
- **Fixed for both (2026-12-13):** a resumed item whose attempts are used took a click on its
  choices (roadmap 5 phase 10 → Found); it no longer does, run in `delivery.spec.ts`. Use the
  release that carries the fix.
- **Not in 10.0, the player keeps patching:** the "Juiste antwoord" heading and the verdict icons
  wait for `qc-item-answer-key-shown` and `qc-item-correction-shown` (roadmap 5 phase 9, 10.x);
  until then the shadow DOM patches stay, and they may break in a minor ("Not in the library, still
  in the host" below). The looks the player sets with `::part()` need a token or are lost: decided
  2026-12-14 (roadmap 5 phase 23), box slots and feedback inputs in 10.0, the rest in 10.x.

## Unreleased after 9.3.0

### Inline choices are as wide as their widest option (inline-choice autosize)

Status: behaviour change
Members: `configContext` (`inlineChoiceAutosize`)
Do: nothing to keep working. An inline choice now measures its options and is as wide as the
widest from the start, so choosing no longer widens the field and reflows the sentence. Items with
a `qti-input-width-*` class are unchanged. To keep the old look (the field sized to the option shown),
set `inlineChoiceAutosize: false` in `configContext`. The host does not set this option today.
Evidence: read, not run

### Tier-1 theme tokens (feat/theme-tokens)

Status: recommended; nothing breaks on upgrade
Members: `--qti-primary`, `--qti-fg`, `--qti-border-radius`, `--qti-border-thickness` and the other
tokens the brand sheet sets
Do: nothing is required, the old names are aliases and still win. To move, set the tier-1 names
instead (`--cito-color-primary`, `--cito-color-success`, …, `--cito-radius-field`,
`--cito-border-width`); see `packages/qti-theme/CONTRACT.md` §8. A part of a page can carry its own
theme on an element with `data-qti-theme`.
Evidence: from our model brand sheet `apps/e2e/src/stories/kennisnet/kennisnet.css`; the host's own
CSS not surveyed

### `state` replaces the `testContext` round trip (PR #225)

Status: recommended; nothing breaks on upgrade
Members: `qti-test-context-updated`, `qtiTest.testContext`, `navigateTo`
Do:

- Save from `qc-test-state-changed` (or read `qtiTest.state`) instead of `qti-test-context-updated`
  (`store/events.ts:85-99`, `actions/persist.ts`). Keep `currentItemId`, `maxIndex`, `submitted`
  and `manualScores` next to the stored state. On 9.x the event was `qti-state-changed`; 10.0 no
  longer sends that name.
- Restore with `qtiTest.state = saved`, before or after load, instead of the `testContext` cast on
  `qti-assessment-test-connected` plus `navigateTo` (`store/events.ts:117-148`).
- Delete the by-hand store rebuild (`mutators.ts:128-161`); it existed because assigning
  `testContext` emitted nothing.
- From 10.0 assigning `testContext` restores nothing: see "`testContext` is read only" below.
  Evidence: read, not run

### `updateItemVariables` fires and updates immutably (PR #225)

Status: behaviour change (fix)
Members: `updateItemVariables`
Do: remove the "doesn't fire reliably" workaround (`check-item.ts:34-38`). Values no longer need a
`type` unless the item doesn't declare the variable. Values for items not yet loaded are kept.
Evidence: read, not run

### `href` is not in `state` (PR #225)

Status: recommended
Members: `testContext.items[].href`
Do: read `href` from the `qti-assessment-item-ref` where `check-item.ts:48` calls the scoring
backend. The test element `qc-test-loaded` gives holds the item-refs:
`event.detail.querySelector('qti-assessment-item-ref[identifier="…"]').getAttribute('href')`. The
value is the URL the item loads from (`/assets/…/ITEM001.xml`), not the `href` as authored.
Evidence: read; the route through `qc-test-loaded` run in `apps/e2e/src/tests/delivery/delivery.spec.ts`
(2026-12-08)

### Restored template values are kept (PR #226)

Status: behaviour change
Do: nothing if you restore through `state` or `testContext`. A resumed or revisited item now shows
the stored template values instead of drawing new ones.

### Interactions, feedback and `readonly` follow the item context (PR #228)

Status: behaviour change; no API removed, timing kept
Members: `item.setOutcomeVariable`, `item.processResponse`, `item.disabled`, subclass `QtiFeedback`,
`qti-register-feedback`
Do: check these flows before upgrading.

- Modal feedback: restoring variables equal to the declared defaults, with no attempt yet, no longer
  opens a `show-hide="hide"` modal. If the player relied on that, re-apply stored outcomes with
  `setOutcomeVariable` as before (it still shows once the outcome changed; without an attempt on screen
  inline, see "Modal feedback shows inline when the candidate comes back").
- The `qti-register-feedback` event is no longer sent. Nothing in the surveyed code listens to it;
  grep for it in `qti/` to be sure.
- Subclasses of `QtiFeedback`: `_context` is now a read-only getter, and `checkShowFeedback()` stays
  public. Remove any write to `_context`.
- Observers on feedback DOM that run right after `setOutcomeVariable`: `showStatus` is still correct
  on return, but the element now decides it itself.
- A `readonly` attribute set from the start now applies.
  Evidence: read, not run

### `disabled` follows the item context (PR #229)

Status: behaviour change; no API removed
Members: `item.disabled`
Do: check the lock on a submitted item. Setting `item.disabled = true` still locks the interactions
and `false` unlocks them.

- A `disabled` attribute present on the item from the start now applies. Before, only a change after
  the first render did.
- An interaction authored `disabled` stays so inside an item that does not mention `disabled`.
- An interaction that registers after the item was disabled comes up disabled.
  Evidence: read from `store/actions/submit.ts:147` and `store/events.ts:44`, not run. Entry added
  after the PR merged; it should have gone in with it.

### Deprecated members (PR #225)

Status: deprecated, removed in next major — removed in 10.0, see “10.0 without the 9.x names” below
Do: stop depending on `qti-test-context-updated`; `navItemLoading` / `navTestLoading` were never
set.

### Public test events get the `cito-` prefix (public events)

Status: recommended; nothing breaks on upgrade (old names are sent and handled until the next major)
Members: `qti-request-navigation`, `on-test-switch-view`, `qti-test-loaded`, `qti-assessment-test-connected`,
`qti-assessment-item-ref-connected`, `qti-state-changed`, `qti-navigation-loading-started`, `qti-navigation-error`
Do:

- Listen for `cito-test-navigated` where you used `qti-request-navigation` as "the item changed":
  it is sent only after the navigation succeeded and rendered. In linear mode a refused navigation
  still fires `qti-request-navigation` but never `cito-test-navigated`.
- Rename the rest as you touch them: `cito-test-navigate`, `cito-test-switch-view`,
  `cito-test-rendered`, `cito-test-loaded`, `cito-item-ref-connected`, `cito-test-state-changed`,
  `cito-test-navigation-started`, `cito-test-navigation-failed`. Table: `docs/public-api.mdx`, "Public events".
- `qti-navigation-loading-ended` stays for now but also fires on failure and cancellation; use
  navigated / failed instead.
  Evidence: read, not run

### Public item events get the `cito-` prefix (public events)

Status: recommended; nothing breaks on upgrade (old names are sent and handled until the next major)
Members: `qti-interaction-changed`, `qti-outcome-changed`, `qti-assessment-item-connected`, `qti-rubric:discretionary-placement`
Do: rename as you touch them: `cito-item-response-changed`, `cito-item-outcome-changed`,
`cito-item-rendered`, `cito-item-rubric-placement` (cancelable, like the old one; on 10.0
`qc-item-rubric-place`, #603). `detail` is
unchanged. Listening for both names runs your handler twice; pick one.
Evidence: read, not run

### Section link in item mode has an active item (#332)

Status: behaviour change (fix); nothing to do
Members: `navigate="item"`, `navigateTo`
Do: nothing, unless the host sends a `section` request (`navigateTo('section', id)` or a
`test-section-link`) while `navigate="item"`. Then the section's first item is now the current
item: `test-next`/`test-prev` work from it, and `test-check-item`, `test-end-attempt` and the
scoring buttons act on it. The whole section still renders.
Evidence: read, not run

## Next major

### A test with a forbidden branch target does not load; test-part rules always count (roadmap 1, T8b)

Status: breaking for invalid tests only
Members: `qti-test` loading (`test-container`, `qtiTransformTest`), `qc-test-items-skipped`, `qc-test-end-reached`
Do: check your tests' `qti-branch-rule` targets. One that points back, into another test part, from a
test part to anything but a later test part, or inside a `qti-assessment-section-ref`'s section from
outside it (info model §2.8.3.2, §7.5; impl. guide §4.5.3 for "later") now stops the test loading, with the rule in the console
error; before, it was ignored with a warning. Fix the target. Also new: a test part's own
`qti-pre-condition` and `qti-branch-rule` count when the candidate moves on to the next part, also
after a nonlinear part, and on a fresh start; before, only in a linear part.
Evidence: not surveyed; whether this host's tests have branch rules is unknown

### Drag-and-drop interactions don't disable their targets at `max-associations` by default

Status: behaviour change; none for this host
Members: `configContext` (`disableAfterMaxReached`, `disableAfterIfMaxChoicesReached`)
Do: nothing. Without the option, match, gap match, associate and order now let the candidate go over
`max-associations` and show the max-selections message, as choice interactions already did. This host
sets `disableAfterIfMaxChoicesReached: true` (`projects/shared/src/lib/qti/qti-test.ts:74`), which keeps targets disabled at the maximum.
Drop the option to get QTI's behaviour (go over, see the message).
Evidence: read from `projects/shared/src/lib/qti/qti-test.ts:74`, not run

### A match interaction without `max-associations` allows one association (Q13-L2-D110)

Status: breaking
Members: `qti-match-interaction` `max-associations` / `min-associations`
Do: items that leave `max-associations` out now take QTI's default of 1, so the candidate can make
one pair without a message; a second is reported with the max-selections message. Our copies of Kennisnet items
`ITEM007`–`ITEM010` and `ITEM017` have no `max-associations` and 5–7 correct pairs. To keep them
working, add `max-associations="0"` (unlimited) or the real limit to those items. `min-associations` now defaults to 0, so an untouched match is no longer
reported as "Please select at least 1 association."
Evidence: from our fixtures `public/assets/api/kennisnet/ITEM0{07,08,09,10,17}.xml`; the host's item
bank not surveyed, nothing run

### Response processing publishes once; outcome events carry only the final values (feat/processing-as-backend)

Status: behaviour change; no API removed
Members: `qti-outcome-changed`, `cito-item-outcome-changed`
Do: nothing required. `qti-outcome-changed` and `cito-item-outcome-changed` stay, with the same `detail`
(`{ item, outcomeIdentifier, value }`). What changes is when they come: once per outcome after each
update, with the final value, after the item context is published. An end of attempt no longer sends
the reset to the defaults (SCORE 0, empty FEEDBACK) or a rule's in-between value first, so a handler
sees fewer events. `cito-item-outcomes-changed` is new: the same outcomes in one event
(`{ item, outcomes: [{ identifier, value }] }`).

- `projects/shared/src/lib/qti/events.ts:10`, `:21` and `:43` declare and list `qti-outcome-changed`
  with this `detail`; they keep working. Optionally move to `cito-item-outcomes-changed` (recommended)
  to handle an update at once.
  Evidence: read from `projects/shared/src/lib/qti/events.ts`, not run

### `cito-item-set-outcomes` applies a backend's outcomes at once (feat/processing-as-backend)

Status: recommended
Members: `updateItemVariables`, `setOutcomeVariable`
Do: when outcomes come from a backend, send them on the item in one event,
`item.dispatchEvent(new CustomEvent('cito-item-set-outcomes', { detail: { outcomes: [{ identifier, value }, …], responseProcessed: true } }))`,
instead of one `setOutcomeVariable` per outcome: the item publishes once and feedback is not shown and
hidden again in between. Leave `responseProcessed` out when replaying stored outcomes that end no attempt.
The item has applied everything when `dispatchEvent` returns.
Evidence: read, not run

### completionStatus follows QTI: no longer "answered" (feat/completion-status-qti)

Status: breaking
Members: `completionStatus` (item variables, test context, computed context)
Do: stop reading `completionStatus === 'completed'` as "the candidate answered". It is now `not_attempted`
until the item is shown, `unknown` while it is shown, and `completed` only after an attempt ended
(`processResponse()` or end attempt). For "answered", read `valid && !isDefaultResponse` of each item
in a `<test-stamp>` template inside `<test-navigation>` (decided 2026-12-09, host-api-decisions.md → Decided):
the template gets `computedContext`, with every item, not only the one on screen. `<test-stamp>`
comes from `@qti-components/extended` (see "The test plugins moved"), for example:

```html
<test-stamp>
  <template>
    <template type="repeat" repeat="{{ activeTestpart.items }}">
      <span
        data-item="{{ item.identifier }}"
        data-valid="{{ item.valid }}"
        data-default="{{ item.isDefaultResponse }}"
      ></span>
    </template>
  </template>
</test-stamp>
```

An item is answered when `data-valid` is `true` and `data-default` is `false`, so an item not
yet opened is not answered. Run in `apps/e2e/src/tests/delivery/delivery.spec.ts` (roadmap 5 phase 10).

- `projects/shared/src/lib/player/store/items.ts:74`: the Nakijken button is enabled on `completed`;
  use `valid && !isDefaultResponse`, else it stays disabled until after checking.
- `selectors.ts:177-200` (`answeredItemIds`) and `items.ts:58,65`: unlocking the next question and the
  nav markers read `completed`; same replacement.
- The host's own writes of `completed` after backend scoring (`check-item.ts:59`, `submit.ts:49`) keep working.
- Found 2026-12-08 (host-shaped tests): the player read `computedContext`, which is for plugins, and
  `itemContext`, which is not on host-api.md. Decided 2026-12-09: the player's existing
  `<test-stamp>` templates read it, so no plugin of its own and no new member.
  Evidence: read from `projects/shared/src/lib/player/store/`, not run

### An item is locked once its attempts are used (test-navigation attempts lock)

Status: breaking for practice tests
Members: `test-navigation`, `qti-item-session-control` `max-attempts`
Do: give a practice test unlimited attempts in its package: `<qti-item-session-control max-attempts="0" />`
on the test part (or section, or item-ref). `test-navigation` now disables an item once a non-adaptive item
has used its `max-attempts`, and QTI's default is 1, also for a package without `qti-item-session-control`.
A plain practice package therefore locks each question after its first Nakijken, and the candidate can no
longer change the answer and check again. TAO and QTI.JS read the default the same way. Tests that should
allow one attempt need nothing.

- The Formative test docs page (which follows Kennisnet's practice player) needed exactly this change in
  its package (`public/assets/docs/getting-started/assessment.xml`).
- Check whether Nakijken counts an attempt in Kennisnet's player (`cito-test-end-attempt` or
  `processResponse()` do; a backend's `cito-item-set-outcomes` does not count by itself). If it does not, the
  lock never fires there.
- Checked 2026-12-08 (host-shaped tests): Nakijken counts. Its `numAttempts` write through
  `updateItemVariables` closes the item in a package without `qti-item-session-control`: after the
  first Nakijken the candidate cannot change the answer. With `max-attempts="0"` on the test part the
  candidate changes the answer and checks again, as the player needs. So the package change above is
  required for every practice test.
  Evidence: from the Formative test docs page; both cases run in
  `apps/e2e/src/tests/delivery/delivery.spec.ts` (with `<test-navigation>`, as the player places it)

### One vocabulary for parts and states (feat/parts-states-vocabulary)

Status: superseded for 10.0 by "Hosts style with tokens only" below: do not move to the new part and
state names, move to tokens. (Was: breaking in the next major; old names still set in this one.)
Members: `:state(drag)`, `::part(drag)`, `:state(dragging)`, `:state(candidate-partially-correct)`,
`::part(correction-correct|-incorrect|-partially-correct)`, `[data-drag-clone]`
Do: read the new names from qti-theme `CONTRACT.md` §3 and move the selectors in `draggables.ts`,
`match-interaction.scss`, `gap-match-interaction.scss` and `buttons.scss` (entries 2.2 and 2.3 of the
9.x guide): chips `:state(chip)`, dropped chips `::part(chip)`, while dragging `:state(lifted)`, a
used-up bank chip `:state(used)`, a target under the chip `:state(drag-over)` or `::part(drop drag-over)`,
a full target `:state(full)` / `::part(drop full)`; verdicts `:state(candidate-correct)`,
`:state(candidate-incorrect)`, `:state(candidate-partial)` and the badge
`::part(correction candidate-correct)` etc.; the answer key `:state(answer-key)` on a choice in the key and on the
full-mode clone (was `correct-response` and the `.full-correct-response` class), `:state(answer-key-shown)` on an
interaction showing its key inline (was `show-correct-response`). `[data-drag-clone]`
is unchanged. The old names keep working until the next major.
Evidence: read from `draggables.ts:17-78`, `buttons.scss:183-228`, not run

### Theme inputs renamed `--qc-*`; buttons read `--button-*` (feat/parts-states-vocabulary)

Status: recommended; old names read as fallbacks for one major
Members: `--cito-*` (the 9.x guide's token list), `--test-button-*`, `--qti-spacing`, `--qti-motion`
Do: rename `--cito-x` to `--qc-x` in the brand block (same names after the prefix); `--qti-spacing` and
`--qti-motion` become `--qc-spacing` and `--qc-motion`; `--test-button-*` on the test controls becomes
`--button-*` (the end-attempt and upload buttons read the same slots). Nothing breaks until the next
major: the theme reads `--qc-x` first and `--cito-x` second. The `--qti-*` tokens listed as "still the
same" in the 9.x guide are internal from now on (CONTRACT §11): set `--qc-*` and `--button-*` on `qti-test`
instead of injecting a sheet into the shadow root (`player.ts:189-226`); `test-container`'s
`<template><style>` is for the corrections sheet only ("Hosts style with tokens only" below).
Gone, not aliased: `--cito-color-well` (a well is the surface colour; paint `.qti-well` for another),
`--cito-shadow-drag`, `--cito-color-marker`.
Evidence: read from `qti-vars.scss`, `icon-mask-css-vars.ts`, `player.ts`, not run

### The theme contract: a tier-1 block (docs/theme-contract)

Status: recommended. The brand sheet this entry first advised (parts and states in our brand layer) is
not host API since 2026-12-10: see "Hosts style with tokens only" below
Members: `--qc-*`, QTI element names and vocabulary classes (`plans/host-api.md` →
Styling → What we promise)
Do: rebuild the player sheets (`scss/qti-styles.scss` and `scss/qti/*.scss`, 1,147 lines) on what is
promised, in this order:

- The brand values in `qti-vars.scss` (correct, incorrect, partial, background, border, radius,
  focus, selected) become one `--qc-*` block: `--qc-color-success|error|warning|primary|base-100|border`,
  `--qc-radius-*`, `--qc-color-focus`.
- Drop the copies of the QTI vocabulary classes in `qti-styles.scss:49-112` (`.qti-align-*`,
  `.qti-valign-*`, `.qti-underline`, `.qti-fullwidth`, `.qti-hidden`, `.qti-visually-hidden`,
  `.qti-bordered`, `.qti-well`): `item.css` ships them.
- Drop the verdict icons drawn with `::before` and mask icons (text entry, hottext, order chips) and
  the answer-key paint (`.full-correct-response`): the corrections sheet draws both, in the verdict
  tokens and `--qc-color-info`.
- What is left and is Kennisnet's own look (bold feedback, the rubric block as a bordered info box,
  chip shadows, the match-table edges) goes on tokens where there is one (`--qc-shadow-chip`,
  `--qc-color-border`, the `--qc-color-feedback*` inputs) and on the QTI element names
  (`qti-feedback-block`, `qti-rubric-block`). Where neither can do it, ask for a token; do not use
  `::part()`, `:state()` or `@layer qti-components.interactions.brand`.
- The Bootstrap `.btn` definitions for author HTML and the progress bar stay the host's own.

Workarounds this replaces: `[style*='opacity: 0']`, the `!important` against the bank's own
`display`, `::part(slot) { display: inline !important }`, and every old part name (`ch`, `cha`,
`slot`, `dropslot`, `qti-simple-choice`) and `:state(--checked)`, which 9.x no longer sets.
Evidence: read from the host's `scss/` folder, not run

### The test plugins moved to `@qti-components/extended` (feat/extended)

Status: none for this host
Members: the test plugins (`<test-item-link>`, `<test-stamp>`, scoring, print and view helpers, text-to-speech, bookmark)
Do: nothing. These plugins left `@citolab/qti-components` for `@qti-components/extended`, a package
installed and imported on its own; this host uses none of them.
Evidence: searched the host source for the tags, not run

### Validity messages show when an attempt ends (roadmap 5, phase 5)

Status: behaviour change in 10.0
Members: `configContext` (`reportValidityAfterScoring`, which this host does not set)
Do: nothing to change in code; check the check-item flow (`check-item.ts`) once on 10.0. Today
`qti-test` does not report validity when an attempt ends unless `reportValidityAfterScoring` is
`true`. From 10.0 it does unless the deprecated key is `false` (this host does not set it), as
QTI's `validate-responses` and `allow-skipping` act at that moment: an interaction with too few
answers shows its message (inline, under the interaction) when the candidate checks the item. The last attempt shows none: it closes the item, so nothing is
left to correct. For no messages at all, set `validation-display-mode="none"` on
`qti-test`. `reportValidityAfterScoring` is deprecated and removed in 11.
Evidence: read from qti-components source (`test-navigation.ts`, `qti-assessment-item.ts`
`#checkValidity`) and this file's survey of `projects/shared/src/lib/qti/qti-test.ts`, not run

### A simultaneous part is a paper exam (roadmap 1, T6)

Status: behaviour change
Members: `auto-score-items`, `submit()` / `qc-test-submit`, `<test-end-attempt>`,
`<test-scoring-feedback>`, `qc-test-part-submitted` (new), `numAttempts` and `completionStatus` in `state`
Do: only if a test has a simultaneous part: call `submit()` when the candidate hands it in. Then:

In a part with `submission-mode="simultaneous"` (QTI 3 info model §2.8.2, §5.159):

- Every answer change, and an item's first showing, is scored in the background, `auto-score-items`
  or not, but no attempt ends:
  `numAttempts` stays 0 and `completionStatus` stays `unknown` until the part is submitted. The
  saved `state` holds the scores at any moment.
- No feedback shows before the part is submitted, and `<test-scoring-feedback>` shows only
  `data-in-progress`; after it `show-feedback` decides, and its default (`false`) keeps both so.
  `<test-end-attempt>` is disabled, `qc-test-end-attempt` is ignored, and items are not locked.
- An item whose `SCORE` is `external-scored` is not scored in the background, as with
  `auto-score-items`.
- `submit()` (or `qc-test-submit`, `<test-submit>`) submits the part: each opened item gets
  `numAttempts` 1 and `completionStatus` `completed` and is locked, then `qc-test-part-submitted`
  `{ testPart, items }`, then the test's outcome processing and `qc-test-submitted`.
- Adaptive items are invalid there (§5.159); they run once, without their loop.

Evidence: from the library change; the Kennisnet packages in this repo have no simultaneous part

### Test outcome processing reads submitted responses only (roadmap 1, T8d3)

Status: behaviour change towards QTI (minor)
Members: the test's outcome processing (`submit()`, `outcomeProcessing()`, `getOutcome()`), branch
rules and pre-conditions; `testContext` and `state` are unchanged
Do: nothing, unless a test's outcome processing, branch rule or pre-condition reads an item's
response variable (`Q01.RESPONSE`, or `qti-test-variables` over one). That now reads the response
as the candidate last submitted it, NULL before the first submission (info model §7.47:
"unsubmitted responses are not available during expression evaluation"). An item's responses are
submitted when its attempt ends (end attempt, Next in a linear part, `auto-score-items` on every
change) or when its simultaneous part is submitted. A resumed `state` counts an item with
`numAttempts` above 0 as submitted. Outcomes such as `SCORE` read as before. A plain `Q01.RESPONSE`
on an item selected twice in a simultaneous part now reads the last instance, not NULL.
Evidence: read from qti-components source; the host's tests were not checked for response lookups, not run

### Public events renamed `qc-*` (feat/parts-states-vocabulary)

Status: breaking for the 7.x names; `cito-*` deprecated, still sent for one major — removed in 10.0, see “10.0 without the 9.x names” below
Members: `qti-request-navigation`, `on-test-switch-view`, `qti-test-loaded`, `qti-assessment-test-connected`, `qti-assessment-item-ref-connected`, `qti-interaction-changed`, `qti-outcome-changed`, `qti-rubric:discretionary-placement`, `qti-state-changed`
Do: listen to and dispatch the `qc-*` names (`cito-test-navigate` → `qc-test-navigate`, `cito-test-rendered` →
`qc-test-rendered`, `cito-item-response-changed` → `qc-item-response-changed`, …; same `detail`). The `cito-*`
names are still sent and handled for one major, so this can wait, but the 7.x names (`qti-request-navigation`, `on-test-switch-view`, `qti-test-loaded`, `qti-assessment-test-connected`, `qti-assessment-item-ref-connected`, `qti-interaction-changed`, `qti-outcome-changed`, `qti-rubric:discretionary-placement`, `qti-state-changed`) are no
longer sent or handled: every listener or dispatch on one of them (the 9.x guide, entries on events) moves to its `qc-*` name in the same upgrade.
Evidence: read from the event table of the public-API survey (K), not run

### Nested sections and session control follow QTI (roadmap 1, T1a)

Status: behaviour change; nothing required unless the package nests sections or declares part of a
`qti-item-session-control` below another one
Members: `computedContext` (`testParts[].sections`, `ComputedItem.maxAttempts`, `showFeedback`,
`showSolution`, `allowSkipping`)
Do: nothing for a package with one level of sections and at most one `qti-item-session-control` per
path. Otherwise:

- A nested section is listed once in `computedContext.testParts[].sections`, with only its own
  item-refs; its outer section no longer lists them too, so every item is in the context once (item
  numbers no longer skip). An outer section that only holds subsections has `items: []`.
- Session control inherits per attribute: an item-ref that declares only `show-feedback` keeps its
  section's `max-attempts`, where it used to fall back to the defaults (implementation guide §4.4.2);
  a nested section inherits from its parent section, not from the test part.

Evidence: read from source, not run against the host's packages

### Session control as `item.sessionControl` (roadmap 1, T1b)

Status: breaking
Members: `computedContext` (`ComputedItem.maxAttempts`, `showFeedback`, `showSolution`,
`allowSkipping`)
Do: read `item.sessionControl.maxAttempts` (and `.showFeedback`, `.showSolution`,
`.allowSkipping`) instead of the flat fields, which are gone. `sessionControl` also carries
`allowReview`, `allowComment` and `validateResponses`, all resolved; type `SessionControl` from
`@qti-components/base`. A context the host builds itself (in tests) needs `sessionControl` on
every item. Stamp templates that print one of the four fields read `item.sessionControl.<name>`.
Evidence: searched the host source for the four names: no reads of the computed item, not run

### Navigation and submission mode from the test part only (roadmap 1, T1d)

Status: breaking
Members: `computedContext` (`testParts[].sections[].navigationMode`, `submissionMode`),
`qti-assessment-section` (`navigationMode`, `submissionMode`)
Do: read `testParts[].navigationMode` and `submissionMode` instead of the section's, which are gone;
a context the host builds itself (in tests) drops them from its sections. The QTI 3 XSD defines both
attributes on `qti-test-part` only, so a `navigation-mode` or `submission-mode` on a
`qti-assessment-section` is now ignored: the part's mode decides Prev and Next, jumps between items
and the attempts lock. A package that relied on a linear section inside a nonlinear part moves
those items into a linear test part of their own.
Evidence: read from qti-components source; the host source was not searched, not run

### Next and Previous follow the test's order in nested sections (roadmap 1, T1)

Status: behaviour change (a fix); nothing required
Members: `<test-next>`, `<test-prev>`, `computedContext` (`testParts[].itemOrder`, new)
Do: nothing. Where a section's item-refs and subsections interleave, Next and Previous now go in
document order; before, they followed `computedContext.testParts[].sections` (depth first), and in a
linear part Next could get stuck. A host that walks the items itself reads them in order with
`itemsInOrder(testPart)` from `@qti-components/test` instead of flattening `sections`.
Evidence: read from qti-components source; the host source was not searched, not run

### A shuffled section keeps its subsections (roadmap 1, T4)

Status: behaviour change (a fix); nothing required
Members: `qti-ordering shuffle="true"` at load, `postLoadTestTransformCallback` (the test XML it gets)
Do: nothing. In a section with `<qti-ordering shuffle="true">`, a subsection now moves as one section
and stays in the test, with its rubric blocks and session control; before, its item-refs were
lifted into the parent and the subsection dropped. Only a subsection with `visible="false"` and
`keep-together="false"` still merges into the parent, and its items keep its session control. A
`visible="true"` subsection with `keep-together="false"` now stays together, as implementation
guide §4.5.2 says. A transform callback that expected only top-level sections after shuffling sees
the subsections.
Evidence: read from qti-components source; the host source was not searched, not run

### Tests with `qti-selection` present only the selected items (roadmap 1, T4)

Status: behaviour change (a fix); check stored sessions of tests that select
Members: `qtiContext` (`seed`), `state`, `postLoadTestTransformCallback` (the test XML it gets)
Do: a section with `<qti-selection select="n">` now presents `n` of its item-refs and subsections,
the required ones always, chosen by the seed in `qtiContext` (implementation guide §4.5.1); before,
every item was presented. Pass the same seed on resume, or other items are selected. A stored state
with answers for an item the selection leaves out (saved before this change) is restored without
them, with a console warning, and the next state leaves them out. `with-replacement="true"` can add
a clone of an item-ref with its own identifier (`item-3#2`). A selection QTI calls an error (fewer
than the required items, more than there are without replacement) stops the test loading. The
transform callback gets the test with the selection applied.
Evidence: read from qti-components source; the host source and content were not searched, not run

### `computedContext` is derived anew on every update (roadmap 1, T2c)

Status: behaviour change (a fix); nothing required
Members: `computedContext`, `initContext` (on `test-navigation`)
Do: nothing. `test-navigation` derives the whole context on every update from the test, the item
facts, the test and session contexts and `initContext`, instead of copying the previous context and
changing it. Two things can be seen: a field taken out of `initContext` is gone at the next update
(before, it stayed), and an item's `maxScore` follows its current `MAXSCORE` (before, it lagged one
update behind). `updateItems.ts:58-67` assigns the whole `initContext` from `player.itemsInfo` and the
test info on every update, so a field is gone only when `itemsInfo` drops it; the stamp templates in
`player.html` that read `activeItem.test.*` keep working. Roadmap 1 T2b moves `initContext` under
`item.data`.
Evidence: read from qti-components source and `frontend/scripts/player/updateItems.ts`, `player.html`, not run

### Each item's `lifecycle` and `rules` in `computedContext` (roadmap 1, T3b2a)

Status: recommended
Members: `computedContext` (`ComputedItem.lifecycle`, `ComputedItem.rules`)
Do: nothing is required; the fields are new and nothing changes behaviour yet. A control or stamp
that works out from `numAttempts`, `sessionControl` or `done` whether the candidate may end an
attempt, skip, see feedback, review or see the solution can read `item.rules` instead
(`mayEndAttempt`, `maySkip`, `mayShowFeedback`, `mayBeginReview`, `mayBeginSolution`,
`attemptsLeft`), and `item.lifecycle` for the session's QTI state. T3b2b moves the built-in
controls to them and changes `done` to mean closed, with its own entry.
Evidence: added from the library change; the host's reads were not searched for this entry

### Item session control follows QTI: no "optimal" stop, linear Next ends the attempt (roadmap 1, T3b2b)

Status: behaviour change (a fix)
Members: `computedContext` (`ComputedItem.done`, `rules`), `<test-end-attempt>`, `<test-next>`,
`navigateTo`, `qc-test-navigation-failed`, `qti-feedback-*`, the attempts lock, the corrections
overlay (`show-solution`)
Do: check the flows below against the tests this host delivers; nothing in the API is removed.

- `done` means the item session is over: its attempts used (`max-attempts`, 0 unlimited) or a
  completed adaptive item. A right answer with attempts left is no longer `done`.
- `<test-end-attempt>` stays enabled after a right answer while attempts are left.
- In a linear part with individual submission, Next no longer waits for a right answer or a used
  attempt: it ends the attempt the candidate did not end and leaves the item. It waits only while
  `allow-skipping="false"` has no answer or `validate-responses` an invalid one; `navigateTo` is
  refused the same way, with `qc-test-navigation-failed` and `details: { reason, itemId }`.
- `allow-skipping="false"` no longer refuses an invalid answer, only a skipped one; use
  `validate-responses="true"` for that.
- A completed adaptive item is locked like any other closed item.
- With `show-solution`, the correct response shows once the attempts are used, not after a right
  answer with attempts left.
- In a simultaneous part `<test-end-attempt>` is disabled from roadmap 1, T6: see "A simultaneous part
  is a paper exam" below.

Evidence: from the library change; the host's tests and code were not searched for these flows

### The candidate's comment under `allow-comment` (roadmap 1, T3c)

Status: recommended; nothing breaks on upgrade
Members: `qc-test-update-comment`, `QtiTestStateItem.comment`, `computedContext` (`ComputedItem.comment`,
`rules.mayComment`)
Do: nothing is required. A host that lets candidates comment on an item (QTI `allow-comment`) sends
`qc-test-update-comment` `{ itemId, comment }` from inside `<test-navigation>` instead of keeping the
comment beside the state; it is then stored in `QtiTestState` and restored with it.
Evidence: added from the library change; the host's code was not searched for comments

### Host fields arrive under `item.data` (roadmap 1, T2b)

Status: breaking (10.0); required
Members: `initContext` (on `test-navigation`), `computedContext` items, `<test-stamp>` templates
Do: every field `updateItems.ts:58-67` passes through `initContext` (the `ItemInfo` fields and
`test`) now arrives under `data` on the item, no longer at its top level. In `player.html`, prefix
each host field with `data.`:

- `activeItem.test.*` (50 reads) and `item.test.*` in both item loops (lines 128 and 352) →
  `activeItem.data.test.*`, `item.data.test.*`;
- `activeItem.` `itemIconClass`, `typeLabel`, `type`, `itemCorrect`, `itemPartiallyCorrect`,
  `itemIncorrect`, `itemShowFeedback`, `showManualScoringWithoutPoints`,
  `showManualScoringWithPoints`, `maxScoreLabel`, `showCheckButton`, `checkEnabled` →
  `activeItem.data.<field>`;
- `item.itemIconClass`, `item.typeLabel` and `item.disabled` in the loops → `item.data.<field>`.
  `item.disabled` without the prefix is now unset: nothing in the test writes it.
  `activeItem.index`, `activeItem.score`, `activeItem.maxScore`, `item.index` and `item.active` stay as
  they are: they were already computed, and the `index`, `score` and `maxScore` in `ItemInfo` were
  already ignored. Nothing else changes: `initContext` is set as before.
  Evidence: read from qti-components source, `frontend/scripts/player/updateItems.ts` (`ItemInfo`) and
  `frontend/player.html`, not run

### `computedContext` is the tree of the test (roadmap 1, T2d)

Status: behaviour change; nothing required
Members: `computedContext`, `<test-stamp>` (`activeTestpart.items`)
Do: nothing. `player.html` reads the stamp's `activeTestpart.items` (lines 126 and 350) and
navigates by `item.index`, all of which stay; `updateItems.ts` reads no computed context. Where a
section's item-refs and subsections interleave, `activeTestpart.items` now follows the test's
document order (before, depth first), as `index` already did. Roadmap 1 T2a reshapes the stamp's
view, with its own entry.
Evidence: read from qti-components source and `frontend/scripts/player/`, `player.html`, not run

### The stamp's view and `qc-stamp-context-updated` (roadmap 1, T2a)

Status: behaviour change; nothing required
Members: `<test-stamp>` templates, `StampContext`
Do: nothing. What `player.html` reads, `view`, `test.title`, `activeTestpart.items` and
`activeItem` (with the host fields under `data`, T2b), is in the stamp's documented contract and keeps
its shape. `test` now holds only `identifier`, `title` and `plugins`; the player reads only
`test.title`. The stamp's event is renamed (`qc-stamp-context-updated`, the old name sent too), and
the player does not listen to it.
Evidence: read from qti-components source and `frontend/player.html`, not run

### `src` on `qti-test`; `test-url` on `test-container` deprecated (roadmap 5 phase 2)

Status: recommended (deprecated alias until 11) — removed in 10.0, see “10.0 without the 9.x names” below
Members: `test-container` `test-url`
Do: set the URL on the test instead of the container: `player.elements.test.setAttribute('src', …)`
in place of `testContainer.setAttribute('test-url', …)` (`frontend/scripts/player/test/initTest.ts:56`).
`test-url` keeps loading the test until 11, with one console warning per container. When both are
set, `src` wins. The Angular directive in `projects/shared/src/lib/qti/test-container.ts:25` sets
`testURL` on the container (and `projects/player/src/app/components/player.spec.ts:96` relies on
it): set `src` on the enclosing `qti-test` instead.
Evidence: read from qti-components source, `initTest.ts` and `test-container.ts`, not run

### The test starts by itself: `state` may be a promise, `start-at`, `navigate` defaults to `item` (roadmap 5 phase 2)

Status: recommended
Members: `state` (a promise too), `start-at` (new), `testContext` (assigning it is deprecated),
`navigateTo`
Do: nothing is required: the directive already sets `navigate: 'item'`
(`projects/shared/src/lib/qti/qti-test.ts:10-13`), so the test starts as it did. What gets
better: the state is fetched in parallel (`store/actions/load.ts:47-51`) and assigned as
`testContext` in `handleQtiAssessmentTestConnected` (`store/events.ts:132-148`), which drops a
state that arrives after the test connected, and `restoreNavigationTarget` (`events.ts:117-129`)
navigates on top of the test's own start. Assign the request instead:
`qtiTest.state = playerApi().getState(…).then(data => data ? stateFromContexts(data.sharedState) : null)`,
and drop the `testContext` assignment and `restoreNavigationTarget`. The test waits for the state
and opens the saved item, with one navigation. The deep link from `[navigateTo]`
(`qti-test.ts:42-47`) becomes `start-at`.
Evidence: read from qti-components source and `projects/shared/src/lib`, not run

### `testContext` is read only: assigning it is ignored (roadmap 1, T8d2)

Status: breaking (10.0); required
Members: `testContext` (assigning it is ignored), `state`, `stateFromContexts`, `updateItemVariables`
Do: `handleQtiAssessmentTestConnected` assigns the stored context (`store/events.ts:144`); from
10.0 that restores nothing and logs a warning, while `restoreNavigationTarget` still navigates, so
the candidate lands on the saved item with empty answers. Assign `qtiTest.state` from the request
instead, as the entry above says. `updateItemVariables` (`actions/check-item.ts:29, 81`) keeps
working; values come back as strings, as you already pass them. The older tree
`frontend/scripts/player` does the same in `state/loadState.ts:20`, and reads
`qtiTest.testContext.items` straight back (`:24`), which then still holds the old items: restore
there with `state` too, and store `qtiTest.state` (`storeState.ts:14` stores the whole context).
Evidence: read from qti-components source, `projects/shared/src/lib/player/store` and
`frontend/scripts/player`, not run

### Time limits are measured; `state` holds the time spent (roadmap 1, T5b)

Status: behaviour change; nothing required
Members: `state`, `qc-test-state-changed`, `clock`, `computedContext`, `timing-save-interval`,
`pause-when-hidden`
Do: nothing. A test with `qti-time-limits` now measures the time spent and saves it in
`state.session.timing`, which you already store; a test without them saves no timing. While a
limit is in force, `qc-test-state-changed` also fires every 10 seconds and when the page is hidden:
if you send every state to a server, expect those saves, or set
`configContext.timingSaveInterval`. Time keeps running in a hidden tab unless you set
`configContext.pauseWhenHidden`.
`computedContext.time` gives the time spent and left. To count on the server's time, set
`qtiTest.clock = syncedClock(serverNow)` from `@qti-components/delivery`.
Evidence: no `qti-time-limits` in the host's source or packages (grep), not run

### When a time limit runs out, its items close and `qc-test-time-up` is sent (roadmap 1, T5b)

Status: behaviour change; nothing required
Members: `qc-test-time-up`, `qc-test-part-submitted`, `computedContext`
Do: nothing. In a test with `qti-time-limits`, when a `max-time` runs out (without
`allow-late-submission`) the item on screen is scored as it stood and every item under the limit is
closed and disabled; `qc-test-time-up` (`{ scope, identifier }`) is sent. The test is not submitted:
listen for the event and call `submit()`, or place `<test-time-up>`, if you want that.
In a part with simultaneous submission nothing is scored at time-up (its answers were scored as
they changed): the items under the limit are submitted, each opened item's attempt counted, and a
limit on the test or the part sends `qc-test-part-submitted` (roadmap 1, T5 follow-up).
Evidence: no `qti-time-limits` in the host's source or packages (grep), not run

### The correction paint is the corrections package's own sheet (roadmap 5, phase 3)

Status: breaking (10.0)
Members: `item.css`, `@citolab/qti-components/corrections-css`, `/corrections.css`
Do: the theme no longer paints the verdicts, the answer key or the correction badges. Where the host
shows corrections, add the corrections sheet to the `<template><style>` it already puts in
`test-container` (or `item-container`): `import correctionsCss from '@citolab/qti-components/corrections-css'`
and render `<style>${correctionsCss}</style>` there. A sheet in the page does not reach the items.
Without it, corrections work but show no colour. The rules themselves are unchanged, so any own CSS
on `::part(correction …)` and `:state(answer-key)` keeps working.
Evidence: read from the host's `projects/shared/src/lib/qti` (it registers `/corrections` and shows the verdicts and the answer key), not run

### `showCorrectResponse(show)` and `showCandidateCorrection(show)` on `qti-test` and `qti-item` (roadmap 5, phase 3)

Status: recommended
Members: `showCandidateCorrection`, `showCorrectResponse`
Do: call `qtiTest.showCandidateCorrection(true)` instead of keeping the item element from
`qti-assessment-item-connected` and calling it there, or dispatching `test-show-candidate-correction`
on the navigation. The test method marks every rendered item, and an item rendered later arrives
marked until you call it with `false`; a changed answer still clears its item's marks. Needs the
corrections build (`@kennisnet/qti-components/corrections`), which the host already registers.
Evidence: read from `projects/shared/src/lib/player/store/state.ts:22-30`, `store/events.ts:45`, `store/actions/check-item.ts:84` and `store/actions/submit.ts:148`, not run

### `setOutcomes` replaces `updateOutcomeVariable` and `setOutcomeVariable` (roadmap 5, phase 6)

Status: recommended; nothing breaks (the old names stay as deprecated aliases for one major, and — removed in 10.0, see “10.0 without the 9.x names” below
`updateItemVariables` is not deprecated)
Members: `setOutcomeVariable`, `updateItemVariables`, `setOutcomes` (new, on `qti-test`, `qti-item`
and the item element)
Do: once the phase ships, `reapplyStoredOutcomes` (`store/events.ts:26-38`) can hand the stored
outcomes to the item in one call, `element.setOutcomes(outcomes)` with `[{ identifier, value }]`
after the same filter, instead of one `setOutcomeVariable` per outcome; the item then publishes
once, as the `cito-item-set-outcomes` entry above describes for the event. Also update the
`ReviewableItem` type (`:9-15`). `setOutcomeVariable` keeps working until then, with a warning in
development. The two `updateItemVariables` calls in `store/actions/check-item.ts:29, 81` stay:
they write `numAttempts` and `completionStatus` next to the backend's outcomes, and
`setOutcomes` does not replace that method (`host-api.md` → Deprecated names). The host does not
call `updateOutcomeVariable` (searched).
Found 2026-12-08 (host-shaped tests): `element.setOutcomes(outcomes)` in the item's render event does
not stick. The test restores the item from `state` after `qc-item-rendered`, so the outcomes are
overwritten (SCORE back to its stored value). Write the backend's outcomes into the state at submit
instead, `qtiTest.setOutcomes(outcomes, itemRefId)` for every item, also the ones not on screen;
an item shown later has them, and `reapplyStoredOutcomes` and the player's own copy of them
(`mergeContextItemOutcomes`) can go. See "The 10.0 flow, run" below.
Evidence: read from `projects/shared/src/lib/player/store/events.ts` and
`store/actions/check-item.ts`; the host searched for `updateOutcomeVariable`,
`setOutcomeVariable` and `updateItemVariables`, not run

### Delivery options are attributes; `configContext` merges (roadmap 5, phase 6)

Status: recommended; one deprecated key — removed in 10.0, see “10.0 without the 9.x names” below
Members: `configContext` on `qti-test` (`disableAfterIfMaxChoicesReached`, `inlineChoicePrompt`,
`correctResponseMode`)
Do: nothing is required. Each option is now an attribute on `qti-test` with a reflecting property,
and `configContext` is a view over them: assigning it sets the keys it names and keeps the others.
`disableAfterIfMaxChoicesReached` (`qti-test.ts:74`) still works and warns once; rename it to
`disableAtMaxChoices` (the `disable-at-max-choices` attribute). `correctResponseMode` is no
attribute yet and passes through `configContext` as given.
Evidence: read from `projects/shared/src/lib/qti/qti-test.ts:68-80`, not run

### `itemData` on `qti-test` replaces `initContext`; `setOutcomes` ships (roadmap 5, phase 6)

Status: deprecated; recommended — removed in 10.0, see “10.0 without the 9.x names” below
Members: `initContext` (on `test-navigation`), `itemData` (new, on `qti-test`), `setOutcomes`
Do: where the player still sets `initContext` (the T2b entry above names `updateItems.ts:58-67`),
set `itemData` on `qti-test` instead, the same array; `initContext` is now an alias and warns once.
The `setOutcomes` entry above applies now: `setOutcomeVariable` warns once in development.
Evidence: today's checkout searched for `initContext`, none found; not run

### What you import is public; element classes as types (roadmap 5, phase 10)

Status: recommended; `TestContext` and `ItemContext` deprecated — removed in 10.0, see “10.0 without the 9.x names” below
Members: `TestContainer`, `IQtiTest`, `ITestNavigationMixin`, `QtiRubricBlock`, `QtiGapText`, `QtiSimpleAssociableChoice`, `TestContext`, `ItemContext`, `VariableValue`
Do: nothing when you move from the `@kennisnet/qti-components` fork to `@citolab/qti-components`
10: host-api.md lists all of these, so they are not stripped from the `.d.ts`. The element classes
are public as types only: the casts in `draggables.ts` keep working, but use only the members
host-api.md lists. `TestContext` and `ItemContext` go with `testContext` in 11: the store moves to
`QtiTestState` (the `testContext` entries above).
Evidence: read from `projects/shared/src/lib/qti/{test-container,events,qti-test}.ts`,
`qti/item/draggables.ts:1` and `player/store/*`, not run

### `testContext` and `sessionContext` deprecated; `view` on `qti-test` (roadmap 5, phase 10)

Status: deprecated — removed in 10.0, see “10.0 without the 9.x names” below
Members: `qtiTest.testContext` (read), `testContext.items[].href`
Do: nothing for 10.0: reading `testContext` works until 11. Before 11, read `href` from the
`qti-assessment-item-ref` (`check-item.ts:48`, see "`href` is not in `state`") and the values from
`qtiTest.state`, and type stored data as `QtiTestState`.
Evidence: read from the entries above, not run

### `item(id)` on `qti-test` reads one item (roadmap 5, phase 26 A0)

Status: recommended
Members: `qtiTest.item(identifier)`, replacing `qtiTest.testContext.items` for one item's values
Do: where the host reads one item's variables from `testContext` or keeps the item from
`qc-item-rendered`, call `qtiTest.item(itemRefId)`: the rendered item, or `undefined` when it is
not on screen. Write values through `qtiTest.setOutcomes(outcomes, itemRefId)`, which also reaches
an item that is not on screen; read a saved value of such an item from `qtiTest.state`.
Evidence: read from qti-components source, not run in the host

### `qti-multiple` and `qti-ordered` flatten; a test's `qti-set-outcome-value` sets a container (roadmap 5, phase 18)

Status: behaviour change towards QTI (patch)
Members: the item's response processing and the test's outcome processing (`processResponse()`,
`outcomeProcessing()`, `submit()`, `getOutcome()`, `state`)
Do: nothing, unless the host's items or tests build containers with `qti-multiple` or `qti-ordered`,
or set a `multiple` or `ordered` test outcome. A container argument now adds its values one by one
(`multiple(QUESTIONED, SUSPECT)` gives `TESS, TOM, BAKER`, not `"TESS,TOM", BAKER`), NULL arguments
are ignored and all-NULL gives NULL; a test's `qti-set-outcome-value` sets a container outcome
instead of appending to it. NULL set into a container outcome stays NULL instead of `[null]`.
Stored `state` from before keeps the old values until the item or test is processed again.
Evidence: read from qti-components source; the host's items and tests were not searched for these operators, not run

### Order reads only `min-choices` and `max-choices`; without `min-choices` every choice is required (roadmap 5, phase 18)

Status: behaviour change towards QTI (minor)
Members: `qti-order-interaction` (`min-choices`, `max-choices`, `minChoices`, `maxChoices`), its
validity (form validity, `validate-responses`, `allow-skipping="false"`, the message after an attempt)
Do: check the order items the host delivers. An order without `min-choices` is now valid only when
every choice is ordered (QTI 3 info model §5.97); before, one placed choice was enough. So with
`validate-responses` or `allow-skipping="false"` Next stays disabled until all choices are placed,
and ending an attempt with fewer shows the "at least" message. An item that wants fewer sets
`min-choices` (and `max-choices`). `min-associations`, `max-associations`,
`data-min-associations-message` and `data-max-associations-message` are no longer read on order:
hand-authored items that bound an order with them must use `min-choices`, `max-choices` and
`data-min/max-selections-message`.
Evidence: read from qti-components source; the host's items were not searched for order attributes, not run

### The 10.0 flow, run as host-shaped tests (roadmap 5, phase 10)

Status: findings; nothing new to change beyond the entries above
Members: `src`, `state` (a promise), `start-at`, `navigateTo`, `setOutcomes`, `updateItemVariables`,
`showCandidateCorrection`, `view`, `configContext`, `qc-test-loaded`, `qc-test-navigated`,
`qc-test-state-changed`, `qc-item-rendered`, `qc-item-response-changed`, `qc-item-outcomes-changed`,
`qc-item-rubric-place`, `<template><style>`
Do: keep `<test-navigation>` around `test-container`, as the player has it (`player.ts:37-41`).
It ends attempts, closes used items and provides `computedContext`; without it Nakijken would never
close an item and `<test-end-attempt>` does nothing (run). host-api.md listed it as deprecated;
since 2026-12-09 it is not (host-api-decisions.md → Decided). Otherwise nothing beyond the entries above. `apps/e2e/src/tests/delivery/delivery.spec.ts`
runs the player's flow in the shape this file describes: start-up with a promised state, resume from a stored 9.x
session through `stateFromContexts`, the menu and Next/Previous through `navigateTo`, the hidden test
behind the intro page, the reload of the item on screen after submit (`navigateTo` to the same item
fetches it again), the player's sheet with the corrections sheet in `<template><style>`, the
select-point usage text in `qc-item-rendered`, Nakijken and submit. What it found:

- `item.setOutcomes` in `qc-item-rendered` is overwritten: see the `setOutcomes` entry above.
- A resumed item whose attempts are used comes up `disabled`, but its choices do not: a click still
  changes the answer (a library bug, roadmap 5 phase 10 → Found). The item locked during the
  session takes no answer.
- `correctResponseMode` in `configContext` takes effect: in full mode a wrong answer gets the full
  answer key next to it, a right one none.
- The corrections key the directive sets (`correctResponseMode`, `qti-test.ts:72-83`) passes through
  `configContext`; `fullCorrectResponseOnlyWhenIncorrect` is gone (#599, below). `CorrectionConfig`, `CorrectResponseMode`,
  `QtiTestCorrection` and `QtiItemCorrection` are public types of `@qti-components/corrections`
  (decided 2026-12-09, built in roadmap 5 phase 10): type the object as
  `ConfigContext & CorrectionConfig` and assign it without a cast (run).
- A manual score on an open question (`player.ts:260-301`): see "A hand-scored open question takes
  its verdict from the score" below (run).
- The test's discretionary rubric block arrives in `qc-item-rubric-place`, with the block as
  `element`, as `store/events.ts:56-61` expects.
- Not testable until roadmap 5 phase 9: the "Juiste antwoord" heading (`qc-item-answer-key-shown`),
  the verdict icons (`qc-item-correction-shown`) and `refIdentifier` in `qc-item-rendered`; the
  tests are `it.todo`. Since #550 (closed 2026-12-11) the ref id is read in a microtask from
  `qc-item-rendered`: the test sets `assessmentItemRefId` right after the event.

Evidence: run against our copy of the demonstration test (`public/assets/api/kennisnet/`) in the
tests above; the host itself not run

### An order's response has no gaps; its open slots are interaction state (roadmap 5, phase 18)

Status: breaking (10.0), towards QTI; nothing required unless the host reads an order's response
Members: `qti-order-interaction`'s response as a host reads it (`response`, the
`qti-interaction-response` detail, the item's `RESPONSE` variable, the variables in `qti-test`'s
`state`), `item.state` and `interactionState` in `qti-test`'s `state`; the drag-drop mixin's
`saveResponse(value, state)`
Do: nothing, unless the host reads an order's response itself (its own scoring, reports or checks).
The response now holds only the placed choices in slot order, as QTI's ordered cardinality has no
gaps: a choice in the last of three slots gives `['A']`, not `['', '', 'A']`, and nothing placed gives
`[]`. Where a slot is left open before a placed choice, the positions are the order's interaction
state: a JSON array with `''` per open slot (`'["","","A"]'`) under the response identifier in
`item.state` and in `interactionState` of `qti-test`'s `state`, `null` when there is no gap. A host
that stores `state` whole gets the gaps back on resume. A stored 9.x state with `['', '', 'A']` still
restores with its gaps; its response is saved without them at the next change.
Evidence: read from qti-components source; the host's code was not searched for readers of an order's response, not run

### A simultaneous part holds its scores until it is submitted (roadmap 5, phase 18)

Status: behaviour change (10.0), towards QTI; only for a test with a simultaneous part
Members: item outcomes in `qti-test`'s `state` and `computedContext`, `qc-item-outcomes-changed`,
the test's outcomes, `qti-printed-variable`, `submit()` / `qc-test-submit`,
`QtiTestStateItem.pendingOutcomes` (new)
Do: only if a test has a simultaneous part: call `submit()` at hand-in, read scores after it, and keep storing `state` whole, its items' `pendingOutcomes` included.
In a part with `submission-mode="simultaneous"` the background scoring of "A simultaneous part is
a paper exam" above still runs on every answer change and on an item's first showing, but its
results are held until the part is submitted (QTI 3 info model §2.8.2): before `submit()` or
time-up, an item's outcomes (`SCORE`, feedback outcomes), a `qti-printed-variable` and the test's
outcomes keep their default values, and no `qc-item-outcomes-changed` is sent. The held outcomes
are kept per item in `state` under `pendingOutcomes`, so a part resumed from a saved `state` still
scores the items the candidate does not open again. `submit()` and time-up set them, with
`numAttempts` and `completionStatus`, and the test's outcome processing then runs on them. This
replaces "The saved `state` holds the scores at any moment" in the entry above.
Evidence: read from qti-components source; the host's tests were not searched for simultaneous parts, not run

### A hand-scored open question takes its verdict from the score (roadmap 5, phase 10)

Status: breaking (10.0)
Members: `showCandidateCorrection`, `setOutcomes`; removed: the `candidate-correction` attribute
and its reflection on `qti-extended-text-interaction` (corrections build)
Do: stop setting `candidate-correction` on the open question (`player.ts:260-301`, which also
cannot reach an item inside `test-container`'s shadow root). Put the manual score in the item with
`qtiTest.setOutcomes([{ identifier: 'SCORE', value }], itemRefId)` and show the verdicts with
`qtiTest.showCandidateCorrection(true)`. The item compares `SCORE` with `MAXSCORE`
(qti-decisions.md Q-54): at or above `MAXSCORE` right, `0` or below wrong, in between partly
right. No verdict when the item declares no `SCORE` or `MAXSCORE`, or `MAXSCORE` is `0`. A score
set while the verdicts show updates them. Two changes from 9.x: a changed answer now takes the
verdict away, as it does for every other interaction; and an item whose `SCORE` defaults to `0`
shows "wrong" if the verdicts are shown before the score is set, so set the score first.
Evidence: run in `apps/e2e/src/tests/delivery/delivery.spec.ts` against our copy of the
demonstration test (ITEM005); the host itself not run

### Fields inherit the text size (roadmap 5 phase 10, tokens only)

Status: recommended; nothing breaks on upgrade
Members: `::part(input)` and `::part(textarea)` `font-size: 1rem`
Do: drop the `font-size` rules on the parts. The text entry's and extended text's field inherit the
size around them, so `font-size` on `qti-test` (or the item's container) sets every field. Hosts
style with tokens only (`plans/host-api-decisions.md` → Decided, 2026-12-10).
Evidence: read from `shell/src/lib/styles/qti/text-entry-interaction.scss:23` and
`extended-text-interaction.scss:8` (PrototypesQTI checkout), not run

### Hosts style with tokens only; parts and states are internal (roadmap 5 phase 10)

Status: breaking in 10.0; supersedes the part and state advice in the entries above
Members: `::part()` and `:state()` in `shell/src/lib/styles/qti/*.scss`, `test-container`'s
`<template><style>` with own CSS, `@layer qti-components.interactions.brand`
Do: move the item look to tokens on `qti-test` (`plans/host-api.md` → Styling, decided 2026-12-10):
the choice fills and verdict colours are `--qc-color-primary`, `--qc-color-success`,
`--qc-color-error`, `--qc-color-warning`; borders and radii `--qc-color-border`, `--qc-radius-field`,
`--qc-radius-box`; chips `--button-primary-*` and `--qc-color-chip*`; field text size is `font-size`
on `qti-test`. The radio dot and the hover tint are tier-2 tokens still to build (CONTRACT §8).
Keep the corrections sheet in the `<template><style>`; drop the rest of the CSS there. Hiding the
order's drag bank and the order layout are not a token matter: ask for what you need. QTI element
names and vocabulary classes may still be selected.
Evidence: read from `PrototypesQTI/Kennisnet/projects/shell/src/lib/styles/qti/` (the host styling
survey, 2026-12-10), not run

### The formative flow on 10.0, shown in the qti-player wikiwijs example (roadmap 5, phase 20)

Status: recommended; the current flow keeps working (`apps/e2e/src/tests/delivery/delivery.spec.ts`
guards it until the player moves)
Members: `<test-end-attempt>`, `<test-navigation>`, `qti-item-session-control` `max-attempts`,
`computedContext` (`numAttempts`, `score`, `maxScore`, `externalScored`, `data`), `itemData`,
`setOutcomes`, `showCandidateCorrection`, `showCorrectResponse`, `configContext`
(`correctResponseMode`), the item's `disabled`,
`qc-item-response-changed`, `qc-item-rendered`, `qc-stamp-context-updated`,
`postLoadTestTransformCallback`; replaces `updateItemVariables`
Do: the oefentoets can run on QTI instead of the player's own bookkeeping. The qti-player example
`examples/wikiwijs` plays it on the demonstration test, as `toetsen.wikiwijs.nl/player/…/formative`
does, and is the reference to copy from:

- **Unlimited checks.** Give the practice test `max-attempts="0"` (see "An item is locked once its
  attempts are used" above); where the packages lack it, insert
  `<qti-item-session-control max-attempts="0"/>` on the test part with
  `postLoadTestTransformCallback`, as `delivery.spec.ts` does.
- **Nakijken ends the attempt.** `<test-end-attempt>` (or `qc-test-end-attempt`) inside
  `<test-navigation>` runs the item's response processing and counts the attempt: drop the
  `numAttempts` and `completionStatus` writes through `updateItemVariables`
  (`store/actions/check-item.ts:57-81`). Scoring is the item's own response processing; 16 of the
  17 items of the demonstration test carry it. Backend scoring comes later through a hook (roadmap
  5, phase 21, not built); until then a backend score still goes in with `setOutcomes` after the
  attempt ended.
- **Right is `score >= maxScore`.** Read it from the item in `computedContext` (a `<test-stamp>`
  template, or `qc-stamp-context-updated`) to hide Nakijken and allow Volgende
  (`selectors.ts:411`). Partly right counts as wrong. Not `optimal`: QTI has no such stop, and
  `setOutcomes` does not move it.
- **Marks between checks.** `showCandidateCorrection(true)` after a check, `false` when the answer
  changes (`qc-item-response-changed`; `player.ts:322-340`). The test-level call holds for items
  rendered later, so set it from the item on screen (checked, and not changed since). Which
  questions changed since their last check is not in `computedContext`: keep it and hand it to the
  stamp with `itemData` (`item.data.<field>`). No correct answer while practising.
- **The open question.** Mark its `SCORE` `external-scored="human"` (`computedContext`'s
  `externalScored`); the candidate's grade goes in with `setOutcomes`, and the marks follow it (see
  "A hand-scored open question takes its verdict from the score" above), instead of the player's
  own `manualScores`. The item's `SCORE` defaults to `0`, so "not graded yet" is the host's to keep
  (the example keeps it in `itemData`).
- **Review after Resultaat.** Call `submit()` when the candidate ends the practice: it closes every
  item of the individual part (also those never opened), so none takes input and each shows the
  candidate's own responses, disabled. No `disabled` in `qc-item-rendered` is needed for that. Keep the
  answer key as today: `showCorrectResponse(true)` with `correctResponseMode: 'full'`, the corrections
  sheet in `test-container`'s `<template><style>`. The solution state
  (`showSolution`, `plans/show-solution.md` step 3) is the later replacement for the key.

Evidence: run in qti-player's `tests/Wikiwijs.test.ts` (wrong, wrong again, right; the Volgende
lock; the candidate's grade; the review with the key) on `10.0.0-next.75` against the demonstration
test; the host itself not run, its code paths read from the 2026-12-10 survey

### A changed answer takes the verdicts away; an item shown again keeps them (#255)

Status: behaviour change (10.0), recommended: the player's own clearing can go
Members: `showCandidateCorrection` on `qti-test`
Do: a choice's or text entry's verdicts now go when its answer changes, whichever way: the
candidate, `updateItemVariables`, `state` or a write to `response`. The player's
`showCandidateCorrection(false)` on `qc-item-response-changed` (`player.ts:322-340`) can go for
those. An item shown again with `showCandidateCorrection(true)` in force, its answer restored from
the state, arrives judged, as the review after submit needs. Drag-and-drop interactions keep 9's
behaviour: their verdicts stay on a host write, so keep the player's clearing for them (decided
2026-12-11, to revisit).
Evidence: the qti-components stories "Regression/corrections #255"; the host not run

### The test plugins are in the umbrella: `@citolab/qti-components/extended`; one published manifest

Status: recommended (10.0)
Members: `<test-stamp>`, the import of the plugins
Do: where the formative flow places `<test-stamp>` (see "Validity messages show when an attempt ends"), import it with `import '@citolab/qti-components/extended'`; no second package to install.
Evidence: read from this file, not run

### `disabled` on `<test-item-link>` (#569)

Status: new; nothing required
Members: `<test-item-link>` `disabled` (new)
Do: nothing. A host that limits which items the candidate may open from its own list sets
`disabled` on the link (`?disabled="{{ … }}"` in a stamp template): a click goes nowhere and the link
paints the disabled look of the other test controls. Every link now carries `role="button"` and
`aria-disabled` (a role the host sets itself is kept).
Evidence: read from qti-components source, not run against the host

### Select point shows its right areas again in full mode (#598)

Status: fix (10.0); nothing required
Members: `showCorrectResponse` on `qti-test` with `correctResponseMode: 'full'`
Do: nothing to show the areas: they appear on the candidate's own image, as in 7.x, next to a wrong
and a right answer, also for an item that declares only an area mapping (ITEM016). One difference
from 7.x: an area mapped to 0 is not shown. No `.full-correct-response` copy follows a select point
interaction any more: drop CSS or code that expects one.
A `shape="default"` area is not shown either (#618, qti-decisions.md Q-72), and a point only it holds
is marked wrong: remove the `patchShadow` in `select-point-interaction.utils.ts` that hides
`data-shape="default"` (MR 4/8), once on the release with #618.
Evidence: the stories "Regression/corrections #598" on ITEM016 and "Regression/corrections #618" on
the item of #83; the host's live demonstration test on 7.x (2026-12-16: formative, a right answer;
summative, a right and a wrong one) shows the area each time; the host not run on 10.0

### No copy beside a right answer, without a setting (#599)

Status: breaking (10.0), small: a key to delete
Members: `configContext` on `qti-test` (`fullCorrectResponseOnlyWhenIncorrect`, gone)
Do: delete `fullCorrectResponseOnlyWhenIncorrect` from the object in `qti-test.ts:70-85`. It is no
longer in `CorrectionConfig`, so an object typed with it does not compile; at run time it is ignored.
The formative and summative player set it to `true`; on 10.0 they get the same without it.

**Differs from the live player, on purpose** (2026-12-16): a right answer never gets a copy, whatever the
question type. The live 7.x player does show "Juiste antwoord" beside a right answer in the drag
questions: match (ITEM007, 008, 009, 017) and order (ITEM013, 014), questions 7 to 10, 14 and 15 of the
demonstration test. It does so although the setting is `true`: 7.x compares the dragged answers as one
text with a list, so a right one never counts as right. Choices, inline choices, text fields, hottext and
gap match get no copy there either. 10.0 compares them one by one and is the same everywhere.

Preview mode set the key to `false`: a teacher who answers right there no longer gets a copy beside it.
Without an answer, or with a wrong one, the copy shows as before.
Check: in the demonstration test, answer question 8 right and open it in review: the marks, no copy.
Evidence: `packages/qti-corrections/src/correctness.spec.ts`; the stories "Regression/corrections #599" on
ITEM006; the live demonstration test (summative, 2026-12-16) with every question answered right; the host
not run on 10.0

### The public event types are complete (#600)

Status: fix (10.0); nothing required
Members: `qc-test-loaded`, `qc-item-rendered`, `qc-item-stimulus-place` (types only)
Do: nothing. `addEventListener('qc-test-loaded', event => event.detail.title)` and
`PublicEventMap['qc-test-loaded']` now type-check from `@citolab/qti-components`. A `declare global`
of your own for these events still compiles and can go.
Evidence: `pnpm run consumer-types` (a project that installs the packed package); the host not run

### The rubric event is `qc-item-rubric-place` (#603)

Status: breaking on the way from 7.x (that name is gone); new events to use for feedback
Members: `qc-item-rubric-place`, `qc-item-feedback-show`, `qc-item-feedback-hidden`
Do: listen to `qc-item-rubric-place` instead of `qti-rubric:discretionary-placement`
(`shared/src/lib/qti/events.ts:12,23,45`, `player/store/events.ts:56,172`). `detail` is the same
(`{ className, element }`) and so is `preventDefault()`. To show feedback in your own place, cancel
`qc-item-feedback-show` and use `detail.element`; `qc-item-feedback-hidden` tells when feedback the item
showed itself is gone.
Evidence: run for the test's rubric block in `apps/e2e/src/tests/delivery/delivery.spec.ts`; the host
read, not run

### The transform callbacks are events (#601)

Status: recommended (the callbacks work until 11, and warn once)
Members: `qc-item-transform`, `qc-test-transform`; deprecated `postLoadTransformCallback`, `postLoadTestTransformCallback`
Do: in `player/store/events.ts:139`, replace the callback by
`qtiTest.addEventListener('qc-item-transform', ({ detail }) => detail.transformer.extendElementName('qti-modal-feedback', 'custom'))`.
Add it once, where the player adds its other listeners: an event listener set again on every
`qc-test-loaded` adds up, where the property was overwritten. With `qc-test-transform` the host can set
`max-attempts="0"` and `navigation-mode="nonlinear"` on a test it delivers formatively.
Evidence: the events run in `qti-test.transform.api.stories.ts`; the host read, not run

### `QtiTestStateItem` is `QtiItemState`, from `@qti-components/base` (roadmap 5, phase 8)

Status: breaking (type only)
Members: `QtiTestStateItem` (removed), `QtiItemState`
Do: where the host names the type of an item in `state.test.items`, import `QtiItemState` from
`@citolab/qti-components` (or `@qti-components/base`) instead. The shape is the same, plus an optional
`seed` that only a standalone `<qti-item>` fills; a stored state needs no change. No alias.
Evidence: read from the `QtiTestStateItem` entries above, not run

### 10.0 without the 9.x names (roadmap 5, phase 26 part A)

Status: breaking
Members: `testContext` / `TestContext` / `ItemContext` / `sessionContext`, `item.processResponse`,
`item.setOutcomeVariable`, `testURL`, `postLoadTransformCallback`,
`disableAfterIfMaxChoicesReached`, `::part(drags)`, the `cito-*` events, `qti-test-context-updated`
Do: The rows of `plans/host-api.md` → Removed in 10.0 are the whole map. Nothing below warns any more:
an old name is not sent, not handled, not read; a removed property is simply not there.

- `testContext` and `sessionContext` are gone from `qti-test`: reading gives `undefined`, and
  assigning sets a plain property that the test ignores. Persist and resume with `state`, read one item with
  `qtiTest.item(id)`. The types stay exported.
- `qti-test-context-updated` is not sent any more. The player listens to it
  (`projects/shared/src/lib/qti/events.ts:41`) and `handleQtiTestContextUpdated`
  (`player/store/events.ts:85-100`) keeps the store's `testContext`, restores the navigation target
  on the first one and processes the active item's variables. None of that runs in 10.0, with no
  error. Save from `qc-test-state-changed` (`detail` is the state), restore with `state`, and read
  the active item's values with `qtiTest.item(id)` or `qc-item-outcomes-changed`.
- `item.setOutcomeVariable(id, value)` (4) → `item.setOutcomes([{ identifier: id, value }])`.
- `item.processResponse(false)` (6, the background scoring in `actions/submit.ts`) is internal now.
  It is a run that does not count an attempt, and 10.0 has no public member for that:
  `qtiTest.endAttempt(itemId)` counts one, so it is not a replacement. The method is still there;
  calling it is at the player's own risk (it may change in any release) until the backend-scoring
  hook of roadmap 5, phase 21 exists.
- `testURL` (2) → `src` on `qti-test`.
- `postLoadTransformCallback` (2) → a `qc-item-transform` listener; `detail.transformer` changes the
  XML in place (`extendElementName` included).
- `disableAfterIfMaxChoicesReached` → `disableAtMaxChoices`.
- `::part(drags)` → `::part(bank)`; parts are ours now, so prefer a token where one exists.

Evidence: counted by searching the player source (2026-12-18), not run

### No `inline-choice-prompt` (#611)

Status: breaking
Members: `inline-choice-prompt` / `inlineChoicePrompt` (removed, also as a `configContext` key), `qc-item-transform`
Do: `inlineChoicePrompt` in the `configContext` the player assigns (`projects/shared/src/lib/qti/qti-test.ts:68-80`)
does nothing in 10.0: the key passes through and no inline choice reads it, so an inline choice
without its own `data-prompt` shows `select`. Set the prompt on the item as it loads, in the
`qc-item-transform` listener the player already has (`player/store/events.ts:139`, "The transform
callbacks are events" above):
`detail.transformer.extendElementName('qti-modal-feedback', 'custom').fn(xml => xml.querySelectorAll('qti-inline-choice-interaction:not([data-prompt])').forEach(el => el.setAttribute('data-prompt', '<the player's prompt>')))`.
An item's own `data-prompt` is kept. `apps/e2e/src/tests/delivery/delivery.spec.ts` runs this setup.
Evidence: read from the "Delivery options are attributes" entry above (`qti-test.ts:68-80`), not run

### Feedback you took over is hidden too

Status: recommended (a workaround can go); a change in behaviour for a 10.0 prerelease
Members: `qc-item-feedback-show`, `qc-item-feedback-hidden`, `qc-test-navigation-started`
Do: where the player cancels `qc-item-feedback-show` to show modal feedback in its own component,
listen to `qc-item-feedback-hidden` and remove that feedback (`detail.element`, or `detail.item` +
`detail.identifier`). It now comes when the feedback no longer applies: the candidate checks again and
the outcome changed (INCORRECT → PARTIAL hides INCORRECT), or the item is reset. Then the workaround
that rebuilds the condition on `qc-test-state-changed` (`feedbackConditionHolds`, MR 7/8 on next.91,
the ADR 0014 register) can go. Clear the component on `qc-test-navigation-started`: when the item
leaves the page no `hidden` comes. Checking again with the same answer sends neither event: the
feedback still applies.
Evidence: from Kennisnet's question (2026-12-21), the host not read or run

### Modal feedback shows inline when the candidate comes back

Status: a change in behaviour, towards QTI
Members: `qc-item-feedback-show`, `qti-modal-feedback`
Do: nothing for a player that shows modal feedback in its own box. `qc-item-feedback-show` still comes
when the candidate returns to a question whose feedback applies, so the box fills again. Without taking
it over, `qti-modal-feedback` opens its dialog only right after response processing; on a later visit,
or after a restored state, it shows inline below the question. A frame under the question at Nakijken
too, as Wikiwijs has it, stays the host's: cancel `qc-item-feedback-show` with `kind: 'modal'` and place
`detail.element`. QTI allows that display (implementation guide §3.7.3).
Evidence: from Kennisnet's answer (2026-12-21); the host not read again or run

### An empty answer is valid unless the item sets a minimum

Status: a change in behaviour, towards QTI
Members: `valid` in `<test-stamp>` and `computedContext`, `isDefaultResponse`, `validate-responses`;
`qti-text-entry-interaction`, `qti-gap-match-interaction`, `qti-graphic-gap-match-interaction`,
`qti-associate-interaction`, `qti-match-interaction` (`qti-match-tabular`), `qti-upload-interaction`,
`qti-custom-interaction`, `qti-portable-custom-interaction`
Do: nothing for Nakijken on an empty question: `validate-responses="true"` no longer refuses it.
A test that must refuse it sets `allow-skipping="false"`, which is QTI's setting for that. Check the matrix
questions (`qti-match-tabular`): they now follow `max-associations`, 1 by default, like the other match
questions (see "A match interaction without `max-associations` allows one association"). `ITEM010` has three
rows and no `max-associations`, so its full answer is one too many: a message shows, and with
`validate-responses="true"` Nakijken stays disabled. Give such items `max-associations="0"` or the real
limit. A matrix question that must be complete sets `min-associations` to its number of rows. In the menu,
an item with two questions of which one is answered now counts as answered with
`valid && !isDefaultResponse`; before, an empty text entry, gap match, associate or PCI kept `valid` false.
An answer that was given and emptied counts as not answered again.
Evidence: read from qti-components source and the package `ITEM010.xml` (qti-player's `public/wikiwijs`); the host not run

## Not in the library, still in the host

- `cache-transform` no longer exists; Kennisnet still sets it, which does nothing. Remove it.
- Shadow DOM patching (`player.ts:189-226`, `qti/item/*.ts`, `draggables.ts:65`) and internal class
  names (`.full-correct-response`, `span.correct-option`, `part~="point"`) are internal and may
  change in a minor. `plans/host-api.md`, "Hooks" ("Checked against Kennisnet"), maps each patch to its supported replacement.

### `submit()` closes an individual part (Q-60, 2026-12-22)

Status: recommended (10.0); breaking for a host that calls `submit()` on an individual part and lets the candidate go on
Members: `submit()`, `qc-test-part-submitted`, `activeTestpart.submitted`, the lock of an item in review
Do: where the player locks each item in review with `disabled` (see "Review after Resultaat" above),
call `submit()` at Resultaat instead; the items of an individual part close and show the candidate's
own responses, disabled. Keep the answer key and the marks as they are. Do not call `submit()` in
the middle of a practice run to take a score. Whether the Kennisnet player calls `submit()` today was not
read: check it, a call in the middle of a run now closes every item.
Evidence: read from the qti-components source and the qti-player example, not run in the Kennisnet player

### Four item fields replace the lists you keep (Q-78, 2026-12-22)

Status: recommended (10.0)
Members: `StampItem` `changed`, `graded`, `externalScored`, `completionStatus`; `state`; `<test-scoring-buttons>`
Do: read them in a `<test-stamp>` template, or from `qc-stamp-context-updated`, instead of keeping them:

- the questions changed since their last check: `changed`. "Must be checked" is `numAttempts == 0 || changed`.
- whether an open question was graded: `graded`; "still to grade" is `graded === false`, which also holds after a
  reload, before the question is opened again.
- which questions are open questions: `externalScored == 'human'`, known once the question is fetched.
- which questions the candidate reached: `completionStatus != 'not_attempted'`.

`changed` and `graded` are in `state`, so save nothing next to it. A state stored before this release has neither: its
answers count as not changed, and an open question graded in it as still to grade once it is opened.
`maxIndex` stays the player's own: QTI has no such rule.
Evidence: run in the qti-components specs, not in the Kennisnet player
