# PeilingLezen migration

Baseline: pinned to 7.1–7.14. Survey is imports only (2026-10-05): about 17 custom interactions on
`Interaction`, deep `/exports/*` imports, consumption of `testContext` / `computedContext`. Nothing
here was run, and the changes between 7.14 and 9.3.0 are not covered by this file.

## Unreleased after 9.3.0

### Nothing required

Status: none
Members: `testContext`, `computedContext`, `Interaction`
Do: no change from PR #225–#227. The consumed contexts are unchanged, and the session context
label change (`sessionContext`) does not affect components that consume it.

### Writing your own interaction on 9.x (documentation and stories only)

Status: upgrade facts, not a change; PeilingLezen is not a priority host
Members: subclass `Interaction` (~17 custom interactions), the deep `/exports/interaction.js` import
Do, when upgrading from 7.14:

- Import `Interaction` from `@citolab/qti-components/qti-base`. The `/exports/*` paths no longer
  exist.
- Add `get response()` and `set response(value)` to every subclass; they are abstract now, so a
  subclass without them does not compile.
- Delete the `@property() responseIdentifier` redeclaration. The base class binds it to the
  `response-identifier` attribute and a redeclaration drops that binding.
  Evidence: the `response` and `responseIdentifier` points checked in this repo (a subclass without
  `response` fails `tsc`; a redeclared property leaves `response-identifier` unset); the import path
  and the redeclaration read from `wielrennen-3.ts`. Which of these already applied between 7.14 and
  9.3.0 is not covered. Guide: Extending interactions.

### Interactions follow the item context (PR #228)

Status: behaviour change; the highest impact of the three for this host
Members: subclass `Interaction` (~17 custom interactions), `qti-register-feedback`
Do: check every custom interaction's `response` setter. The base class now calls it again when the
item's value changes to something the interaction did not publish itself, so a setter must be safe
to call with the same value (no re-render loops, no event dispatch that echoes back). Also:

- A `readonly` attribute set from the start now applies to them.
- The `qti-register-feedback` event is no longer sent; the surveyed imports do not use it.
  Evidence: imports surveyed only, not run

### Item validity is published by the item (PR #231)

Status: behaviour change; nothing required for the surveyed code
Members: `computedContext` (`ComputedItem.valid`)
Do: nothing if no component reads `valid`. One that does now gets a value that stays right after a
restore or after coming back to an answered item; before, it stayed `false` until the next update.
The navigation computed context no longer asks each loaded item to validate on every update.
Evidence: imports surveyed only, not run. `qti-navigation-bar.ts` consumes `computedContext` and does
not read `valid`.

### `state` is available after the upgrade (PR #225)

Status: recommended, once on 9.x
Do: PeilingLezen is a candidate first user of bookmarks and highlights in `state.session`
(`plans/host-api-decisions.md`, "Carried over from the host survey" and "Open decisions").

### Restored template values are kept (PR #226)

Status: behaviour change
Do: nothing unless a custom interaction relied on template values being redrawn on revisit.

### Public test events get the `cito-` prefix (public events)

Status: none required (old names are sent and handled until the next major)
Members: `qti-request-navigation`, `qti-test-loaded`
Do: nothing. If the host listens for `qti-request-navigation` to learn that the item changed, use
`cito-test-navigated` instead; it is sent only after the navigation succeeded and rendered.
Evidence: imports surveyed only, not run

### Public item events get the `cito-` prefix (public events)

Status: recommended; nothing breaks on upgrade (old names are sent and handled until the next major)
Members: `qti-interaction-changed`, `qti-outcome-changed`, `qti-assessment-item-connected`
Do: rename as you touch them: `cito-item-response-changed`, `cito-item-outcome-changed`,
`cito-item-rendered`. `detail` is unchanged. Listening for both names runs your handler twice;
pick one.

- `assessment-test.component.tsx:144-148` listens for the first two on the content window.
  `:162-` removes `qti-interaction-changed` but never `qti-outcome-changed`: fix that when renaming.
- `player/src/main.ts:107` and `:233` use `qti-assessment-item-connected` and an empty
  `qti-outcome-changed` handler.
  Evidence: read from `apps/leesvaardigheid/src` and `player/src`, not run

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

### Response processing publishes once; outcome events carry only the final values (feat/processing-as-backend)

