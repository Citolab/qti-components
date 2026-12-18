# Roadmap 1: QTI test navigation

**In short:** this roadmap makes QTI 3 test parts complete: navigation and submission mode, item
session control, the processing order between items, test-part boundaries, selection, ordering and
time limits. Its rules live in `@qti-components/delivery`, a public package (0.x) with no browser
globals, so they can run on a server.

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

**Done.** Done when: the package runs under Node with no browser globals, publint and attw pass on
it, and the vectors pass. The steps, findings and decisions:
[roadmap-qti-navigation-done.md](archive/roadmap-qti-navigation-done.md#t0-the-delivery-package).

### T1. The test model from the XML

**Done.** Done when (met 2026-11-27): the model is built from the XML with no element registered,
and its specs cover nested sections and inheritance; item facts come from the item XML, not from a
connected event; no component reads `navigation-mode` or `submission-mode` off a section; the
attempts-used and end-attempt specs and the linear, sequencing and adaptive stories pass. The steps,
findings and decisions:
[roadmap-qti-navigation-done.md](archive/roadmap-qti-navigation-done.md#t1-the-test-model-from-the-xml).

### T2. One computed context

**Done.** Done when (met 2026-11-30): `<test-stamp>` stays and `stampContext` is derived from
`computedContext` on every update, holding only the current test part, flat; no host value overrides
a computed field; `computedContext` nests sections as the test does, item-refs and subsections in
document order, and `itemsInOrder(part)` lists every item once in that order; host-migration entries
for every host, linked from the changesets. The steps, findings and decisions:
[roadmap-qti-navigation-done.md](archive/roadmap-qti-navigation-done.md#t2-one-computed-context).

### T3. The item session lifecycle

**Done.** Done when: every item session is in one lifecycle state and only the table's transitions
happen; the buttons, the lock and feedback read the rules; each session-control attribute is
asserted by a story or spec. Two parts moved to T7 (decided 2026-11-28 and 2026-11-30): the
navigation mixin's "linear: only the next item" check still reads the DOM, and `allow-review` is
reported (`rules.mayBeginReview`) but what a closed item shows without it is T7's. The steps,
findings and decisions:
[roadmap-qti-navigation-done.md](archive/roadmap-qti-navigation-done.md#t3-the-item-session-lifecycle).

### T4. `qti-selection` and ordering

**Done.** Done when (met 2026-11-27): selection stories pass with a fixed seed, and the same seed
selects the same items. The steps, findings and decisions:
[roadmap-qti-navigation-done.md](archive/roadmap-qti-navigation-done.md#t4-qti-selection-and-ordering).

### T5. `qti-time-limits`

**Done.** Done when (met 2026-12-03): a time limit at each level ends what it limits, and `duration`
excludes suspended time (`spec/time-limits` stories). The steps, findings and decisions:
[roadmap-qti-navigation-done.md](archive/roadmap-qti-navigation-done.md#t5-qti-time-limits).

### T6. Scoring that follows `submission-mode`

**Done.** Done when (met 2026-12-03): in a simultaneous part no attempt ends, nothing locks and no
feedback shows before the part is submitted; after it, every opened item has its outcomes, one
attempt and a closed session; a `spec/` story asserts both, and one restores mid-part and finds the
scores. The steps, findings and decisions:
[roadmap-qti-navigation-done.md](archive/roadmap-qti-navigation-done.md#t6-scoring-that-follows-submission-mode).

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

**Done.** Done when (met 2026-12-04): a branch rule on a test outcome set by the previous item
fires, and a part-level pre-condition skips a part after a nonlinear one. The steps, findings and
decisions:
[roadmap-qti-navigation-done.md](archive/roadmap-qti-navigation-done.md#t8-the-processing-order-between-items).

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
