# Examenkompas migration

Baseline: `@citolab/qti-components` 7.27.4 (`apps/examenkompas`; `apps/functions` pins 7.27.3 and was
not surveyed). React (Vite). Survey is read-only (2026-10-12): `apps/examenkompas/src/lib/ui/components/examen/assessment.tsx`,
`assessment-test-container.tsx`, `src/app/logic/qtiClient.ts`, `src/app/query/examens.ts`. Nothing here was run.

Examenkompas is one `<qti-test>` with `<test-navigation>`, `<test-container>`, scoring buttons and feedback, item links,
and its own navigation (list, thumbnails, previous/next). It keeps the whole `TestContext` on a server
(`qtiApi.setTestContext`), plus its own fields (`navItemId`, `referrer`, scores).

The 7.28 → 9.3 steps in `kennisnet-migration-guide-9x.md` apply as far as they concern members used here;
the entries below say which.

## 7.27.4 → 9.3.0

### Config option renamed (8.0)

Status: deprecated; the old name still works — removed in 10.0, see “10.0 without the 9.x names” below
Members: `configContext.disableAfterIfMaxChoicesReached`
Do: rename to `disableAtMaxChoices` (`assessment.tsx:468-471`; from 10.0, see the phase 6 entry). `reportValidityAfterScoring` stays.
Evidence: read, not run

### Interaction parts

Status: verify
Members: `::part(textarea)`, `::part(input)`, `::part(select)`
Do: the rules in `info-texts.tsx:39-61` keep their parts on 9.x (`textarea` on extended text, `input` on
text entry); check `select` on inline choice with a visual pass. The `qti-simple-choice[role="radio"]` rules
(`:65-72`) read `role` from the choice; check them on a choice interaction.
Evidence: read, not run

### Imports

Status: none
Members: `@citolab/qti-components`, `/qti-test` (`IQtiTest`, `QtiAssessmentItemRef`, `QtiAssessmentTest`), `/qti-transformers`, `/react`
Do: nothing; all four entry points exist on 9.x. `postLoadTransformCallback`, `postLoadTestTransformCallback`,
`auto-score-items` and `initContext` are unchanged.
Evidence: read, not run

## Unreleased after 9.3.0

### `state` replaces the `testContext` round trip (PR #225)

Status: recommended; nothing breaks on upgrade
Members: `qtiTest.testContext`, `navigateTo`, `qti-assessment-test-connected`
Do:

- Store `qtiTest.state` (or the `cito-test-state-changed` event, below) instead of the whole `testContext` that
  `setTestContext` sends (`qtiClient.ts:249`). Keep `navItemId`, `referrer` and the scores next to it
  (`examens.ts:142-148, 220-224`).
- Restore with `qtiTest.state = saved`, replacing the `testContext` cast plus `navigateTo`
  (`assessment.tsx:281-289`) on the connected event. The state restores the position too.
- Reading `testContext.items[].variables` for the navigation (`assessment.tsx:325-345`) still works; the
  `computedContext` has the same data per item.
- From 10.0 assigning `testContext` restores nothing: see "`testContext` is read only" below.
  Evidence: read, not run

### Public events get the `cito-` prefix (public events, PR #285)

Status: recommended; nothing breaks on upgrade (old names are sent and handled until the next major, and a request sent under an old name logs a warning)
Members: `qti-interaction-changed`, `qti-outcome-changed`, `qti-assessment-test-connected`, `qti-request-navigation`, `qti-assessment-item-connected`, `on-test-switch-view`
Do: rename as you touch them (`assessment.tsx:199-212`, and `qtiinteractionchanged` / `qtioutcomechanged` in
`assessment-test-container.tsx:29-30`): `cito-item-response-changed`, `cito-item-outcome-changed`,
`cito-test-loaded`, `cito-test-navigated`, `cito-item-rendered`, `cito-test-switch-view`. Two points:

- `qti-request-navigation` is used to close the lists once the item changes (`assessment.tsx:~296`). It fires
  when navigation is requested, not when it succeeded; `cito-test-navigated` fires after it succeeded and rendered.
- `on-test-switch-view` is dispatched (`assessment.tsx:266, 434`) and listened to (`:204`). Dispatch
  `cito-test-switch-view` and listen to the same.
- The `qti-test-loaded` event you dispatch on `window` (`assessment.tsx:275`) is your own and has the name
  of a library event (renamed `cito-test-rendered`); rename yours to avoid confusion.
  Evidence: read, not run

### Bookmarks: `<test-bookmark>` replaces the localStorage set (test plugin architecture)