Status: behaviour change; no API removed
Members: `qti-outcome-changed`
Do: nothing required. `qti-outcome-changed` and `cito-item-outcome-changed` stay, with the same `detail`
(`{ item, outcomeIdentifier, value }`). What changes is when they come: once per outcome after each
update, with the final value, after the item context is published. An end of attempt no longer sends
the reset to the defaults (SCORE 0, empty FEEDBACK) or a rule's in-between value first, so a handler
sees fewer events. `cito-item-outcomes-changed` is new: the same outcomes in one event
(`{ item, outcomes: [{ identifier, value }] }`).

- `apps/leesvaardigheid/src/app/components/assessment-test.component.tsx:148` listens for
  `qti-outcome-changed` and logs an `outcome-changed` action (`:101`) per outcome: the log gets one
  entry per outcome per attempt, without the reset entries it had before.
- `player/src/main.ts:233` has an empty `qti-outcome-changed` handler; it can go.
- `player/src/components/qti-assessment-item-ref.ts:39-42` reads `detail.outcomeIdentifier`; unchanged.
  Evidence: read from `apps/leesvaardigheid/src` and `player/src`, not run

### completionStatus follows QTI: no longer "answered" (feat/completion-status-qti)

Status: breaking
Members: `completionStatus` (item variables, test context, computed context)
Do: stop reading `completionStatus === 'completed'` as "the candidate answered". It is now `not_attempted`
until the item is shown, `unknown` while it is shown, and `completed` only after an attempt ended
(`processResponse()` or end attempt). For "answered", read `valid && !isDefaultResponse` of the item in the
computed context (or `itemContext.valid` on the item).

- `player/src/components/qti-navigation-bar.ts:103-107`: the "open" count (finishing allowed at 0)
  reads `completed`; count items that are not `valid && !isDefaultResponse` instead.
  Evidence: read from `player/src`, not run

### Public events renamed `qc-*`; the 7.x names are gone (feat/parts-states-vocabulary)

Status: breaking: the 7.x names this host listens to are no longer sent; `cito-*` still sent for one major — removed in 10.0, see “10.0 without the 9.x names” below
Members: `qti-test-loaded`, `qti-assessment-test-connected`, `qti-request-navigation`, `qti-interaction-changed`, `qti-outcome-changed`
Do: move every listener to its `qc-*` name in the same upgrade (same `detail`). Without it the player
silently stops working:

- `player/src/main.ts:110` `@qti-test-loaded` → `@qc-test-rendered`. This handler restores ranges,
  applies flags and sets the container visible; if it never runs the test stays invisible.
- `player/src/main.ts:129` `@qti-assessment-test-connected` → `@qc-test-loaded`. It sets
  `postLoadTransformCallback`; if it never runs items load untransformed.
- `player/src/main.ts:235` `@qti-request-navigation` → `@qc-test-navigated`. The handler cleans up
  after a navigation, so listen to the notification that it happened, not the request.
- `player/src/main.ts:233-234`: the empty `qti-outcome-changed` / `qti-interaction-changed`
  handlers can go.
- `apps/leesvaardigheid/.../assessment-test.component.tsx:143-149`: `qti-interaction-changed` →
  `qc-item-response-changed`, `qti-outcome-changed` → `qc-item-outcome-changed`; remove both in the
  cleanup (`:162-`, which forgets the outcome one today).
- Unchanged: `qti-assessment-item-connected` (`main.ts:107`) stays as internal plumbing (the public
  name is `qc-item-rendered`); `qti-test-connected` is internal and still sent; `qti-flag-item`,
  `qti-mark-item` and `qti-assessment-item-log-event` are the host's own.
  Evidence: read from `player/src/main.ts:104-245`, `assessment-test.component.tsx:140-165`, not run

### One vocabulary for parts and states (feat/parts-states-vocabulary)

Status: none of the names this PR renames are used; the 7.x names below were already gone in 9.x
Members: `::part(ch)`, `::part(slot)`, `::part(dropslot)`, `::part(correct-option)`, `[dragging=""]`
Do: the host's CSS targets 7.x parts (`ch`, `slot` on `qti-simple-choice`, `dropslot`,
`correct-option`) that 9.x no longer renders. When upgrading, rewrite them against qti-theme
`CONTRACT.md` §3, which lists every part and state. The cleanup in `main.ts:120-127, 238-245` queries
`qti-simple-associable-choice[dragging=""]`; on 9.x a chip in flight carries `:state(lifted)` and no
attribute, so check whether the cleanup is still needed at all.
Evidence: read from `apps/leesvaardigheid/src/app/components/item.css:50-139`, `player/src/components/opzoekvragen/*.ts`, `player/src/main.ts`, not run

