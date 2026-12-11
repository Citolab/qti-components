# Roadmap 1: QTI test navigation

The first sub-roadmap (see [ROADMAP.md](ROADMAP.md)): moving through a `qti-assessment-test` as
QTI 3 says, in full: navigation and submission mode, item session control, the processing order
between items, test-part boundaries, selection, ordering and time limits. It is built first;
roadmap 2, the CitoTestUit server pilot, and roadmap 3, pure processing, start when it is done. Each phase is its own PR or PRs into `next`; the rules in
[ROADMAP.md](ROADMAP.md) → "In every phase" apply.

The rules live in a new package, `@qti-components/delivery` (QTI's "delivery engine"): the test
model, the item session lifecycle, sequencing and the delivery state, with no Lit, no globals of the
browser and no custom elements, so the same code can later run on a Node server (decided
2026-10-30, "keep the door open"). `test-navigation` stays the element that provides
`computedContext`, now by calling `delivery`; `<test-stamp>` stays and renders from it. Building
the model, combining the context and the rules are kept apart; loading is untouched.

State has one home, `DeliveryState`; every context is an input from the host or a view derived
from it ([delivery-state.md](delivery-state.md)). Each phase below moves its share of the state
there.

## Dependencies

```mermaid
graph LR
  PG[G1 One rulebook] --> PT0[T0 The delivery package]
  PT0 --> PT1[T1 Test model from the XML]
  PT1 --> PT2[T2 One computed context]
  PT1 --> PT3[T3 Item session lifecycle]
  PT1 --> PT4[T4 Selection and ordering]
  PT3 --> PT5[T5 Time limits]
  PT3 --> PT6[T6 Submission-mode scoring]
  PT3 --> PT8[T8 Processing order between items]
  PT8 --> PT7[T7 Test-part boundaries]
  PT8 --> PT9[T9 Built-in duration variables]
  PT8 --> QSeq{{"QTI: sequencing between items"}}
  PT7 --> QBound{{"QTI: test-part boundaries"}}
  PT3 --> QNav{{"QTI: linear and nonlinear"}}
  PT3 --> QInd{{"QTI: individual submission"}}
  PT3 --> QSc{{"QTI: all item session control"}}
  PT6 --> QSim{{"QTI: simultaneous submission"}}
  PT4 --> QSel{{"QTI: selection"}}
  PT5 --> QTime{{"QTI: time limits"}}
  QNav --> QPart{{"QTI: the whole test part"}}
  QInd --> QPart
  QSc --> QPart
  QSim --> QPart
  QSel --> QPart
  QTime --> QPart
  QSeq --> QPart
  QBound --> QPart
  classDef qti stroke-dasharray: 4 3
  class QNav,QInd,QSc,QSim,QSel,QTime,QSeq,QBound,QPart qti
```

The hexagons are not phases: they mark when a QTI test feature is complete (see QTI test support).

T0–T6 and T8 ship in 10.0; T7 (test-part boundaries) and T9 (the built-in `duration` variables)
follow in 10.x minors, and until then the support matrix lists multi-part tests and `duration` as
partial (narrowed 2026-12-04, T9 moved 2026-12-04; ROADMAP.md → Releases).
The day-one hosts use one test part.

Critical path: G1 → T0 → T1 → T3 → T8 → T7. Side by side, in separate worktrees: T2, T3 and T4 after
T1; T5, T6 and T8 after T3; T7 and T9 after T8.

## Status

| #   | Phase                                  | Needs | Status |
| --- | -------------------------------------- | ----- | ------ |
| T0  | The delivery package                   | G1    | done   |
| T1  | The test model from the XML            | T0    | done   |
| T2  | One computed context                   | T1    | done   |
| T3  | The item session lifecycle             | T1    | done   |
| T4  | `qti-selection` and ordering           | T1    | done   |
| T5  | `qti-time-limits`                      | T3    | done   |
| T6  | Scoring that follows `submission-mode` | T3    | done   |
| T7  | Test-part boundaries                   | T8    | todo   |
| T8  | The processing order between items     | T3    | done   |
| T9  | The built-in `duration` variables      | T8    | todo   |

## QTI test support

What a test part supports from QTI 3, today and after which phase. Today is read from source on
2026-10-30, not run against the conformance suite.

| QTI                                                                                                | Today                                                                      | Complete after |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------- |
| `navigation-mode` linear / nonlinear                                                               | works, from the test part only                                             | T3             |
| `submission-mode` individual                                                                       | attempts, end attempt, Next, feedback and the lock read each item `rules`. | T3             |
| `submission-mode` simultaneous                                                                     | a paper exam: scored in the background, submitted with `submit()`          | T6             |
| `qti-item-session-control` cascade (part → sections → ref)                                         | works: per attribute, nested sections inherit from their parent section    | T1             |
| `max-attempts`                                                                                     | works: the attempts lock, never the score; spec stories                    | T3             |
| `show-feedback`                                                                                    | works (`qti-feedback`)                                                     | T3             |
| `show-solution`                                                                                    | works in the corrections package, once the attempts are used               | T3             |
| `allow-skipping`                                                                                   | End Attempt and Next check it (`rules.maySubmit`)                          | T3             |
| `allow-review`                                                                                     | reported (`rules.mayBeginReview`); what a closed item shows is T7          | T7             |
| `validate-responses`                                                                               | End Attempt and Next check it; a spec story                                | T3 (T3c)       |
| `allow-comment`                                                                                    | carried: `qc-test-update-comment`, kept in the state; a spec story         | T3 (T3c)       |
| Test outcome processing after every submission (§2.9)                                              | runs only on `submit()` and for `getTestFeedback()`                        | T8             |
| Order on leaving an item: RP, OP, branch rules, pre-conditions, template processing (impl. §4.5.3) | branch rules and pre-conditions read stale test outcomes                   | T8             |
| `qti-pre-condition`, `qti-branch-rule` on items and sections                                       | work in linear parts, the next item in line only                           | T8             |
| `qti-pre-condition`, `qti-branch-rule` on test parts (always considered)                           | only when the current part is linear                                       | T8             |
| Test parts in order, no return to an earlier part                                                  | item-refs are one flat list across parts                                   | T7             |
| Unsubmitted responses at the end of a nonlinear individual part                                    | not signalled                                                              | T7             |
| `qti-test-feedback` on a test part (`atEnd` of the part)                                           | `getTestFeedback()` knows the whole test only                              | T7             |
| `qti-ordering`                                                                                     | works (impl. guide §4.5.2)                                                 | T4             |
| `qti-selection`                                                                                    | works (impl. guide §4.5.1); `Q01.2.SCORE` lookups are T8                   | T4             |
| `qti-time-limits`                                                                                  | works (T5); `duration` as a variable is T9 (10.x)                          | T5             |
| `qti-adaptive-selection` (CAT)                                                                     | not supported                                                              | roadmap 4      |

This roadmap is done when every row up to adaptive selection is complete: the whole test part is QTI.

## Conformance per phase

The 1EdTech suite's test-level delivery criteria
([qti3.0](https://github.com/1EdTech/qti-conformance/tree/master/qti3.0), read 2026-11-02), and the
phase that turns each into a passing story under `apps/e2e/src/stories/conformance/`. A phase copies
its fixture from the suite unmodified into `public/assets/qti-conformance/` and replaces the
placeholder in the `*.todo.stories.ts` with a story whose play function asserts the criterion.

| Criterion                    | Delivery must                                               | Today      | Phase  |
| ---------------------------- | ----------------------------------------------------------- | ---------- | ------ |
| T4-L1-D1/D2, T7-L1-D1/D2     | test → part → section → item, linear and individual         | passes     | kept   |
| T14-L1-D1                    | restore responses after the session is discontinued         | passes     | T1     |
| T12-L2-D1                    | 8 items in 3 sections                                       | passes     | T1     |
| S9-L2-D1                     | a section from `qti-assessment-section-ref`                 | passes     | T1     |
| S4-L2-D11, S4-L2-D12         | a nonlinear part; both sections visible                     | passes     | T1     |
| Elective T4 (no IDs)         | items 1–3 nonlinear, 4–6 linear: one mode per part          | modes pass | T1, T7 |
| Elective T7 (no IDs)         | nested sections taken in a fixed order                      | passes     | T1     |
| S1-L2-D1, S1-L2-D2           | `allow-skipping` per section, true and false                | passes     | T3     |
| T5-L2-D1                     | unlimited attempts set on the test part                     | passes     | T3     |
| S3-L2-D1, S3-L2-D2, S4-L2-D1 | select 2 of 3 (with and without a required item), reshuffle | passes     | T4     |
| T2-L2-D1                     | a 60-second test limit, the time remaining shown            | passes     | T5     |

Elective T4 and T7 are QTI 2.2 samples: if their files are not QTI 3, the phase writes its own story
under `conformance/spec/` instead. Elective S3/S4 and T6 have no criteria yet. S5 (rubric blocks in
sections) is rendering, not navigation, and stays outside this roadmap.

The suite does not cover branch rules and pre-conditions, simultaneous submission, `max-attempts`
other than unlimited, `with-replacement`, test feedback, leaving a test part, or time limits below
the test. Those phases (T3–T8) prove QTI with their own `conformance/spec/` stories, quoting the
spec section, and with JSON vectors in `delivery`.

## Phases

### T0. The delivery package

Plan: this section. Scope: a new `packages/qti-delivery` (`@qti-components/delivery`, public,
starting at 0.x), `packages/qti-components`, `packages/qti-test`.

- [x] The package: plain TypeScript, no Lit, no `window`, `document`, `customElements` or
      `HTMLElement`. Its tsconfig has no DOM lib and an ESLint rule bans those globals, so a use
      fails the build; its specs run in a `node` vitest project, where `no-browser-globals.spec.ts`
      checks no browser exists. Relative imports carry `.js`, so Node loads `dist` as it is. XML
      input comes with T1, through a minimal node interface that `@xmldom/xmldom` also satisfies.
- [x] Published, at 0.x on its own version line (changesets has no `fixed` group), so a Node
      server installs it; `@qti-components/transformers` depends on it (the shuffle), `test` will
      from T1, and `@citolab/qti-components` inlines it like the other packages. `host-api.md`
      lists it under Experimental packages until roadmap 2 has settled its interface.
- [x] One interface (types; behaviour from T1, T3, T8): commands in (`beginAttempt`, `endAttempt`, `navigate`, `endTestPart`,
      `timeUp`), the new session state and effects out ("load item", "run response processing",
      "show test feedback"). Today `test-navigation` answers the effects locally.
- [x] A seam for processing: `delivery` asks for response and outcome processing through an
      interface; today the existing `qti-processing` elements do the work.
- [x] The delivery state (`DeliveryState`, [delivery-state.md](delivery-state.md)) is a versioned
      JSON schema, the one source of truth, keyed by item instance (one item-ref can
      appear more than once with `with-replacement`); the clock is passed in; the seeded shuffle of
      `qti-transformers` moves here, so every runtime gets the same order from the same seed.
- [x] Specs as JSON test vectors, so a later .NET port runs the same files: the seeded random and
      shuffle vectors were captured from `qti-transformers` before the move and must stay exact.
      Vectors of commands and states follow with the behaviour (T1, T3, T8).

Done when: the package runs under Node with no browser globals, publint and attw pass on it, and
the vectors pass.

Not here, each with a slot in [ROADMAP.md](ROADMAP.md): a processor that runs without the DOM
(roadmap 3), a server, `test-container` holding only the current item, a .NET port.

### T1. The test model from the XML

Plan: done; its decisions are in [host-api.md](host-api.md) → Decided and
[delivery-state.md](delivery-state.md).
Scope: `packages/qti-test` (`test-navigation`, the navigation mixin, `test-next`,
`qti-assessment-section`), `packages/qti-base` (`computed.types.ts`).

- [x] T1a The test model from the test XML, not the live DOM; nested sections right.
- [x] T1b All seven session-control attributes, resolved, as `item.sessionControl`.
- [x] T1c Item facts from the item XML.
- [x] T1d Navigation and submission mode from the test part only.
- [x] T1e `DeliveryState.order` and `plugins`; the resolved `sessionControl` derived, never stored;
      `QtiTestState` converted to and from `DeliveryState`. Stored 9.x states keep restoring
      ([delivery-state.md](delivery-state.md) → Old states):
  - [x] a public converter from a stored `testContext` + `sessionContext` to a `QtiTestState` (today's
        `toState`): `stateFromContexts`, on `next` only (decided 2026-11-27);
  - [x] a spec that restores real saved states, anonymised, from each host's database (version 1
        `QtiTestState`, and `testContext` + `sessionContext` as hosts stored them) and checks the
        answers, outcomes, position and attempts; written before the conversion changes, and kept
        passing in every later phase. Only CitoTestUit stores state today (decided 2026-11-27): its
        Checkmate demo states, `apps/e2e/src/tests/stored-states.spec.ts`;
  - [x] `DeliveryState` `order` and `plugins` (checked by `parseDeliveryState`, with state vectors);
        the `QtiTestState` conversions, internal and not called at runtime yet; a state that cannot be
        read reported with `qc-test-state-refused`.
- [x] Conformance: T12-L2-D1, S9-L2-D1, S4-L2-D11/D12, Elective T4 (the modes) and T7 pass; T14-L1-D1
      still passes. S9 needed `qti-assessment-section-ref`, now included when a test is loaded by URL;
      Elective T7 needed Next and Previous to follow document order in nested sections
      (`itemOrder` on each computed test part, `itemsInOrder`).

Done when (met 2026-11-27): the model is built from the XML with no element registered, and its specs
cover nested sections and inheritance; item facts come from the item XML, not from a connected event;
no component reads `navigation-mode` or `submission-mode` off a section; the attempts-used and
end-attempt specs and the linear, sequencing and adaptive stories pass.

### T2. One computed context

Plan: done (2026-11-30); its decisions are in [host-api.md](host-api.md) → Decided (the tree, its
shape, host data under `data`, `externalScored` from the item, the stamp's contract and event).
Scope: `packages/qti-test` (`test-navigation`), `packages/qti-extended` (`test-stamp`),
`packages/qti-base` (`computed.types.ts`).

- [x] T2a `stampContext` is `<test-stamp>`'s flat view of the current test part, derived from
      `computedContext`; `qc-stamp-context-updated`, with the old name as an alias.
- [x] T2b Host `itemData` under `item.data`, no longer overriding computed fields; `externalScored`
      only from the item, read by both scoring plugins.
- [x] T2c `computedContext` is `derive(DeliveryState, inputs)`, read-only: one pure function,
      derived anew on every update; its inputs are the contexts until T3 and T8 move the state into
      `DeliveryState`.
- [x] T2d `computedContext` as the tree of the test (sections nested, `content` in document order),
      with exported helpers for flat readers (decided 2026-11-18).

Roadmap 5's phase 6 renames the host input (`initContext` → `itemData`); T2 decides where it lands.

Found in T2b: `<test-scoring-feedback>` shows its informational text when the item's `category` is
`dep-informational`, a field only host data ever set (the model gives `categories`), and no surveyed
host sets it, so the branch never runs. Reading `categories` instead (QTI) would show that text in
Examenkompas: a behaviour change, to decide with the plugins in T2d. Decided in T2d (user,
2026-11-30): the text shows for an item in `configContext.infoItemCategory` (`index: null`).

Done when (met 2026-11-30): `<test-stamp>` stays and `stampContext` is derived from
`computedContext` on every update, holding only the current test part, flat; no host value
overrides a computed field; `computedContext` nests sections as the test does, item-refs and
subsections in document order, and `itemsInOrder(part)` lists every item once in that order;
host-migration entries for every host, linked from the changesets.

### T3. The item session lifecycle

Plan: done (2026-11-30); its decisions are in [host-api.md](host-api.md) → Decided and
[delivery-state.md](delivery-state.md) → The item session lifecycle.
Scope: `packages/qti-test` (`test-navigation`, `test-next`, `test-prev`, `test-end-attempt`),
`packages/qti-base` (`qti-feedback`), `packages/qti-corrections`.

- [x] T3a The item session lifecycle (QTI 3 info model §2.2.1) as a finite state machine per item:
      `ITEM_LIFECYCLE` and `transition` in `@qti-components/delivery`, with JSON vectors.
- [x] T3b1 The rules module: `itemRules` and `navigationRules` in `@qti-components/delivery`, with
      JSON vectors written from QTI 3 info model §7.19.
- [x] T3b2a The machine runs in `test-navigation`; each computed item has `lifecycle` and `rules`.
- [x] T3b2b The buttons, the lock and feedback read `rules` instead of their own rules.
- [x] T3c `allow-comment` is carried, and `validate-responses` (in the rules since T3b2b) gets its
      stories.
- [x] T3d `lifecycle`, `numAttempts` and `completionStatus` in `DeliveryState`; the `can*` flags
      derived from them.
- [x] Conformance: S1-L2-D1/D2 and T5-L2-D1 pass; a `spec/` story per session-control attribute the
      suite does not cover (`max-attempts` above one, `allow-review`, `show-solution`).

Done when: every item session is in one lifecycle state and only the table's transitions happen;
the buttons, the lock and feedback read the rules; each session-control attribute is asserted by a
story or spec. Two parts moved to T7 (decided 2026-11-28 and 2026-11-30): the navigation mixin's
"linear: only the next item" check still reads the DOM, and `allow-review` is reported
(`rules.mayBeginReview`) but what a closed item shows without it is T7's.

### T4. `qti-selection` and ordering

Plan: this section. Scope: `packages/qti-transformers` (next to `shuffleOrdering`), `qti-test`.

- [x] Apply `qti-selection` (`select`, `with-replacement`, `qti-selection` with required refs) at
      load, seeded like the ordering, so a resumed session gets the same items.
  - [x] `selectUnits` in `@qti-components/delivery` (implementation guide §4.5.1), with
        `selection.vectors.json` for a .NET port;
  - [x] applied at load in `qtiTransformTest` (`applySelection`), before ordering, by `test-container`;
        an invalid selection stops the test loading; stored answers for left-out items are dropped
        with a warning.
- [x] The T1 model holds only the selected item-refs; `DeliveryState.order` is written once from
      the seed.
  - [x] the model holds only the selected item-refs: it is built from the rendered test;
  - [x] `DeliveryState.order` from the rendered instance ids (`item-3#2`), written once:
        `createDeliveryState` and the `QtiTestState` conversion keep a clone's occurrence wherever
        ordering puts it (`parseItemInstanceId`).
- [x] Conformance: S3-L2-D1/D2 and S4-L2-D1 pass; a `spec/` story for `with-replacement`.
  - [x] S3-L2-D1/D2 and S4-L2-D1 pass with the seed `s3-s4`; S4-L2-D11/D12 jump to items it selects;
  - [x] a `spec/` story for `with-replacement`: `QTI behaviour/Selection with replacement`, a clone
        an item session of its own.
- [x] Ordering dissolves a subsection only when `visible` and `keep-together` are both false
      (`shuffle-sections.ts`), as implementation guide §4.5.2 says. A subsection that moves as a
      block stays a section; a dissolved one hands its session control to its children; an
      extended `qti-ordering` is ignored.

Done when (met 2026-11-27): selection stories pass with a fixed seed, and the same seed selects the
same items.

### T5. `qti-time-limits`

Plan: this section (2026-12-01; its decisions below). Scope: `@qti-components/delivery`
(model, timing, rules), `qti-test` (`test-navigation`, state), one display element, the T3 machine.

What QTI says (read 2026-12-01 through the qti-azure server):

- XSD / info model §7.40: `qti-time-limits` is an empty element under `qti-assessment-test`,
  `qti-test-part`, `qti-assessment-section` and `qti-assessment-item-ref`, with `min-time` and
  `max-time` (seconds, non-negative double) and `allow-late-submission` (boolean, default false).
- Info model §2.8.5 and implementation guide §4.3: an item's limit is its item session's built-in
  `duration`; a section's, part's or test's is the time spent in it, "plus any other time spent
  navigating that part of the test". `min-time` on sections and items applies only in linear parts.
  `allow-late-submission` "regulates whether a candidate's response that is beyond the max-time
  should still be accepted". Guide §4.3: the delivery engine is **required** to track and report the
  time per test part when a limit is in force. The test's, part's and section's time are built-in
  `duration` variables, `PART.duration` and `SECTION.duration` in outcome processing.
- Info model §2.2.2.2: `duration` is "the accumulated time … of all Candidate Sessions for all
  Attempts", "the time between the beginning and the end of the item session minus any time the
  session was in the suspended state"; truncated, resolution 0.1 s or finer.
- Suite: only T2-L2-D1 (T12 fixture, `max-time="60"` on the test): "the amount of time remaining
  MUST be available to the candidate". Nothing below the test level.

What exists: `Command` already has `timeUp` (`test | testPart | section | item`) and `Effect` has
`testEnded`; `Clock` and `fixedClock` are in `delivery`; T5 gives them behaviour. Nothing reads
`qti-time-limits` today and no element maintains `duration`.

The invariant: time is measured, never counted. Each scope stores an accumulated total plus the
moment its running stretch began (`since`); leaving it adds `now − since` from the injected
`Clock`. A tick (`setInterval`) only checks limits and repaints the remaining time; it is never the
source of time, so a throttled background tab or a reload neither loses nor doubles time. The
running stretch is folded into the state on every `qc-test-state-changed`, so a crash loses at most
the time since the last emit.

Slices, one PR each into `next`:

- [x] T5a, `delivery` only, pure, with JSON vectors:
  - [x] the model reads `qti-time-limits` at all four levels (`TestModel.timeLimits`,
        `TestPartModel`, `SectionModel`, `ItemRefModel`), absent where no level declares one;
  - [x] `timing` in `DeliveryState` (test, per part, per section: a `Stopwatch`, `{ spent, since }`)
        and `items[].duration`; `followTiming` runs each one exactly when it should at an update,
        `checkpointTiming` and `resumeTiming` store and read them back; `parseDeliveryState`
        refuses a state without them (0.x: nothing stores a `DeliveryState` yet, as in T3d);
  - [x] `timeLimitRules(model, state, now)`: per scope the limit, `remaining`, `expired`, `late`
        and `minTimeMet` (reported only, decision 3).
- [x] T5b, runtime in `qti-test`:
  - [x] T5b1: the public `clock` (`syncedClock` for a server's time) and the tick in
        `test-navigation`, which follows the stopwatches on every update;
  - [x] T5b2: `timeUp` runs through the T3 machine: an expired
        item-ref or section ends the attempt of the item on screen (response processing on the
        responses as they stand, §2.2.2.2 "attempt ended due to … running out of time") and
        `endItemSession` on every session in scope; a part or the test does the same for all its
        items; the test is not submitted (decision 8: the host's, or `<test-time-up>`'s). Leaving
        the part itself is T7's. In a simultaneous part the items under the limit are
        submitted at time-up through T6's `submitTestPart` (follow-up, 2026-12-04);
  - [x] T5b1: `computedContext.time` (`ComputedTimeLimit`: limits, `spent`, `remaining`, `expired`,
        `timeUp`, `late`, `minTimeMet`) on the test and each part, section and item with a limit;
  - [x] T5b1: persistence: `QtiTestState` gains an optional `session.timing` (test, part and
        section time, which item durations cannot rebuild since they include navigation time, and
        each item's `duration`; the built-in variable waits for T9, decision 8);
        `stored-states.spec.ts` stays green;
  - [x] T5b1: delivery options `timing-save-interval` and `pause-when-hidden` (decision 8);
  - [x] T5b2: `qc-test-time-up` (`closedByTimeUp` and `timeUps` in `delivery`; the `timeUp` fact
        closes a session through the machine and seeds a restored one closed);
  - [x] T5b3: the `<test-time-up>` plugin that blocks the player and can submit (decision 8).
- [x] T5c, display and proof:
  - [x] the remaining time shown to the candidate: `<test-timer>` in `qti-extended`
        (`role="timer"`), decision 6;
  - [x] Conformance: T2-L2-D1 replaces its placeholder in `t12-sections.stories.ts`;
  - [x] `spec/time-limits` stories for `max-time` on part, section and item-ref, `min-time` in a
        linear part, `allow-late-submission`, and `duration` excluding suspended time;
  - [x] `host-api.md` → Decided, changeset, docs page, this section ticked; no host-migration entry:
        `<test-timer>` is new and no host member changed.

Decided (user, 2026-12-01; in `host-api.md` → Decided since T5c):

1. Item `duration` counts `interacting` only (QTI's "all Candidate Sessions for all Attempts"),
   not `modalFeedback`, `initial`, `suspended`, `closed`, `review` or `solution`.
2. `allow-late-submission="true"`: nothing is ended at `max-time`; the scope is reported `expired`
   and marked `late` in the state and `computedContext`, so a host can see it. `false` ends as in
   T5b.
3. `min-time` is reported only: `computedContext` says per scope whether it is met; no button is
   refused, the host decides. It applies always on test and part, on section and item-ref in linear
   parts only. So `navigationRules` and `itemRules` stay as they are.
4. Test, part and section time pause while the candidate session is ended (window closed, resumed
   later); a host that wants a wall-clock deadline enforces it on its server.
5. Out of scope: extra time from the PNP (impl. guide §5.2.4); `PART.duration` and
   `SECTION.duration` in outcome processing go to T8, with the other variables (moved to T9,
   10.x, on 2026-12-04).
6. The remaining time is shown both ways: in `computedContext` for a host to render, and by a new
   element in `qti-extended` next to `<test-stamp>` (its name decided in T5c).
7. Changed 2026-12-03 (user): the clock is public in T5b. `qtiTest.clock` is a property
   `{ now(): number }` (a function cannot be an attribute), the browser's clock by default;
   `syncedClock(serverNow)` in `delivery` ticks locally, offset to the server's time. The server
   can be the authority with no other member: the saved state carries `session.timing`, the server
   runs the same `timeLimitRules` on Node with its own clock and corrects the browser by assigning
   `qtiTest.state`; `qc-test-time-up` tells the host the moment a limit runs out.
8. Decided 2026-12-03 (user): the time is saved as one optional `QtiTestState.session.timing`
   (test, parts, sections and each item's `duration`); the item's built-in `duration` variable for
   response processing waits for T8 (T9 since 2026-12-04). The host decides how often it is saved and whether a hidden
   page counts: delivery options `timing-save-interval` (seconds, default 10; `0` only on page hide)
   and `pause-when-hidden` (default off), on `<qti-test>`, not on `qti-time-limits`. At time-up
   `<qti-test>` sends `qc-test-time-up` and does only what QTI requires (the item on screen scored
   as it stands, the sessions in scope closed); submitting and blocking the player are the host's,
   or a `<test-time-up>` plugin's in `qti-extended`, which blocks the player and can submit (T5b2).

Done when (met 2026-12-03): a time limit at each level ends what it limits, and `duration` excludes
suspended time (`spec/time-limits` stories).

### T6. Scoring that follows `submission-mode`

Decided in `host-api.md` → "A simultaneous part is a paper exam" (#299; the plan file is gone). Was roadmap phase 7; it moved
here because simultaneous submission is not QTI without it. A simultaneous part is a paper exam
(decided 2026-12-01): responses are scored in the background on every change without ending an
attempt, no feedback shows, and submitting the part counts each item's one attempt and closes it.
`auto-score-items` is built in there; deprecating it elsewhere is roadmap 5 phase 5's.

- [x] `submitTestPart` in `@qti-components/delivery`, with vectors.
- [x] `delivery` rules: one attempt and no feedback in a simultaneous part.
- [x] `qti-test`: background scoring on change, part submission on `submit()` / `qc-test-submit`,
      `qc-test-part-submitted`, the lock, end attempts disabled in a simultaneous part.
- [x] Conformance: a `spec/` story for a simultaneous part (scores present, no feedback and no
      attempt ended before submission; restored mid-part); the suite has none. Story
      `QTI behaviour/Simultaneous submission` (`conformance/spec/submission`).

T5 (a part's time limit) and T7 (leaving a part) submit a simultaneous part through the same entry
point (`TestHost.submitTestParts`).

Found in T6: info model §5.159 makes adaptive items invalid in a simultaneous part (the `qti-import`
plan's Q1 checks it); CitoTestUit, whose tests are simultaneous, never calls `submit()`
(`host-migration/citotestuit.md`). An item opened but never changed kept its default outcomes, so
each item is now scored once in the background when it is first shown (decided 2026-12-03).

Done when (met 2026-12-03): in a simultaneous part no attempt ends, nothing locks and no feedback
shows before the part is submitted; after it, every opened item has its outcomes, one attempt and
a closed session; a `spec/` story asserts both, and one restores mid-part and finds the scores.

### T7. Test-part boundaries

10.x (moved out of 10.0 on 2026-12-04; a change towards QTI, so a minor).

Plan: to write before the phase starts. Scope: the navigation mixin, the T3 machine,
`test-processing.mixin.ts`.

- [ ] From T3: what the candidate sees of a closed item with `allow-review="false"` (the `todo`
      story in `spec/session-control`), and the navigation mixin's linear check reading
      `navigationRules`.
- [ ] Test parts follow each other: navigation stays inside the current part, leaving it ends the
      part (its item sessions close, a simultaneous part is submitted through
      `TestHost.submitTestParts`, as `submit()` and a time-up already do, followed by the test's
      outcome processing, info model §2.9) and an earlier part cannot
      be entered again (info model §2.8.2).
      `submit()` on an individual part closes its item sessions too, so `showSolution` (Q-56) and
      a review can follow it; today a host locks each item with `disabled` (found by roadmap 5
      phase 20, the Kennisnet flow).
- [ ] At the end of a nonlinear part with individual submission, unsubmitted responses are
      signalled, so a host can ask the candidate to submit or discard them.
- [x] The minimal case, before T7 (issue #322): `<test-feedback>` shows the test feedback that
      applies where the host places it, `atEnd` after `submit()` and `during` after each run of
      outcome processing (Q-62). Not a navigation target, no `<test-show-feedback>`.
- [ ] Test feedback per scope: a `qti-test-feedback` in a test part applies at the end of that part
      (Q-60), from the model and the test outcomes in `delivery`. Its specs come from
      Citolab/qti-components#197 (part scope, "only in its own part").
- [ ] Conformance: Elective T4 (leaving the nonlinear part) passes; `spec/` stories for leaving a
      part, unsubmitted responses and part feedback.

Done when: a two-part test cannot navigate back into part 1, and each part's feedback shows at its end.

### T8. The processing order between items

Plan: this section (2026-12-01; questions answered by the user the same day). Scope:
`test-processing.mixin.ts`, `internal/item-sequencing.ts`, the T3 machine, `@qti-components/delivery`
(model, sequencing, state), `qti-base` (`qti-expression` lookups), `qti-transformers` (section-refs).

**What the spec says** (read 2026-12-01 with the `qti-azure` server):

- Impl. guide §4.5.3: after an attempt ends, (1) response and outcome processing, (2) branch rules
  of the completed item, then of each section it ends "in reverse", then of the test part, (3)
  pre-conditions on the target part, section and item, skipping forward until all pass, (4) template
  processing and presentation of the item. Rules on items and sections only count in linear parts;
  on test parts "always considered because TestParts … are implicitly linear".
- Info model §2.9: test outcome processing runs "each time the candidate submits", per item
  (individual) or per group (simultaneous), from the declared defaults.
- §2.8.3.2: an item or section target is "in the same test-part that has not yet been presented";
  a test-part rule targets another test part; no cycles.
- §7.5: "branching rules should treat referred sections as leaf nodes".
- §7.47: `Q01.2.SCORE` is the second instantiation; "unsubmitted responses are not available
  during expression evaluation"; plain `Q01.SCORE` on a multiply-instantiated item is the last
  submitted instance in a simultaneous part, "otherwise it is undefined".
- Structure: `qti-test-part` has `qti-pre-condition` children in the XSD (info model §5 TestPart);
  §2.8.3.1 lists pre-conditions only for item-refs and sections. The XSD decides structure, and
  §4.5.3 describes their behaviour, so part pre-conditions are supported.

**How it works today** (read from source): test outcome processing runs only in `submit()` and
for `getTestFeedback()`, so branch rules and pre-conditions read stale test outcomes;
`resolveNextItem` walks `querySelectorAll('qti-assessment-item-ref')` and evaluates the DOM rule
elements, only when the current part is linear and the request is the next item; the first item is
resolved only when part 1 is linear; a merged section-ref leaves no trace in the DOM;
`resolveItemVariable` splits `Q01.2.SCORE` on `.` and returns the first instance's `SCORE`, a wrong
value, not NULL; expressions read live, unsubmitted values from `testContext`.

**Reading of "not the live DOM"**: the expression engine stays DOM-bound until roadmap 3 (pure
processing). So `delivery` gets the structure (which rules exist, their owner, kind and target,
which sections are section-ref leaves, part rules always, forward-only targets, instance ids from
`DeliveryState.order`) and the walk; evaluating one rule is a callback that `qti-test` answers with
the `qti-branch-rule` / `qti-pre-condition` element.

**PRs** (each into `next`, failing test first; the stored-states spec runs in every one):

1. **T8a Outcome processing on every submission, in order** (`qti-test`). After an ended attempt in
   an individual part (`responseProcessed` on `qti-item-context-updated`), test outcome processing
   runs before the Next request resolves. First the done-when story (a branch rule on a test outcome
   the previous item set); it shows whether the chain end attempt → RP → OP → resolve is
   synchronous. A simultaneous part gets one call per part submission, exposed for T6, which owns
   when a simultaneous part is processed. Check that no next item renders (template processing)
   before its pre-conditions pass, and that a resumed item does not re-run template processing.
   `minor`; host-migration entries for test outcomes a host sets with `updateOutcomeVariable`, which
   the next run now resets to their defaults.
2. **T8b Sequencing in `delivery`** (`delivery`, `qti-transformers`, `qti-test`). The model gains
   each level's `branchRules` (target) and `preConditions`, and `fromSectionRef` on a merged section
   (marked by the transform with an internal `data-qc-section-ref`); `nextItem(model, order,
current, evaluate)` and `firstItem(...)` with JSON vectors; `item-sequencing.ts` becomes the DOM
   evaluator. Covers: part rules at every part crossing and on the first part, whatever the modes;
   only the part's pre-conditions when entering a nonlinear part; section-ref leaves; targets on
   instance ids. `spec/` stories for item, section and part, each quoting §4.5.3; the second
   done-when clause. `major`: a test with an invalid branch target stops loading (decision 3).
3. **T8c Instance lookups** (`qti-base`). `Q01.2.SCORE` → `Q01#2`, resolved by matching known
   item-ref identifiers (an identifier may contain `.`), not by splitting; plain `Q01.SCORE` per
   decision 4. Independent; can land any time. `patch`.
4. **T8d The state move**, last, in three PRs (decision 5):
   - **T8d1 The fields** (`delivery`, minor). `DeliveryState` gains `outcomes` and, per item,
     `variables` (one list with each one's kind, as `QtiTestState` keeps them: `delivery-state.md`),
     `interactionState`, `comment` and `submitted` (the values expressions see, below). Keys apart
     from T5's `timing` and `duration`; version 1 stays and `parseDeliveryState` refuses a state
     without them, as T5 did, since nothing stores a `DeliveryState` yet. The vectors and the
     `QtiTestState` conversions carry them, with a round trip (`QtiTestState` → `DeliveryState` →
     `QtiTestState` gives the same). No runtime change.
   - **T8d2 The switch** (`qti-test`, major). `qti-test` holds a live `DeliveryState` for the
     variables, interaction state, comments and test outcomes (decision 7); every write is a command
     on it (`updateItemVariables`, `updateOutcomeVariable`, the item's context updates, the reset in
     `outcomeProcessing()`), and `testContext` is derived from it again inside the command, so the
     next rule of an outcome processing run reads the write before it (synchronous, never in
     `updated()`). `state` comes from the conversions and its JSON stays the same for the stored
     states (a characterization spec first). Assigning `testContext` is ignored with a console
     warning that names `stateFromContexts` and `state` (decision 8). The stored-states spec's 9.x
     path (assign `testContext`, then `navigateTo`) is rewritten through `stateFromContexts`,
     checking the same answers, outcomes, position and attempts; the specs that assign or mutate
     `testContext` (stored-states, outcome-processing-lit, test-navigation.rules,
     qti-test-feedback, navigation-mode) go through `state` or the commands. `numAttempts` and
     `completionStatus` have one source, the item variables, until the lifecycle moves.
     Host-migration entries for every host that uses `testContext`, `updateItemVariables` or
     `updateOutcomeVariable`; their JSDoc and site pages.
   - **T8d3 Submitted values** (`qti-test`, `qti-base`, minor). Expressions read each item's
     `submitted` values, taken when an attempt ends in an individual part and when a simultaneous
     part is submitted (decision 6); `testContext` and `state` keep the current ones. Plain
     `Q01.SCORE` in a simultaneous part becomes the last submitted instance. Roadmap T8 ticked, after
     checking that leaving a simultaneous part runs test outcome processing (only `submit()` does
     today). Decided by the user 2026-12-04: responses only (outcome and template values stay
     current), in an internal context next to `testContext` that `qti-expression`,
     `qti-test-variables` and `qti-default` read; hosts see no new member. Built: `submitted`
     is taken in `qti-test` before the test's outcome processing after an ended attempt, by
     `test-navigation` when a simultaneous part is submitted, and on restore for items with
     `numAttempts` above 0. The check: a time-up in a simultaneous part ran no outcome processing;
     it does now (§2.9). Leaving a simultaneous part is T7's (10.x), which submits through
     `submitTestParts` and must run outcome processing after it, as `submit()` does.

**Decided** (user, 2026-12-01; into `host-api.md` → Decided with the PR that builds each):

1. Slicing: T8a → T8b → T8c (any time) → T8d last, one PR each.
2. `testContext` stops being an input in 10.0: assigning it restores nothing; hosts go through
   `stateFromContexts` and `state` (this reverses "both keep restoring on `next`" of 2026-11-18 for
   the assign path only; `stateFromContexts` stays).
3. A test whose XML breaks a "must" of §2.8.3.2 (a backward target, an item or section target in
   another part, a part rule targeting a non-part, a target inside a section-ref leaf) stops
   loading, as an invalid selection does since T4, and a spec asserts it. A target made invalid only
   by selection or ordering (impl. guide §4.5.3: "not defined") is warned about and ignored.
4. Plain `Q01.SCORE` on an item with several instances in an individual part resolves to NULL with
   a console warning (T8c); expressions see submitted values only from T8d.

**Decided** (user, 2026-12-03):

5. T8d is three PRs, T8d1 → T8d2 → T8d3 (replaces "one PR" for T8d in decision 1). Decision 4 now
   holds in every part until T8d3 (`host-api.md` → Decided, 2026-12-03).
6. Two sets of values per item: `testContext`, `state` and the navigation keep the current answers,
   so a resumed test keeps its unsubmitted answers; expressions see the submitted ones (§7.47),
   taken at each submission. A version 1 state has none: an item with `numAttempts` above 0 gets
   its stored values as submitted.
7. Only the variables, interaction state, comments and test outcomes go live on `DeliveryState`
   in T8d; the lifecycle, timing and position follow in a later phase.
8. Assigning `testContext` after T8d2 is ignored with a console warning.

- [x] Branch rules treat a section merged from a `qti-assessment-section-ref` as a leaf (info model
      §7.5): a rule cannot target a section inside it. Found in T1 (S9-L2-D1).
- [x] A `with-replacement` instance's variables are looked up as `Q01.2.SCORE` (info model §7.47),
      onto the clone `Q01#2`. Found in T4. T8c: plain `Q01.SCORE` on a repeated item is NULL with a
      warning, in every part.
- [x] Plain `Q01.SCORE` on a repeated item in a simultaneous part is the last submitted instance
      (§7.47); T8d3.
- [x] Test outcome processing runs after every submission: per item in an individual part (T8a),
      per part in a simultaneous one (`submit()`, and a time-up since T8d3); leaving a part is T7's.
- [x] Expressions read submitted responses only (§7.47, decision 6): T8d3.
- [x] Leaving an item runs, in order: response and outcome processing, branch rules (item, then
      sections from the inside out, then the test part), pre-conditions on the target, then
      template processing of the next item (implementation guide §4.5.3). Checked 2026-12-04:
      (1) `QTI behaviour/Processing order between items` (T8a); (2) and (3) the `nextItem` vectors
      ("the item branch rule comes before the section one", "sections ending together: the inner
      section rule comes first", "pre-conditions are evaluated on the branch target, then on the
      items after it") and `QTI behaviour/Branch rules and pre-conditions` (T8b); (4) the item
      stories there now assert that an item passed over is never presented, so its template
      processing never runs, and `test-template-restore.spec.ts` that a resumed item keeps its drawn
      values.
- [x] Pre-conditions and branch rules on a test part are always considered, also when the part is
      nonlinear; on items and sections only in linear parts.
- [x] Sequencing reads the T1 model and test variables, not the live DOM: `nextItem` and
      `firstItem` in `@qti-components/delivery` (T8b), with JSON vectors; only the rules'
      expressions are evaluated by their elements, until roadmap 3.
- [x] Response, outcome and template values and the interaction state move into `DeliveryState`;
      `testContext` no longer holds state. T8d2: a live `DeliveryState` in `qti-test`, `testContext`
      derived from it; assigning `testContext` is ignored with a warning.
- The built-in `duration` variables (found in T5) moved to T9, 10.x (user, 2026-12-04).
- [x] Conformance: `spec/` stories for branch rules and pre-conditions on item, section and part,
      each quoting implementation guide §4.5.3; the suite has none.

Done when (met 2026-12-04): a branch rule on a test outcome set by the previous item fires, and a
part-level pre-condition skips a part after a nonlinear one.

### T9. The built-in `duration` variables

10.x (moved out of T8 and 10.0 on 2026-12-04 by the user; a change towards QTI, so a minor). No
day-one host uses time limits or reads `duration`; until T9 the support matrix lists `duration`
as partial (`plans/qti-decisions.md` Q-50).

Plan: to write before the phase starts. Scope: `qti-test` (the expressions' test context),
`qti-elements` (an item's response processing), `@qti-components/delivery` (`session.timing`).

- [ ] An item's `duration` in its response processing, and `PART.duration`, `SECTION.duration` and
      the test's `duration` in outcome processing (info model §2.2.2.2, §2.8.5), read from the time
      T5 measures and saves in `session.timing`, in seconds, as a `duration` base type. An item's
      counts only while its session is interacting (Q-5).
- [ ] The stored state stays as it is: `duration` is given to expressions, the way T8d3 gives them
      submitted responses, not written into `state.test.items[].variables`. Changing what is stored
      would be a break, which 10.x does not take.
- [ ] A test or item without `qti-time-limits` measures nothing today (time runs in
      `<test-navigation>`); decide with the user whether T9 measures `duration` for every test.
- [ ] `spec/` stories: an item's response processing and the test's outcome processing read the
      time spent, with a clock the story moves.

Done when: a response or outcome processing rule on `duration` reads the time spent, and the saved
state is the same as before T9.
