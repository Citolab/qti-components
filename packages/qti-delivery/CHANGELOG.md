# @qti-components/delivery

## 0.1.0-next.20

### Minor Changes

- [#631](https://github.com/Citolab/qti-components/pull/631) [`d4c0480`](https://github.com/Citolab/qti-components/commit/d4c04800183b63c95e4b77a848b404ac220f4290) Thanks [@herrKlein](https://github.com/herrKlein)! - Four item fields in `<test-stamp>` and `computedContext`, so a host keeps no list of its own: `changed` (an answer changed since the last ended attempt) and `graded` (an externally scored item got its `SCORE` through `setOutcomes`) are new and saved in `state`; `externalScored` and `completionStatus` were there and are now host API. `<test-scoring-buttons>` gives `graded` to its template. Next in a linear part and a time limit now also score an answer that was changed before the state was restored.

  Host notes: `plans/host-migration/kennisnet.md` and `plans/host-migration/qti-player.md` → "Four item fields replace the lists you keep".

## 0.1.0-next.19

### Minor Changes

- [#630](https://github.com/Citolab/qti-components/pull/630) [`981f569`](https://github.com/Citolab/qti-components/commit/981f56902db53b4cc2b2778dc4aebd7371a970fd) Thanks [@herrKlein](https://github.com/herrKlein)! - `submit()` closes the item sessions of an individual test part, as it already does for a simultaneous one (QTI 3 info model §2.2.1). Items never opened are closed too, no attempt ends (an answer changed since its last check stays unscored), the part is listed in `submittedParts` and `activeTestpart.submitted` is true, and `qc-test-part-submitted` is sent for it with the items that had an attempt. A host that calls `submit()` on an individual part and lets the candidate go on must stop doing that.

  Host notes: `plans/host-migration/kennisnet.md` → "submit() closes an individual part", `plans/host-migration/qti-player.md` → "submit() closes an individual part"; `plans/host-migration/peilinglezen.md` checked, no change.

## 0.1.0-next.18

### Minor Changes

- [#559](https://github.com/Citolab/qti-components/pull/559) [`647ade2`](https://github.com/Citolab/qti-components/commit/647ade280011aa37208df6be238b79030d0ed293) Thanks [@herrKlein](https://github.com/herrKlein)! - A simultaneous test part now records that it was handed in (issue [#558](https://github.com/Citolab/qti-components/issues/558)). `activeTestpart.submitted` in `<test-stamp>` (and `testParts[].submitted` in `computedContext`) is true once the part is submitted by `submit()` or by a time limit on the test or the part, and stays false in an individual part. The state keeps the parts handed in as `session.submittedParts` (optional; a state without it reads as none), so a resumed test still knows. `qc-test-part-submitted` is now sent for every whole-part hand-in, also with `items: []` when no item was opened; a second hand-in of the part sends nothing. Hosts that inferred the hand-in from `numAttempts` should read `activeTestpart.submitted`: [qti-player](../plans/host-migration/qti-player.md) ("A handed-in part is recorded"), recommended, nothing required. Decision: `plans/qti-decisions.md` Q-64.

## 0.1.0-next.17

### Minor Changes

- [#508](https://github.com/Citolab/qti-components/pull/508) [`29adfc9`](https://github.com/Citolab/qti-components/commit/29adfc997f30402918bc20554cf069c4383331f5) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` has `showSolution(show, itemId?)`: a closed item whose `show-solution` is true enters QTI's solution state on request, and leaves it with `showSolution(false)`; the state holds while the candidate goes to other items and back. Anything else is refused with a warning. `delivery` has `showItemSolution`, the lifecycle table's `beginSolution` and `endSolution` for one item session. What the interactions show in the solution state comes in a later change (roadmap 5 phase 18; qti-decisions.md Q-56).

## 0.1.0-next.16

### Minor Changes

- [#492](https://github.com/Citolab/qti-components/pull/492) [`8e9f455`](https://github.com/Citolab/qti-components/commit/8e9f455aff6536b1721e40c4fac1d0b741ba7baa) Thanks [@herrKlein](https://github.com/herrKlein)! - In a test part with `submission-mode="simultaneous"` the results of the background response processing are held until the part is submitted (QTI 3 info model §2.8.2): before `submit()` or time-up an item's outcomes, a `qti-printed-variable` and the test's outcomes keep their values, and no `qc-item-outcomes-changed` is sent. The held outcomes are kept per item in the state, `QtiTestStateItem.pendingOutcomes` and `ItemDeliveryState.pendingOutcomes` (new, optional), so a resumed part still scores the items not opened again; `submit()` and time-up apply them before `numAttempts`, `completionStatus` and the test's outcome processing. `qti-response-processing`'s `processResponse({ numAttempts, endsAttempt: false })` returns the outcomes instead of sending `qc-item-set-outcomes`. A host that reads scores from a saved state must save it after `submit()`. Host migration: the "A simultaneous part holds its scores until it is submitted" entries in [CitoTestUit](plans/host-migration/citotestuit.md), [Examenkompas](plans/host-migration/examenkompas.md), [Kennisnet](plans/host-migration/kennisnet.md), [PeilingLezen](plans/host-migration/peilinglezen.md) and [qti-player](plans/host-migration/qti-player.md). Decision: `plans/qti-decisions.md` Q-3.

## 0.1.0-next.15

### Minor Changes

- [#409](https://github.com/Citolab/qti-components/pull/409) [`c961f3a`](https://github.com/Citolab/qti-components/commit/c961f3a09677da7c2207bb7fd7fd772b428fd4b2) Thanks [@herrKlein](https://github.com/herrKlein)! - A `DeliveryState` holds the candidate's values (roadmap 1, T8d1): the test `outcomes`, and per item its `variables` as they are now (`{ identifier, type?, value }`, in the item's order, as `QtiTestState` keeps them), its `submitted` variables at the last submission (QTI 3 info model §7.47; null before the first), and its `interactionState` and `comment` when it has them. `createDeliveryState` starts them empty; `parseDeliveryState` checks them and refuses a state without them (0.x: the version stays 1, since nothing stores a `DeliveryState` yet). New exports: `DeliveryValue`, `DeliveryVariable`, `DeliveryOutcome`, `DeliveryVariableType` and `DELIVERY_VARIABLE_TYPES`. `qti-test` does not use them yet (T8d2).

## 0.1.0-next.14

### Minor Changes

- [#406](https://github.com/Citolab/qti-components/pull/406) [`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-test` measures the time spent under `qti-time-limits` (roadmap 1, T5b). A test with time limits saves a stopwatch for the test, each part and section entered, and each item (counting only while its session is interacting) in `state.session.timing`, folded in up to the moment `state` is read; it is saved when the page is hidden and every 10 seconds, which the new `timingSaveInterval` option changes (`0`: only when hidden), and the time the test was closed never counts after a restore. Time keeps running in a hidden tab unless the new `pauseWhenHidden` option is set (both in `ConfigContext`, `qti-test` only). A test without time limits saves no timing. `computedContext.time`, and `time` on each part, section and item, gives the time spent and left in seconds, whether it expired, and whether `min-time` is met (`ComputedTimeLimit` in `@qti-components/base`). The new `clock` property (`{ now(): number }`, the browser's monotonic clock by default) is where the time is read from; `syncedClock(serverNow)` from `@qti-components/delivery` keeps to a server's time. The delivery timing functions now take any record with the timing fields (`TimingState`, `StoredTiming`), so a runtime's own state works with them. Running out of time does not end anything yet (T5b2). Host migration: [kennisnet](../plans/host-migration/kennisnet.md), [citotestuit](../plans/host-migration/citotestuit.md), [peilinglezen](../plans/host-migration/peilinglezen.md), [examenkompas](../plans/host-migration/examenkompas.md), [qti-player](../plans/host-migration/qti-player.md), all "nothing required".

- [#406](https://github.com/Citolab/qti-components/pull/406) [`defe374`](https://github.com/Citolab/qti-components/commit/defe37405179a7af94f7baad968711fc1b7ffa53) Thanks [@herrKlein](https://github.com/herrKlein)! - When a `max-time` runs out without `allow-late-submission` (roadmap 1, T5b), `qti-test` ends what it limits through the item session lifecycle: the item on screen in an individual part is scored as it stands (once: not when it was scored already and its responses did not change), then every item session under the test, part, section or item-ref is closed and its item disabled, and `qc-test-time-up` (`{ scope, identifier }`, new) is sent once per limit, and again after a state whose time was up is restored. A closed item's `qc-test-end-attempt` is refused and its changes are not auto-scored. The test is not submitted: a host listens for the event, or places `<test-time-up>`. In `@qti-components/delivery`, `closedByTimeUp` and `timeUps` say which item instances and which levels a time-up ends, and `ItemSessionFacts.timeUp` closes a session (`followItemSession`, `endItemAttempt`) and seeds a restored one closed. New site page: qti-test → Time limits. Host migration: [kennisnet](../plans/host-migration/kennisnet.md), [citotestuit](../plans/host-migration/citotestuit.md), [peilinglezen](../plans/host-migration/peilinglezen.md), [examenkompas](../plans/host-migration/examenkompas.md), [qti-player](../plans/host-migration/qti-player.md), all "nothing required".

## 0.1.0-next.13

### Minor Changes

- [#405](https://github.com/Citolab/qti-components/pull/405) [`e382534`](https://github.com/Citolab/qti-components/commit/e382534e2eed087c3f3ef55ce66dfd4b6dbfa909) Thanks [@herrKlein](https://github.com/herrKlein)! - A test part with `submission-mode="simultaneous"` is a paper exam, as QTI 3 says (info model §2.8.2, §5.159; implementation guide §4.1; roadmap 1, T6):

  - Every item is scored in the background when it is first shown, and again on every response change, without ending the attempt: the item's outcomes follow the answer, `numAttempts` stays 0 and `completionStatus` is not set to `completed`, so a saved state holds the scores at any moment. An item whose `SCORE` is `external-scored` is left alone, as before. `auto-score-items` adds nothing there.
  - No feedback shows until the part is submitted (`rules.mayShowFeedback` is false); then `show-feedback` decides. `<test-scoring-feedback>` shows only `data-in-progress` until then.
  - Nothing ends an attempt before the part is submitted: `<test-end-attempt>` and `qti-end-attempt-interaction` are disabled, and `qc-test-end-attempt` is ignored with a warning. Items are not locked.
  - `submit()` / `qc-test-submit` submits the part first (`submitTestPart`): each item the candidate opened gets `numAttempts` 1, a non-adaptive one `completionStatus` `completed`, and is locked; an item never opened stays `not_attempted`. The new notification `qc-test-part-submitted` (`{ testPart, items }`) is sent per part, before the test's outcome processing.
  - Adaptive items are not compatible with a simultaneous part (§5.159); they run as a single attempt, without their loop.

  `@qti-components/delivery` (0.x): `hasAttemptsLeft` gives a simultaneous part one attempt, and `itemRules` shows no feedback there before the session is over. Host migration: "A simultaneous part is a paper exam (roadmap 1, T6)" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 0.1.0-next.12

### Minor Changes

- [#403](https://github.com/Citolab/qti-components/pull/403) [`2e1a163`](https://github.com/Citolab/qti-components/commit/2e1a163e16d049ecde28a1d53e30b3f33e2866c7) Thanks [@herrKlein](https://github.com/herrKlein)! - Sequencing between items follows QTI 3 implementation guide §4.5.3 and runs on the test model (roadmap 1, T8b). `@qti-components/delivery` gains `nextItem`, `firstItem` and `sequencingErrors` (with JSON vectors), and the test model gains each level's `preConditions`, `branchRules` and, on a section merged from a `qti-assessment-section-ref`, `fromSectionRef`; `qtiTransformTest` marks such a section `data-qc-section-ref`. Breaking: a test whose `qti-branch-rule` targets something QTI forbids (back, into another test part, a part rule to anything but a later part, or inside a referenced section from outside it; info model §2.8.3.2, §7.5; impl. guide §4.5.3) no longer loads. A test part's pre-conditions and branch rules now count when the candidate moves on to the next part, from the last item of a linear part or from anywhere in a nonlinear one, and on a fresh start. Host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md).

## 0.1.0-next.11

### Minor Changes

- [#401](https://github.com/Citolab/qti-components/pull/401) [`45b17a9`](https://github.com/Citolab/qti-components/commit/45b17a960810d5abc06df9e404eb9955e4cd650f) Thanks [@herrKlein](https://github.com/herrKlein)! - `submitTestPart` (experimental): submits a part with simultaneous submission as a whole, as QTI 3 says (info model §2.8.2, §2.9; implementation guide §4.1). Every item the candidate opened has its one and only attempt counted (its responses were already processed in the background while the part ran), an item never opened is closed with its NULL responses and counts no attempt, and every item session ends closed; the effects ask for outcome processing once. A part with individual submission is refused. JSON vectors in `part-submission.vectors.json`. Nothing calls it yet; `qti-test` submits simultaneous parts with it from roadmap 1 T6.

## 0.1.0-next.10

### Minor Changes

- [#395](https://github.com/Citolab/qti-components/pull/395) [`0dde6bb`](https://github.com/Citolab/qti-components/commit/0dde6bb99634a34098d9bdefad905895ad2a8821) Thanks [@herrKlein](https://github.com/herrKlein)! - The delivery package reads and measures time limits (roadmap 1, T5a). The test model reads `qti-time-limits` where the test, a test part, a section or an item-ref declares it (`timeLimits`, with `minTime` and `maxTime` in seconds or null, and `allowLateSubmission`), never inherited. A `DeliveryState` holds `timing` (a stopwatch for the test and for each part and section entered) and each item's `duration` (the time its session was `interacting`), in milliseconds from the injected clock: `spent` plus the start of the running stretch, so time is measured, never counted by a timer. `createDeliveryState` starts them stopped; `parseDeliveryState` refuses a state without them (0.x: the version stays 1, since nothing stores a `DeliveryState` yet). New pure functions: `followTiming` runs each stopwatch exactly when it should, `checkpointTiming` folds the running stretches in for storing, `resumeTiming` stops them where a stored state left off (the time a test was closed never counts), and `timeLimitRules` answers per level the time spent and left, whether it expired, whether time is up (without `allow-late-submission`) or the response is late (with it), and whether `min-time` is met, which is reported only. `qti-test` does not use them yet (T5b). The timing vectors cover all of it.

## 0.1.0-next.9

### Minor Changes

- [#388](https://github.com/Citolab/qti-components/pull/388) [`7dd6bb8`](https://github.com/Citolab/qti-components/commit/7dd6bb880d29e502315b26a4d4f4d6a5b66ae567) Thanks [@herrKlein](https://github.com/herrKlein)! - Each item in a `DeliveryState` carries its session (roadmap 1, T3d): `lifecycle` (one of `ITEM_LIFECYCLE_STATES`), `numAttempts` (the attempts ended so far) and `completionStatus` (one of the new `COMPLETION_STATUSES`). `createDeliveryState` starts every item `initial`, with no attempts and `not_attempted`; `parseDeliveryState` refuses an item without them or with a value QTI does not have (0.x: the version stays 1, since nothing stores a `DeliveryState` yet). The internal conversion from a version 1 `QtiTestState` derives each item's state from its attempts, session control and position. What a session may do (the can\* answers) stays derived (`itemRules`), never stored. The state vectors cover all of it.

## 0.1.0-next.8

### Minor Changes

- [#386](https://github.com/Citolab/qti-components/pull/386) [`bf60867`](https://github.com/Citolab/qti-components/commit/bf60867e121551d107d161b03f88ea4a3437ef4f) Thanks [@herrKlein](https://github.com/herrKlein)! - `allow-comment` is carried (roadmap 1, T3c): a host or plugin sends `qc-test-update-comment` `{ itemId, comment }` from inside `<test-navigation>` (`null` clears it); the comment is kept in the item's state, in `QtiTestState` (`test.items[].comment`, also read by `stateFromContexts`) and on the `computedContext` item (`comment`). It is refused, with a warning, unless the item's `allow-comment` allows it and its session is interacting: the new `rules.mayComment` (`itemRules` in `@qti-components/delivery`, with vectors). New spec stories show `validate-responses`, `allow-skipping="false"` and `allow-comment` in a test.

  Host migration: "The candidate's comment under `allow-comment`" (recommended) in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 0.1.0-next.7

### Minor Changes

- [#384](https://github.com/Citolab/qti-components/pull/384) [`05bb7d1`](https://github.com/Citolab/qti-components/commit/05bb7d1946a166210a9000d03e74da05fa19335c) Thanks [@herrKlein](https://github.com/herrKlein)! - Item session control follows QTI 3 only (roadmap 1, T3b2b). `<test-end-attempt>`, `<test-next>`, `<test-prev>`, `qti-feedback-*`, the attempts lock and the corrections overlay read each item's `rules` instead of working the rules out themselves; the score decides nothing:

  - `computedContext` items' `done` means the item session is over (attempts used, a completed adaptive item); a right answer with attempts left keeps End Attempt enabled.
  - Next in a linear part with individual submission ends the attempt the candidate did not end and leaves the item; it waits only while `allow-skipping="false"` has no answer or `validate-responses` an invalid one, and `navigateTo` is refused the same way (`qc-test-navigation-failed`, `details: { reason, itemId }`).
  - `allow-skipping="false"` refuses only a skipped item; an invalid answer is `validate-responses`'.
  - A completed adaptive item is locked; with `show-solution` the correct response shows once the attempts are used.
  - Feedback after the last attempt follows `show-feedback` from the item's session, without showing for a moment while the context catches up.

  `@qti-components/delivery` (0.x, breaking): `ItemSession` gains a required `adaptive`, so `followItemSession` re-seeds a session whose item turns out adaptive; the `follow` and `endAttempt` vectors carry it. Host migration: "Item session control follows QTI: no "optimal" stop, linear Next ends the attempt" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 0.1.0-next.6

### Minor Changes

- [#383](https://github.com/Citolab/qti-components/pull/383) [`86a7fcf`](https://github.com/Citolab/qti-components/commit/86a7fcfab4cb3b02a3eee1aaa976762e05dfa71e) Thanks [@herrKlein](https://github.com/herrKlein)! - Every item in `computedContext` carries `lifecycle`, its session's state in QTI's item session lifecycle, and `rules`, what the session may do now (`attemptsLeft`, `mayEndAttempt`, `maySubmit`, `maySkip`, `mayShowFeedback`, `mayBeginReview`, `mayBeginSolution`, …), following `qti-item-session-control` only. `test-navigation` moves each session through the lifecycle table as items come on screen, attempts end and the candidate moves on; host data never overrides either field. Nothing reads them yet: `done` and the attempts lock keep their rules (roadmap 1, T3b2a). `@qti-components/delivery` adds `followItemSession`, `endItemAttempt` and `seedItemLifecycle`, with vectors.

  Host migration: "Each item's `lifecycle` and `rules` in `computedContext`" (recommended) in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.

## 0.1.0-next.5

### Minor Changes

- [#380](https://github.com/Citolab/qti-components/pull/380) [`81ecfb4`](https://github.com/Citolab/qti-components/commit/81ecfb46116bb8a2e3d953c5a551ec773b0da029) Thanks [@herrKlein](https://github.com/herrKlein)! - `itemRules` and `navigationRules`: what one item session may do now (end its attempt, submit or skip, show feedback, enter review or solution) and whether the candidate may go to the next or previous item, answered from its lifecycle state, its session control and its responses, following QTI 3 (`qti-item-session-control`) only. Pure, with JSON vectors for other runtimes. Nothing in `qti-test` reads them yet (roadmap 1, T3b1).

## 0.1.0-next.4

### Minor Changes

- [#374](https://github.com/Citolab/qti-components/pull/374) [`d80ab69`](https://github.com/Citolab/qti-components/commit/d80ab6947413b95b0bc611db96e5ec0d76722c92) Thanks [@herrKlein](https://github.com/herrKlein)! - The item session lifecycle (QTI 3 info model §2.2.1) as a transition table (experimental): `ITEM_LIFECYCLE` with the six states QTI names plus `modalFeedback`, and QTI's events, a pure `transition(state, event, guards)` that refuses any transition the table does not list, and `itemLifecycleGuards` / `hasAttemptsLeft`, which read the guards from an item's session control, facts, test part and variables. Nothing calls it yet; `qti-test` follows it from roadmap 1 T3b.

- [#379](https://github.com/Citolab/qti-components/pull/379) [`4edd417`](https://github.com/Citolab/qti-components/commit/4edd417c9a72cdee5585062e6deefd8d9bf49ab6) Thanks [@herrKlein](https://github.com/herrKlein)! - `createDeliveryState({ order })` reads the rendered test's instance ids: a `with-replacement` clone listed as `item-3#2` keeps occurrence 2 wherever ordering put it, even before its original; a bare repeat still takes the next free occurrence, and an instance listed twice is refused with a `RangeError`. `parseItemInstanceId` is the inverse of `itemInstanceId`. The delivery-state vectors gain both cases.

  `QtiTestState` documents that a `with-replacement` clone is stored, navigated to and updated by its instance id (`item-3#2`), and a session with a clone resumes with each instance's own answer.

## 0.1.0-next.3

### Minor Changes

- [#377](https://github.com/Citolab/qti-components/pull/377) [`6613f9a`](https://github.com/Citolab/qti-components/commit/6613f9a89de9c89b0d42c4b03950a8b9e58f8d0f) Thanks [@herrKlein](https://github.com/herrKlein)! - `selectUnits(units, { select, withReplacement }, random)` picks which children of a section a `qti-selection` selects, as implementation guide §4.5.1 recommends: required ones always, the rest with an equal chance, clones (`with-replacement`) only once every child is in, authored order kept for ordering to shuffle later. A `select` QTI calls an error is refused with a `RangeError`. `selection.vectors.json` records the selections per seed, for a .NET port to run.

## 0.1.0-next.2

### Minor Changes

- [#371](https://github.com/Citolab/qti-components/pull/371) [`7bd2a63`](https://github.com/Citolab/qti-components/commit/7bd2a63bf8961431aaba82a3aeaf3b787a7d2e1d) Thanks [@herrKlein](https://github.com/herrKlein)! - `qtiTest.state` reports a value it cannot read with `qc-test-state-refused` (`{ message, state }`), sent once the test has loaded, instead of only a console warning; the test goes on without it (host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md)).

  `DeliveryState` (experimental) gets `order`, the item instances after selection and ordering, and `plugins`. `createDeliveryState` takes an `order`, and `parseDeliveryState` checks every field and refuses a state with a missing or mistyped one.

## 0.1.0-next.1

### Minor Changes

- [#367](https://github.com/Citolab/qti-components/pull/367) [`a21ff80`](https://github.com/Citolab/qti-components/commit/a21ff8027f0169abad74ef4dd4bc346f18035211) Thanks [@herrKlein](https://github.com/herrKlein)! - `readItemFacts(item)` in `@qti-components/delivery` reads what a `qti-assessment-item` says about itself from its XML (`adaptive`, `timeDependent`, `hasCorrectResponse`, `hasResponseProcessing`, `externalScored`, `label`, `title`, `identifier`), with no browser and no element registered. `qti-test` reads them when it fetches an item, and `computedContext` items carry them from there instead of from the rendered item on `qti-assessment-item-connected` (roadmap 1, T1c).

  Fix: a computed item's `externalScored` now has the `external-scored` value of the item's `SCORE` outcome declaration (`human` or `externalMachine`). It was always null, because the attribute was read as `externalScored`; `test-scoring-feedback` now shows the external-scoring texts for such items. A host's `itemData` still overrides it.

## 0.1.0-next.0

### Minor Changes

- [#358](https://github.com/Citolab/qti-components/pull/358) [`8df1bea`](https://github.com/Citolab/qti-components/commit/8df1beaa8b9833661cb91f5daa067101eb5c8f99) Thanks [@herrKlein](https://github.com/herrKlein)! - New, experimental package: `@qti-components/delivery`, the QTI 3 delivery engine with no browser globals, so the same code runs in the browser and on a Node server. This first release holds the seeded random and the fixed-aware shuffle (moved from `@qti-components/transformers`, with identical output), the versioned delivery state (`DeliveryState`), the command and effect types, an injected clock and the interface to response and outcome processing. Its API may change in any 0.x release.

- [#360](https://github.com/Citolab/qti-components/pull/360) [`f1718a8`](https://github.com/Citolab/qti-components/commit/f1718a843fafef1e339daa4ddac38d3338f1f34e) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/delivery` builds the test model from a `qti-assessment-test`'s markup: `buildTestModel` returns the test parts and, in document order, the nested sections and item-refs, with `qti-item-session-control` resolved per attribute, under Node (xmldom) and in the browser alike.

  `test-navigation` now builds `computedContext` from that model instead of querying the rendered test. Two behaviour changes for tests that nest sections or declare part of a `qti-item-session-control` below another one (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)):

  - A nested section is listed once in `computedContext.testParts[].sections`, with only its own item-refs, so every item appears once; item `index` follows the test's document order.
  - Session control inherits per attribute, as QTI 3 says: an item-ref that declares only `show-feedback` keeps its section's `max-attempts`, and a nested section inherits from its parent section.