### Theme inputs are `--qc-*`; `--qti-*` is internal (feat/parts-states-vocabulary)

Status: recommended; nothing breaks
Members: `--qti-primary`, `--qti-primary-light`, `--qti-padding-md`, `--qti-bg-active`, `--qti-border-active`, `--qti-bg`
Do: `player/src/index.css:5-9, 203-207` sets `--qti-*` tokens. They are internal (CONTRACT §11) and
may change in a minor; `--qti-primary`, `--qti-bg`, `--qti-bg-active` and `--qti-border-active`
still exist, `--qti-primary-light` and `--qti-padding-md` do nothing. Set `--qc-color-primary` on
`:root` instead of `--qti-primary` (the tints follow from it), and put part or state CSS in
`test-container`'s `<template><style>` rather than overriding internal tokens.
Evidence: read from `player/src/index.css`, `apps/admin/src/app/components/qti-item.css:30`, not run

### Validity messages are timed like a native form (feat/parts-states-vocabulary)

Status: behaviour change; nothing required if `validate()` has no side effects
Members: subclass `Interaction` (16 custom interactions override `validate()`), `configContext` (`reportValidityAfterScoring: false`)
Do: the base class now calls `validate()` right after the first render and again two frames later,
not only on a change, so it must be safe to call before any answer and must not dispatch or
re-render (`museum-1.ts:105` returns `!!this.selectedBus`, which is fine). A subclass that only
returns a boolean sets no form validity, so its messages and `ComputedItem.valid` behave as before.
`reportValidity()` takes an optional `{ trigger: 'change' | 'submit' }`; without one it is a submit.
For the built-in interactions a too-few message now shows only after a submit or end attempt.
Evidence: read from `player/src/components/opzoekvragen/*.ts` (16 files), `main.ts:288, 324`, not run

### The test plugins moved to `@qti-components/extended` (feat/extended)

Status: breaking only if the player shows `<test-scoring-buttons>` or `<test-view-toggle>`
Members: `<test-scoring-buttons>`, `<test-view-toggle>` (and the other test plugins)
Do: `apps/leesvaardigheid/src/styles.scss:60,88` styles both tags, but no markup with them was found in the host
source; the built player in `public/player/` may render them. If the player does, add `@qti-components/extended`
next to `@citolab/qti-components` in `player/` and `import '@qti-components/extended';` once in `player/src/main.ts`.
The tags and their parts are unchanged, so the SCSS keeps working.
Evidence: searched the host source for the tags, not run; the compiled player was not read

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
Evidence: searched the host source for the four names: no reads; the compiled player was not read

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
This host sets no `initContext` (searched); `qti-navigation-bar.ts` reads the context and does
not read `maxScore`.
Evidence: read from qti-components source; the host source searched for `initContext`, not run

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

Status: breaking (10.0); nothing required
Members: `initContext` (on `test-navigation`), `computedContext` items
Do: nothing. This host sets no `initContext` (searched), and `qti-navigation-bar.ts` reads only
computed fields; fields of a restored `testContext` beyond an item context's own (`variables`,
`state`, `readonly`, `disabled`) no longer reach the items.
Evidence: read from qti-components source; the host source searched for `initContext`, not run

### `computedContext` is the tree of the test (roadmap 1, T2d)

Status: breaking (10.0); required
Members: `computedContext` (`testParts[].sections`, `ComputedItem`), `itemsInOrder`,
`sectionsInOrder` (new)
Do: `qti-navigation-bar.ts` reads `section.items`, which is gone: a section's item-refs and
subsections are in `section.content`, in document order, each with `kind: 'item'` or
`kind: 'section'`. `testParts[0].sections` still lists the top-level sections, so for a test with one
level of sections replace `section.items` (`:111`, `:138-139`) with
`section.content.filter(node => node.kind === 'item')`; for nested sections use
`sectionsInOrder(testPart)` and `itemsInOrder(testPart)` from `@citolab/qti-components`. The
section `identifier` sent for section navigation (`:56`) and the item `identifier` and
`completionStatus` (`:95-104`, `:140`) stay as they are, for every item that is not a
`with-replacement` clone: a clone's `identifier` is the item-ref it copies (`item-3`), and what the
test names it by (`testContext.items`, navigation) is its `instance` (`item-3#2`).
Evidence: read from qti-components source and `player/src/components/qti-navigation-bar.ts`, not run