Status: recommended; nothing breaks on upgrade
Members: `<test-bookmark>`, `bookmarkedItems`, `state.session.plugins.bookmarks`
Do: put `<test-bookmark>` in the toolbar (or in `<template item-ref>`, one per item) instead of the own toggle (`assessment.tsx:686-690`), drop the
`bookmarks` set and its `bookmarkStorageKey` read and write (`:148-174`), and mark the lists and thumbnails from
`bookmarkedItems(computedContext)` instead of `item.bookmarked` passed through `initContext`
(`:390, 452-458`; `item-list.tsx`, `item-thumbs.tsx`, `item-navigation.tsx`). The marks are part of `state`, which you
store. Existing marks in localStorage need one carry-over: on first load, dispatch
`cito-test-update-plugin-state` with `{ plugin: 'bookmarks', value: [...saved] }`, then clear the key.
Evidence: read, not run

### Plugins ship with `@qti-components/test`

Status: none
Members: `test-print-context`, `test-print-item-variables`, `test-scoring-buttons`, `test-scoring-feedback`
Do: nothing. They are plugins in the source, but `@qti-components/test` still registers them; no extra import.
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
sets `disableAfterIfMaxChoicesReached: true` (`apps/examenkompas/src/lib/ui/components/examen/assessment.tsx:469`), which keeps targets disabled at the maximum.
Drop the option to get QTI's behaviour (go over, see the message).
Evidence: read from `apps/examenkompas/src/lib/ui/components/examen/assessment.tsx:469`, not run

### Response processing publishes once; outcome events carry only the final values (feat/processing-as-backend)

Status: behaviour change; no API removed
Members: `qti-outcome-changed`
Do: nothing required. `qti-outcome-changed` and `cito-item-outcome-changed` stay, with the same `detail`
(`{ item, outcomeIdentifier, value }`). What changes is when they come: once per outcome after each
update, with the final value, after the item context is published. An end of attempt no longer sends
the reset to the defaults (SCORE 0, empty FEEDBACK) or a rule's in-between value first, so a handler
sees fewer events. `cito-item-outcomes-changed` is new: the same outcomes in one event
(`{ item, outcomes: [{ identifier, value }] }`).

The handler (`outcomeChanged`, passed as `itemChanged` in `digitaal.tsx:588`, via `assessment.tsx:200`,
`:208` and the `qtioutcomechanged` mapping in `assessment-test-container.tsx:29`) bumps a tick in
`assessment.tsx:184-187`; it now ticks once per outcome per update instead of at every step.
Evidence: read, not run

### completionStatus follows QTI: no longer "answered" (feat/completion-status-qti)

Status: breaking
Members: `completionStatus` (item variables, test context, computed context)
Do: stop reading `completionStatus === 'completed'` as "the candidate answered". It is now `not_attempted`
until the item is shown, `unknown` while it is shown, and `completed` only after an attempt ended
(`processResponse()` or end attempt). For "answered", read `valid && !isDefaultResponse` of the item in the
computed context (or `itemContext.valid` on the item).

- `apps/examenkompas/src/lib/ui/components/examen/assessment.tsx:258-264, 365-392, 407-418`: the
  view switch, enabling scoring and AI review read `completed`.
- `item-navigation.tsx:26`, `item-thumbs.tsx:45`, `item-list.tsx:41`: nav and thumbnail status.
- `apps/functions/src/app-specific/examenkompas.ts:339-341`: the report's `completed` feeds
  `toetsVolledigBeantwoord`.
  Evidence: read, not run

### One vocabulary for parts and states (feat/parts-states-vocabulary)

Status: breaking in the next major; old names still set in this one
Members: `::part(textarea)`, `::part(input)`, `::part(trigger)`
Do: these three are unchanged. Any own CSS on drag chips, verdict badges or the answer key moves to the
names in qti-theme `CONTRACT.md` §3 (`::part(chip)`, `::part(bank)`, `::part(correction candidate-correct)`,
`:state(answer-key)`); the old names keep working until the next major.
Evidence: read from `assessment.tsx:1063-1071`, not run

### Public events renamed `qc-*` (feat/parts-states-vocabulary)

Status: breaking for the 7.x names; `cito-*` deprecated, still sent for one major — removed in 10.0, see “10.0 without the 9.x names” below
Members: `qti-interaction-changed`, `qti-outcome-changed`
Do: listen to and dispatch the `qc-*` names (`cito-test-navigate` → `qc-test-navigate`, `cito-test-rendered` →
`qc-test-rendered`, `cito-item-response-changed` → `qc-item-response-changed`, …; same `detail`). The `cito-*`
names are still sent and handled for one major, so this can wait, but the 7.x names (`qti-interaction-changed`, `qti-outcome-changed`) are no
longer sent or handled: the answer and score listeners in `assessment.tsx` move to `qc-item-response-changed` and `qc-item-outcome-changed` (same `detail`) in the same upgrade.
Evidence: read from the event table of the public-API survey (examenkompas), not run

### Theme inputs renamed `--qc-*`; buttons read `--button-*` (feat/parts-states-vocabulary)

Status: recommended; old names read as fallbacks for one major
Members: `::part(textarea)`, `::part(input)`, `::part(trigger)`; the Tailwind classes on `test-next` / `test-prev`
Do: nothing breaks. The controls keep their classes and `::part(button)`; a brand look for the items
is a block of `--qc-*` values on `:root` (CONTRACT §8), and any CSS on parts or states goes in
`test-container`'s `<template><style>` (CONTRACT §11).
Evidence: read from `assessment.tsx:1063-1071`, not run

### Validity messages are timed like a native form (feat/parts-states-vocabulary)

Status: behaviour change; nothing required
Members: `configContext` (`reportValidityAfterScoring: false`; `validationDisplayMode` left at `'inline'`)
Do: nothing. Students stop seeing "Please select at least 1 …" while answering (for example after
dragging a chip back out of a target): a too-few message now shows only after a submit or end
attempt; too-many still shows at once. Validity is set from the first render, which matters only
inside a `<form>`; the player has none.
Evidence: read from `assessment.tsx:460-472`, not run

### The test plugins moved to `@qti-components/extended` (feat/extended)

Status: breaking
Members: `<test-item-link>`, `<test-scoring-buttons>`, `<test-scoring-feedback>`, `<test-view>`, `<test-bookmark>`, `bookmarkedItems`
Do: add `@qti-components/extended` as a dependency (it has `@citolab/qti-components` as a peer, same major) and
import it once next to `@citolab/qti-components` in `src/main.tsx:10` and `.storybook/preview.tsx:5`
(`import '@qti-components/extended';`). The umbrella no longer registers these tags; without the import the item
links (`item-thumbs.tsx:68`, `item-navigation.tsx:49`, `item-list.tsx:68`), the scoring buttons
(`assessment.tsx:514,769`) and the scoring feedback (`assessment.tsx:570,825`) stay unknown elements. Their
attributes and markup are unchanged, so `digitaal.tsx:178` (finding `test-scoring-buttons` by tag) and the CSS for
`test-view` and `test-scoring-feedback` (`styles.css:216-225`) keep working. The JSX types of these tags come from
`@qti-components/extended/react` now, next to `@citolab/qti-components/react`. Import `bookmarkedItems` from
`@qti-components/extended`. The zoom and character-sheet entries below need the same import.
Evidence: read from the files named, not run

### Zoom: `<test-zoom-in>`, `<test-zoom-out>`, `<test-zoom-reset>` replace the own zoom pill (test plugin architecture)

Status: recommended; nothing breaks on upgrade
Members: `<test-zoom-in>`, `<test-zoom-out>`, `<test-zoom-reset>`, `zoomLevel`, `state.session.plugins.zoom`
Do: put the three buttons in the `ek-zoom-pill` instead of the own buttons (`assessment.tsx:697-720`),
drop the `zoom` state with `zoomIn` / `zoomOut` / `resetZoom` (`:149, 312-314`) and the
`style={{ zoom }}` on `<test-container>` (`:977`): the plugin sets `zoom` on each rendered
`qti-assessment-item` instead, so the container's padding and scrollbar stay at 100%.
`step="0.1" min="0.75"` on the out button and `max="1.75"` on the in button keep the limits. The
level is part of `state`, which you store, so it survives a reload. Replaces the workaround of
zooming the container from React state.
Evidence: read from `apps/examenkompas/src/lib/ui/components/examen/assessment.tsx:149,312-314,697-720,977`, not run

### Character sheet: `<test-character-sheet>` replaces `dep-symbol-picker` (test plugin architecture)