### `src` on `qti-test`; `test-url` on `test-container` deprecated (roadmap 5 phase 2)

Status: recommended (deprecated alias until 11) — removed in 10.0, see “10.0 without the 9.x names” below
Members: `test-container` `test-url`
Do: set the URL on the test instead of the container: `<qti-test src=${testURL}>` in place of
`test-url=${testURL}` on `<test-container>` (`player/src/main.ts:326`). `test-url` keeps loading the
test until 11, with one console warning per container. When both are set, `src` wins.
Evidence: read from qti-components source and `player/src/main.ts`, not run

### The test starts by itself: `state` may be a promise, `start-at`, `navigate` defaults to `item` (roadmap 5 phase 2)

Status: recommended
Members: `state` (a promise too), `testContext` (assigning it is deprecated)
Do: nothing is required: `navigate="section"` is set (`main.ts:104`), so the test starts on its
first section as it did. The `testContext` that arrives by `postMessage` is applied when both it and
the test are there (`applyTestContextIfReady`, `main.ts:46-58`). Assigning
`player.state = stateFromContexts(testContext)` when the message arrives does the same with no
readiness check, before or after the test loads; with the saved `navSectionId` the test reopens the
candidate's section.
Evidence: read from qti-components source and `player/src/main.ts`, not run (this host is on 7.x)

### `testContext` is read only: assigning it is ignored (roadmap 1, T8d2)

Status: breaking (10.0); required
Members: `testContext` (assigning it is ignored), `state`, `stateFromContexts`
Do: `applyTestContextIfReady` assigns the context that arrives by `postMessage`
(`player/src/main.ts:55`); from 10.0 that restores nothing and logs a warning. Assign
`player.state = stateFromContexts(testContext)` when the message arrives, as the entry above says;
then the readiness check can go. `qti-player.ts:34-37` reacts in `updated()` to the context it
consumes, which still changes after a restore through `state`.
Evidence: read from qti-components source and `player/src/main.ts`, not run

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
Members: `auto-score-items` and `configContext` on `test-navigation` and `test-container`
(`reportValidityAfterScoring`)
Do: nothing yet. Then:

- `auto-score-items` (`player/src/main.ts:289`) is the player's only scoring in the browser.
  Scoring that follows the test part's `submission-mode` (roadmap 1, T6) replaces it. That phase's
  entry says what to change. The transform that puts `SCORE = 0` first in every item's response
  processing (`main.ts:141-156`, "fix for just summing the score") exists because each answer
  change ran processing again. Check whether it is still needed once scoring runs per attempt.