Status: recommended; nothing breaks on upgrade
Members: `<test-character-sheet>`, `::part(sheet)`, `::part(key)`
Do: put `<test-character-sheet characters="+ € è é ë ê ï ö à á § ±">` in the toolbar and drop
`dep-symbol-picker` (`dep-web-components/dep-symbol-picker.ts`, registered in
`dep-web-components/register.ts:3`; as far as read it is registered but not placed in
`assessment.tsx`). The plugin follows the focus itself (the last answer field of a rendered item that
had focus, through shadow roots), inserts at the caret, replacing a selection, and dispatches `change`
as well as `input`, so the interaction records the answer without the host's walk through
`shadowRoot.activeElement` (`dep-symbol-picker.ts:79-106`). It is disabled until a field had focus and
has no draggable window. Style it with `::part(sheet)` and `::part(key)` instead of the `buttoncolor`
/ `hovercolor` / `textcolor` attributes. Replaces the workaround of a host-side picker that finds the
active element itself.
Evidence: read from `apps/examenkompas/src/lib/ui/dep-web-components/dep-symbol-picker.ts:1-20,79-120,160-190`,
`register.ts:3`, not run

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
update behind).
The fields `initContext` passes (`assessment.tsx:453-467`) are built from React state on every
render, so none is ever taken away; roadmap 1 T2b moves them under `item.data`.
Evidence: read from qti-components source and `assessment.tsx`, not run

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

### Host fields arrive under `item.data`; `externalScored` comes from the item (roadmap 1, T2b)

Status: breaking (10.0); required for `externalScored`
Members: `initContext` (on `test-navigation`), `postLoadTransformCallback`, `computedContext` items,
`<test-scoring-feedback>`, `<test-scoring-buttons>`
Do: the fields passed through `initContext` (`assessment.tsx:453-467`) now arrive under `data` on
each item. `name`, `thumbnail`, `bookmarked`, `seqNr` and `domains` are not read back from the
context (`item-list.tsx`, `item-thumbs.tsx` and `item-navigation.tsx` read the host's own
`navItems`), so they need nothing.
`externalScored` no longer comes from `initContext`: both scoring plugins read `external-scored` on
the item's `SCORE` outcome declaration, as QTI puts it. To score an item by hand, set
`external-scored="human"` on its `SCORE` declaration in `applyQtiTransformations`
(`postLoadTransformCallback`, `assessment.tsx:217-228`); the item needs a `SCORE` declaration to
carry it. Three things change:

- The attribute is read when the item loads. `scoreTypes` changes during a session (`'manual'` when
  the candidate overrides a score, `digitaal.tsx:180, 319-335`; `'busy'` while the AI scores,
  `digitaal.tsx:386`), and the item XML cannot follow that. The feedback for those states ("Deze
  score heb je zelf toegekend") is then the host's to render from `scoreTypes`, not
  `<test-scoring-feedback>`'s.
- `externalScored: undefined` for `response-processing` items used to hide an `external-scored`
  the item XML declares; now the XML value shows.
- With `auto-score-items`, an item with the attribute is no longer scored on every answer change:
  auto-scoring skips externally scored items.
- `<test-scoring-buttons>` already followed the XML attribute; it now reads the same field as the
  feedback. `digitaal.tsx:210` reads the `SCORE` variable and keeps working.
  Evidence: read from qti-components source, `assessment.tsx`, `digitaal.tsx` and
  `lib/data/interfaces.ts` (`ScoreType`), not run

### `computedContext` is the tree of the test; the info text follows `infoItemCategory` (roadmap 1, T2d)

Status: recommended
Members: `computedContext`, `<test-scoring-feedback>` (`data-informational`), `configContext`
(`infoItemCategory`)
Do: nothing breaks: the app reads no `computedContext` and no stamp. `<test-scoring-feedback>`
(`assessment.tsx:570-578, 825-833`) shows `data-informational` for an item in the configured
info-item category; before, it looked for a `category` field only host data could set, so the text
never showed. To show it on the informational items, whose item-refs carry
`category="dep-informational"` (`assessment.tsx:375`), add
`infoItemCategory: 'dep-informational'` to `configContext`. Those items then also get no number
(`index: null`) in `computedContext`, which the app does not read (it numbers with its own `seqNr`).
Evidence: read from qti-components source and `apps/examenkompas/src/lib/ui/components/examen/assessment.tsx`, not run

### `src` on `qti-test`; `test-url` on `test-container` deprecated (roadmap 5 phase 2)

Status: recommended (deprecated alias until 11) — removed in 10.0, see “10.0 without the 9.x names” below
Members: `test-container` `test-url`
Do: move `test-url={testUrl}` from `<test-container>` (`assessment.tsx:975`) to
`<qti-test src={testUrl}>` (`assessment.tsx:448`). `test-url` keeps loading the test until 11, with
one console warning per container. When both are set, `src` wins.
Evidence: read from qti-components source and `assessment.tsx`, not run

### The test starts by itself: `state` may be a promise, `start-at`, `navigate` defaults to `item` (roadmap 5 phase 2)

Status: breaking (10.0); required
Members: `navigate` (now defaults to `item`), `state` (a promise too), `testContext` (assigning it
is deprecated), `navigateTo`
Do: `testConnected` (`assessment.tsx:280-291`) assigns `testContext` and then calls
`navigateTo('item', navItemId || items[0])`. From 10.0 the test, which leaves `navigate` unset
(`:448`), starts by itself on its first item first, so the candidate sees item 1 before the saved
one. Assign `qtiTest.state = stateFromContexts(testContext, { navItemRefId: testContext.navItemId })`
when the element is created (the context is fetched before mount, `examen.tsx:56`), and drop the
`navigateTo` calls in `testConnected`; the test opens the saved item or the first one itself.
Evidence: read from qti-components source and `assessment.tsx`, not run

### `testContext` is read only: assigning it is ignored (roadmap 1, T8d2)

Status: breaking (10.0); required
Members: `testContext` (assigning it is ignored, writing into it is lost), `state`,
`stateFromContexts`, `updateItemVariables`
Do:

- `testConnected` assigns the stored context (`assessment.tsx:282`); from 10.0 that restores nothing
  and logs a warning. Restore with `state`, as the entry above says.
- `digitaal.tsx` writes its own fields onto the items of `testRef.current.testContext`
  (`scoreType`, `aiSuggestion`, `aiReviewedResponseSignature`, `hasAssignedScore`, at `:401-409`,
  `:447-455` and `:542-544`). The test context is derived again after every change, so they are
  gone the next time the item changes, and `persistCurrentTestContext` (`:258-275`) no longer finds
  them; `aiSuggestion` has no fallback in the host state there. Keep these fields in the host's own
  state keyed by item identifier (next to the `scoreTypes` and `aiSuggestions` maps), or pass them
  as `itemData`, and save `qtiTest.state` with them instead of the whole context.
- `updateItemVariables` for the manual `SCORE` (`digitaal.tsx:241`) keeps working.

Evidence: read from qti-components source, `assessment.tsx` and `digitaal.tsx`, not run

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

### Options against QTI: `auto-score-items` and `reportValidityAfterScoring` deprecated (roadmap 5, phase 5)

Status: deprecated in 10.0 (both still work and warn once), removed in 11 — removed in 10.0, see “10.0 without the 9.x names” below
Members: `auto-score-items` and `configContext` on `test-navigation` (`reportValidityAfterScoring`,
`disableAfterIfMaxChoicesReached`)
Do: nothing yet. Then:

- `auto-score-items` (`assessment.tsx:450`) is the app's only scoring in the browser. It uses no
  `test-end-attempt` or `test-submit`, and the scorer view reads `SCORE` (`digitaal.tsx:208`).
  Scoring that follows the test part's `submission-mode` (roadmap 1, T6) replaces it. That phase's
  entry says what to change.
- `reportValidityAfterScoring: false` (`assessment.tsx:470`): drop it once on 10.0. From 10.0 validity
  messages show when an attempt ends (not at a part's hand-in, nor when the attempt closes the item); until 11 this key's `false` still keeps
  them back, so dropping it is what turns them on. `validation-display-mode="none"` hides them.
- This `configContext` is set on `<test-navigation>`, which consumes the config and does not provide
  it. The interactions read `qti-test`'s config, so `disableAfterIfMaxChoicesReached: true`
  (`:469`) probably never reaches them. Set it on `qti-test` (10.0: `disable-at-max-choices`).
  Evidence: read from qti-components source and `apps/examenkompas/src/lib/ui/components/examen/assessment.tsx`, not run

### A simultaneous part is a paper exam (roadmap 1, T6)

Status: behaviour change
Members: `auto-score-items`, `submit()` / `qc-test-submit`, `<test-end-attempt>`,
`<test-scoring-feedback>`, `qc-test-part-submitted` (new), `numAttempts` and `completionStatus` in `state`
Do: only if a test has a simultaneous part: call `submit()` when the candidate hands it in, and
read the scores from `state` as before. Then:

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

- `auto-score-items` (`assessment.tsx:450`) is the app's only scoring; in a simultaneous part the
  background scoring replaces it and the scorer view (`digitaal.tsx:208`) reads the same `SCORE`.

Evidence: from the library change; the host's test packages were not searched for simultaneous parts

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
Evidence: read from `assessment.tsx:1063-1071` (own CSS on the verdict badges), not run; check whether the host shows corrections at all

### `setOutcomes` replaces `updateOutcomeVariable` and `setOutcomeVariable` (roadmap 5, phase 6)

Status: recommended; nothing breaks (the old names stay as deprecated aliases for one major, and — removed in 10.0, see “10.0 without the 9.x names” below
`updateItemVariables` is not deprecated)
Members: `updateItemVariables`, `setOutcomes` (new, on `qti-test` and `qti-item`)
Do: nothing. The host uses neither `updateOutcomeVariable` nor `setOutcomeVariable` (searched). It
sets an item's `SCORE` by hand with `updateItemVariables` in `updateOutcomeValue`
(`digitaal.tsx:236-248`): `null` before the AI scores (`:285`), the AI's score after it (`:295`).
That call keeps working, since `updateItemVariables` also sets an item's `state`, which
`setOutcomes` does not cover (`host-api.md` → Deprecated names). Once the phase ships, the same
write can be `testRef.current.setOutcomes([{ identifier: 'SCORE', value: value || null }], identifier)`,
in the shape `qc-item-outcomes-changed` sends; optional.
Evidence: read from `apps/examenkompas/src/lib/ui/components/examen/digitaal.tsx`; the app searched
for `updateOutcomeVariable`, `setOutcomeVariable` and `updateItemVariables`, not run

### Delivery options are attributes; `test-navigation.configContext` reaches the items (roadmap 5, phase 6)

Status: behaviour change; deprecated — removed in 10.0, see “10.0 without the 9.x names” below
Members: `configContext` on `test-navigation` (`disableAfterIfMaxChoicesReached`, `reportValidityAfterScoring`)
Do: move the options to `qti-test`, as attributes or its `configContext`, and rename
`disableAfterIfMaxChoicesReached` to `disableAtMaxChoices`: `<qti-test disable-at-max-choices>`.
`test-navigation.configContext` (`assessment.tsx:468-471`) is now a deprecated alias of the test's
and warns once. Through it, `disableAfterIfMaxChoicesReached: true` now reaches the interactions,
which it did not before (phase 5 entry above): choice and drag-and-drop interactions disable their
remaining choices and targets at the maximum. Check that this is wanted; if not, drop the key.
Evidence: read from `apps/examenkompas/src/lib/ui/components/examen/assessment.tsx:460-472`, not run

### `itemData` on `qti-test` replaces `initContext`; `setOutcomes` ships (roadmap 5, phase 6)

Status: deprecated; recommended — removed in 10.0, see “10.0 without the 9.x names” below
Members: `initContext` (on `test-navigation`), `itemData` (new, on `qti-test`), `setOutcomes`
Do: move the `initContext={navItems.map(…)}` prop (`assessment.tsx:453`) from `<test-navigation>`
to `<qti-test>` as `itemData={…}`, the same array; `initContext` is now an alias of it and warns
once. The optional `setOutcomes` call in the entry above now works, also for an item that is not on
screen: its score goes into the test state.
Evidence: read from `apps/examenkompas/src/lib/ui/components/examen/assessment.tsx:448-456`, not run

### What you import is public; element classes as types (roadmap 5, phase 10)

Status: recommended; `TestContext` and `ItemContext` deprecated — removed in 10.0, see “10.0 without the 9.x names” below
Members: `QtiContentBody`, `QtiRubricBlock`, `TestContext`, `ItemContext` (root); `IQtiTest` (`/qti-test`); `CustomElements` (`/react`); `qtiTransformItem`, `transformItemApi`, `transformTestApi`
Do: nothing for 10.0. host-api.md now lists all of these, so they are not stripped from the
`.d.ts`. The element classes are public as types only. `TestContext` and `ItemContext` go with
`testContext` in 11: type the stored state as `QtiTestState` (the `testContext` entries above say
how to move to `state`).
Evidence: read from `apps/examenkompas/src/app/global.tsx:5`, `src/lib/data/interfaces.ts:6`,
`src/lib/ui/components/assessment-test-container.tsx:4`, `src/lib/ui/components/examen/digitaal.tsx:17`,
`assessment.tsx:53` and `src/lib/data/qti.ts`, not run

### `testContext` and `sessionContext` deprecated; `view` on `qti-test` (roadmap 5, phase 10)

Status: deprecated; `view` recommended — removed in 10.0, see “10.0 without the 9.x names” below
Members: `qtiTest.testContext` (read), `on-test-switch-view` / `cito-test-switch-view` (dispatched)
Do: nothing for 10.0. Before 11, read each item's variables for the navigation
(`assessment.tsx:325-345`) from `computedContext` or `qtiTest.state` instead of `testContext`, and
type stored data as `QtiTestState`. To switch the view, set `qtiTest.view = 'scorer'` instead of
dispatching the request (`assessment.tsx:266, 434`); the request keeps working, and sets `view`.
Listen for the view you set rather than for the request (`:204`).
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
`outcomeProcessing()`, `submit()`, `getOutcome()`, `state`), `setOutcomes` with `itemId`
Do: nothing, unless the host's items or tests build containers with `qti-multiple` or `qti-ordered`,
or set a `multiple` or `ordered` test outcome. A container argument now adds its values one by one
(`multiple(QUESTIONED, SUSPECT)` gives `TESS, TOM, BAKER`, not `"TESS,TOM", BAKER`), NULL arguments
are ignored and all-NULL gives NULL; a test's `qti-set-outcome-value` sets a container outcome
instead of appending to it. NULL set into a container outcome stays NULL instead of `[null]`.
Stored `state` from before keeps the old values until the item or test is processed again.
The manual `SCORE` (`updateItemVariables`, or `setOutcomes(…, identifier)`) is single, so it is not affected.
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

Status: breaking (10.0) for a host that does not call `submit()`, towards QTI
Members: item outcomes in `qti-test`'s `state` and `computedContext`, `qc-item-outcomes-changed`,
the test's outcomes, `qti-printed-variable`, `submit()` / `qc-test-submit`,
`QtiTestStateItem.pendingOutcomes` (new)
Do: call `submit()` when the candidate hands in, and read the scores from `state` after it, not before; keep storing `state` whole, its items' `pendingOutcomes` included. Without `submit()` every `SCORE` stays at its default.
In a part with `submission-mode="simultaneous"` the background scoring of "A simultaneous part is
a paper exam" above still runs on every answer change and on an item's first showing, but its
results are held until the part is submitted (QTI 3 info model §2.8.2): before `submit()` or
time-up, an item's outcomes (`SCORE`, feedback outcomes), a `qti-printed-variable` and the test's
outcomes keep their default values, and no `qc-item-outcomes-changed` is sent. The held outcomes
are kept per item in `state` under `pendingOutcomes`, so a part resumed from a saved `state` still
scores the items the candidate does not open again. `submit()` and time-up set them, with
`numAttempts` and `completionStatus`, and the test's outcome processing then runs on them. This
replaces "The saved `state` holds the scores at any moment" in the entry above.

- The scorer view (`digitaal.tsx:208`) reads `SCORE`; it sees the score only in a state saved
  after `submit()`.

Evidence: read from qti-components source and the entry above; the host's code was not searched again, not run

### Fields inherit the text size (roadmap 5 phase 10, tokens only)

Status: recommended; nothing breaks on upgrade
Members: `::part(textarea)`, `::part(input)`, `::part(select)` font rules
Do: set `font-size` on `qti-test` instead of on the parts. The text entry's and extended text's
field inherit the size around them, like the inline choice and the buttons. Hosts style with tokens
only (`plans/host-api-decisions.md` → Decided, 2026-12-10).
Evidence: read from `src/lib/ui/components/examen/info-texts.tsx:34-47` (PrototypesQTI checkout), not run

### Hosts style with tokens only; parts and states are internal (roadmap 5 phase 10)

Status: breaking in 10.0; supersedes the part and state advice in the entries above
Members: `::part(textarea)`, `::part(input)`, `::part(select)`, `::part(ch)`, `::part(cha)`,
`::part(drags)`, `:state(…)` on hottext and hotspot, `@layer qti-components` overrides
Do: style with tokens on `qti-test` (`plans/host-api.md` → Styling, decided 2026-12-10): the radio
colour is `--qc-color-primary` (there is no `--qc-color-selected`); field borders and fills
`--qc-color-border`, `--qc-color-base-100`; the control size `--qc-size-selector`; text size
`font-size`. The radio dot and the hover tint are tier-2 tokens still to build (CONTRACT §8). The
correct-answer gradient and the sticky columns are not a token matter: ask. Remove the
`@layer qti-components` overrides.
Evidence: read from `PrototypesQTI/examenkompas/apps/examenkompas/src/lib/ui/components/examen/`
(the host styling survey, 2026-12-10), not run

### The test plugins are in the umbrella: `@citolab/qti-components/extended`; one published manifest

Status: breaking (10.0 prerelease)
Members: the import `@qti-components/extended`, `@qti-components/extended/react`, `bookmarkedItems`
Do: import the plugins with `import '@citolab/qti-components/extended'` and `bookmarkedItems` from `@citolab/qti-components/extended`; drop `@qti-components/extended` as a dependency. The plugins' JSX types are in `@citolab/qti-components/react`.
Evidence: read from this file's entry "The test plugins moved", not run

### `disabled` on `<test-item-link>` (#569)

Status: new; nothing required
Members: `<test-item-link>` `disabled` (new)
Do: nothing. A host that limits which items the candidate may open from its own list sets
`disabled` on the link (`?disabled="{{ … }}"` in a stamp template): a click goes nowhere and the link
paints the disabled look of the other test controls. Every link now carries `role="button"` and
`aria-disabled` (a role the host sets itself is kept).
Evidence: read from qti-components source, not run against the host

### The transform callbacks are events (#601)

Status: recommended (the callbacks work until 11, and warn once)
Members: `qc-item-transform`, `qc-test-transform`; deprecated `postLoadTransformCallback`, `postLoadTestTransformCallback`
Do: in `assessment.tsx:241-243`, listen to both events instead, in the effect that adds the other
listeners. `transformQtiItem` builds a new document, so put it back with `parse()`, and set the path
after it, not in the builder (a path set twice breaks the images): `const { transformer, itemRef } = detail;
transformer.parse(transformQtiItem(transformer.xml(), '', false).xml()).path(processPath(itemRef.href || ''))`.
For the test: `transformer.fn(xml => …)` with the title removal of `transformQtAssessmentTest`.
Evidence: read from `assessment.tsx` and `lib/data/qti.ts:10-90`; replacing a document runs in `qti-test.transform.api.stories.ts`; the host not run

### `QtiTestStateItem` is `QtiItemState`, from `@qti-components/base` (roadmap 5, phase 8)

Status: breaking (type only)
Members: `QtiTestStateItem` (removed), `QtiItemState`
Do: where the host names the type of an item in `state.test.items`, import `QtiItemState` from
`@citolab/qti-components` (or `@qti-components/base`) instead. The shape is the same, plus an optional
`seed` that only a standalone `<qti-item>` fills; a stored state needs no change. No alias.
Evidence: read from the `QtiTestStateItem` entries above, not run

### 10.0 without the 9.x names (roadmap 5, phase 26 part A)

Status: breaking
Members: `testContext` / `TestContext` / `ItemContext`, `:state(correct-response)`, `test-url`,
`reportValidityAfterScoring`, `postLoadTransformCallback`, `postLoadTestTransformCallback`,
`initContext`, `disableAfterIfMaxChoicesReached`, `auto-score-items`, `::part(drags)`, `cito-*`
Do: The rows of `plans/host-api.md` → Removed in 10.0 are the whole map. Nothing below warns any more:
an old name is not sent, not handled, not read; a removed property is simply not there.

- `testContext` and `sessionContext` are gone from `qti-test`: reading gives `undefined`, and
  assigning sets a plain property that the test ignores. Persist and resume with `state`, read one item with
  `qtiTest.item(id)`. The types stay exported.
- `:state(correct-response)` (6) → `:state(answer-key)`; `::part(drags)` → `::part(bank)`.
- `test-url` → `src` on `qti-test`; `initContext` → `itemData` on `qti-test`.
- `reportValidityAfterScoring` is ignored; `disableAfterIfMaxChoicesReached` → `disableAtMaxChoices`;
  `auto-score-items` → nothing (scoring follows `submission-mode`).
- Both transform callbacks → `qc-item-transform` / `qc-test-transform` listeners.
- The three `cito-` names → their `qc-*` name.

Evidence: counted by searching the source (2026-12-18), not run

### An empty answer is valid unless the item sets a minimum

Status: a change in behaviour, towards QTI
Members: `valid` in `<test-stamp>` and `computedContext`, `isDefaultResponse`, `validate-responses`;
`qti-text-entry-interaction`, `qti-gap-match-interaction`, `qti-graphic-gap-match-interaction`,
`qti-associate-interaction`, `qti-match-interaction` (`qti-match-tabular`), `qti-upload-interaction`,
`qti-custom-interaction`, `qti-portable-custom-interaction`
Do: nothing in code. Where the player counts answered questions, an item with two questions of which one is answered now counts as answered with
`valid && !isDefaultResponse`; before, an empty text entry, gap match, associate or PCI kept `valid` false.
An answer that was given and emptied counts as not answered again. A tabular match
follows `max-associations`; the four matrix questions in qti-player's copy of the package set both limits, so
they keep asking for every row.
Evidence: read from qti-components source and `public/examenkompas` in qti-player; the host not run