- `reportValidityAfterScoring: false` (`main.ts:288, 324`): drop it once on 10.0. From 10.0 validity
  messages show when an attempt ends (not at a part's hand-in, nor when the attempt closes the item); until 11 this key's `false` still keeps
  them back, so dropping it is what turns them on. `validation-display-mode="none"` hides them.
  `test-container` has no config property at all, so the one at `:324` does nothing.
  Evidence: read from qti-components source and `player/src/main.ts`, not run (this host is on 7.x)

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

### `setOutcomes` replaces `updateOutcomeVariable` and `setOutcomeVariable` (roadmap 5, phase 6)

Status: deprecated; nothing breaks (the old names stay as aliases for one major) — removed in 10.0, see “10.0 without the 9.x names” below
Members: `updateOutcomeVariable` on the item element, `setOutcomes` (new)
Do: on upgrade, replace `assessmentItem.updateOutcomeVariable('STEP', subItemChoice.value)`
(`player/src/utils/viewActions.ts:92`) with
`assessmentItem.setOutcomes([{ identifier: 'STEP', value: subItemChoice.value }])`. The old call
keeps working for one major, with a warning in development. The host does not call
`setOutcomeVariable` or `updateItemVariables` (searched).
Evidence: read from `player/src/utils/viewActions.ts:86-93`, not run (this host is on 7.x)

### Delivery options are attributes; `test-navigation.configContext` is an alias (roadmap 5, phase 6)

Status: deprecated — removed in 10.0, see “10.0 without the 9.x names” below
Members: `configContext` on `test-navigation` and `test-container` (`reportValidityAfterScoring`)
Do: drop both on 10.0 (the phase 5 entry above). `test-navigation.configContext` (`main.ts:288`)
is now a deprecated alias of `qti-test`'s and warns once; options belong on `qti-test`, as
attributes. `test-container` still has no config property, so `:324` does nothing.
Evidence: read from `player/src/main.ts:284-290, 324`, not run (this host is on 7.x)

### `setOutcomes` ships (roadmap 5, phase 6)

Status: deprecated — removed in 10.0, see “10.0 without the 9.x names” below
Members: `updateOutcomeVariable` on the item element, `setOutcomes`
Do: the `setOutcomes` entry above applies now: `updateOutcomeVariable` (`viewActions.ts:92`) warns
once in development. This host sets no `initContext` (searched).
Evidence: read from `player/src/utils/viewActions.ts:86-93`, not run (this host is on 7.x)

### Subclassing `qti-test` and deep imports are not supported (roadmap 5, phase 10)

Status: breaking (unsupported use)
Members: `QtiTest` (subclassed), `@citolab/qti-components/dist/exports/item.context`, `testContext` and `computedContext` consumed in a component
Do: `QtiPlayer extends QtiTest` is not supported from 10.0. Place a `<qti-test>` and drive it through
its properties, methods and events, as host-api.md describes. Import `ItemContext` from the package
root (`@citolab/qti-components`), not from `dist/`: the umbrella's exports map has no `dist/` path. The
navigation bar reads `computedContext`, which a plugin may do. Reading `testContext` is deprecated
(entries above). `QtiAssessmentStimulusRef`, `QtiChoiceInteraction`, `ComputedContext`,
`ManifestInfo`, `getManifestInfo` and `transformItemApi` stay public (host-api.md → Types and
helpers).
Evidence: read from `player/src/components/qti-player.ts:4-10`, `player/src/components/qti-navigation-bar.ts:5-37`,
`player/src/main.ts:8-22`, `player/src/utils/viewActions.ts:4` and `apps/functions/src/console.ts:38-39`, not run

### `testContext` and `sessionContext` deprecated; `view` on `qti-test` (roadmap 5, phase 10)

Status: deprecated — removed in 10.0, see “10.0 without the 9.x names” below
Members: `testContext` consumed in a component, `SessionContext`
Do: nothing more than the entry above: consuming `testContext` is unsupported from 10.0, and the
context goes in 11. The navigation bar's `computedContext` keeps its name.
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
`outcomeProcessing()`, `submit()`, `getOutcome()`, `state`), `setOutcomes` and `updateOutcomeVariable` on the item
Do: nothing, unless the host's items or tests build containers with `qti-multiple` or `qti-ordered`,
or set a `multiple` or `ordered` test outcome. A container argument now adds its values one by one
(`multiple(QUESTIONED, SUSPECT)` gives `TESS, TOM, BAKER`, not `"TESS,TOM", BAKER`), NULL arguments
are ignored and all-NULL gives NULL; a test's `qti-set-outcome-value` sets a container outcome
instead of appending to it. NULL set into a container outcome stays NULL instead of `[null]`, also from `setOutcomes` and the deprecated `updateOutcomeVariable` on the item.
Stored `state` from before keeps the old values until the item or test is processed again.
If `STEP` (`viewActions.ts:92`) is a container outcome, setting it to NULL now leaves it NULL.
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
Evidence: read from qti-components source; the host was surveyed by imports only, not run

### No public promise (roadmap 5 phase 10)

Status: informational; nothing here is promised from 10.0
Members: the old part names (`ch`, `slot`, `dropslot`, `correct-option`), `[dragging]`,
`<test-view-toggle>`
Do: nothing is guaranteed for Peilinglezen (`plans/host-api-decisions.md` → Decided, "As private as
possible"). It may use what the four hosts use (`plans/host-api.md`), but parts, states and
attributes on our elements are internal and may change in any release.
Evidence: decision, 2026-12-10

### The test plugins are in the umbrella: `@citolab/qti-components/extended`; one published manifest

Status: none unless the player uses a plugin
Members: the import `@qti-components/extended`
Do: if `player/` imports `@qti-components/extended`, import `@citolab/qti-components/extended` instead and drop the dependency.
Evidence: read from this file's entry "The test plugins moved", not run

### The transform callbacks are events (#601)

Status: recommended (the callbacks work until 11, and warn once)
Members: `qc-item-transform`, `qc-test-transform`; deprecated `postLoadTransformCallback`, `postLoadTestTransformCallback`
Do: in `player/src/main.ts:132`, the callback does `transformer.parse(transformer.xml()).fn(…)`. In a
`qc-item-transform` listener, call `detail.transformer.fn(…)` without the `parse()`: the XML is already
parsed, and `parse()` forgets the item's folder. Add the listener once, before the test loads.
Evidence: read from `player/src/main.ts`, not run

### `QtiTestStateItem` is `QtiItemState`, from `@qti-components/base` (roadmap 5, phase 8)

Status: breaking (type only)
Members: `QtiTestStateItem` (removed), `QtiItemState`
Do: where the host names the type of an item in `state.test.items`, import `QtiItemState` from
`@citolab/qti-components` (or `@qti-components/base`) instead. The shape is the same, plus an optional
`seed` that only a standalone `<qti-item>` fills; a stored state needs no change. No alias.
Evidence: read from the `QtiTestStateItem` entries above, not run

### 10.0 without the 9.x names (roadmap 5, phase 26 part A)

Status: breaking
Members: `testContext` / `TestContext` / `ItemContext` / `sessionContext`, `computedContext` on
`qti-item`, `testURL` / `test-url`, `reportValidityAfterScoring`, `postLoadTransformCallback`,
`updateOutcomeVariable`, `auto-score-items`
Do: The rows of `plans/host-api.md` → Removed in 10.0 are the whole map. Nothing below warns any more:
an old name is not sent, not handled, not read; a removed property is simply not there.

- `testContext` and `sessionContext` are gone from `qti-test`: reading gives `undefined`, and
  assigning sets a plain property that the test ignores. Persist and resume with `state`, read one item with
  `qtiTest.item(id)`. The types stay exported.
- `computedContext` on `qti-item` (10) is internal; read `state` and the item events.
- `testURL` / `test-url` → `src` on `qti-test`.
- `updateOutcomeVariable(id, value)` → `setOutcomes([{ identifier: id, value }])`.
- `postLoadTransformCallback` (2) → a `qc-item-transform` listener.
- `reportValidityAfterScoring` is ignored; `auto-score-items` → nothing.

Evidence: counted by searching the imports and source (2026-12-18), not run

### An empty answer is valid unless the item sets a minimum

Status: a change in behaviour, towards QTI
Members: `valid` in `<test-stamp>` and `computedContext`, `isDefaultResponse`, `validate-responses`;
`qti-text-entry-interaction`, `qti-gap-match-interaction`, `qti-graphic-gap-match-interaction`,
`qti-associate-interaction`, `qti-match-interaction` (`qti-match-tabular`), `qti-upload-interaction`,
`qti-custom-interaction`, `qti-portable-custom-interaction`
Do: nothing for the 16 custom interactions: they have their own `validate()`. Where the player
counts answered questions, an item with two questions of which one is answered now counts as answered with
`valid && !isDefaultResponse`; before, an empty text entry, gap match, associate or PCI kept `valid` false.
An answer that was given and emptied counts as not answered again. To refuse an empty item use `allow-skipping="false"`.
Evidence: read from the PrototypesQTI checkout, not run

## Open

- Deep `/exports/*` imports are internal. Documented entry points for `Interaction` and the
  contexts are planned; until then every upgrade may break them.
- Survey the 7.14 → 9.x gap in depth before upgrading.

### `submit()` closes an individual part (Q-60, 2026-12-22)

Status: no change: the part is simultaneous (`public/peilinglezen/AssessmentTest.xml` in qti-player, `submission-mode="simultaneous"`)
Members: `submit()` / `<test-submit>`, `qc-test-part-submitted`
Do: nothing. A hand-in of a simultaneous part behaves as before. Check the Peilinglezen player's own part
mode if it differs from the qti-player package.
Evidence: read from the qti-player package and the qti-components source, not run
