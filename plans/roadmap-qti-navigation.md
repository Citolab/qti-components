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

All of T0–T8 ships in 10.0, so 10.0 is QTI 3 test navigation complete (widened 2026-11-30;
ROADMAP.md → Releases).

Critical path: G1 → T0 → T1 → T3 → T8 → T7. Side by side, in separate worktrees: T2, T3 and T4 after
T1; T5, T6 and T8 after T3; T7 after T8.

## Status

| #   | Phase                                  | Needs | Status |
| --- | -------------------------------------- | ----- | ------ |
| T0  | The delivery package                   | G1    | done   |
| T1  | The test model from the XML            | T0    | done   |
| T2  | One computed context                   | T1    | done   |
| T3  | The item session lifecycle             | T1    | done   |
| T4  | `qti-selection` and ordering           | T1    | done   |
| T5  | `qti-time-limits`                      | T3    | todo   |
| T6  | Scoring that follows `submission-mode` | T3    | todo   |
| T7  | Test-part boundaries                   | T8    | todo   |
| T8  | The processing order between items     | T3    | todo   |

## QTI test support

What a test part supports from QTI 3, today and after which phase. Today is read from source on
2026-10-30, not run against the conformance suite.

| QTI                                                                                                | Today                                                                      | Complete after |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------- |
| `navigation-mode` linear / nonlinear                                                               | works, from the test part only                                             | T3             |
| `submission-mode` individual                                                                       | attempts, end attempt, Next, feedback and the lock read each item `rules`. | T3             |
| `submission-mode` simultaneous                                                                     | items not locked; responses not processed when the part is submitted       | T6             |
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
| `qti-time-limits`                                                                                  | not supported                                                              | T5             |
| `qti-adaptive-selection` (CAT)                                                                     | not supported                                                              | roadmap 4      |

This roadmap is done when every row up to adaptive selection is complete: the whole test part is QTI.

## Conformance per phase

The 1EdTech suite's test-level delivery criteria
([qti3.0](https://github.com/1EdTech/qti-conformance/tree/master/qti3.0), read 2026-11-02), and the
phase that turns each into a passing story under `apps/e2e/src/stories/conformance/`. A phase copies
its fixture from the suite unmodified into `public/assets/qti-conformance/` and replaces the
placeholder in the `*.todo.stories.ts` with a story whose play function asserts the criterion.

| Criterion                    | Delivery must                                               | Today       | Phase  |
| ---------------------------- | ----------------------------------------------------------- | ----------- | ------ |
| T4-L1-D1/D2, T7-L1-D1/D2     | test → part → section → item, linear and individual         | passes      | kept   |
| T14-L1-D1                    | restore responses after the session is discontinued         | passes      | T1     |
| T12-L2-D1                    | 8 items in 3 sections                                       | passes      | T1     |
| S9-L2-D1                     | a section from `qti-assessment-section-ref`                 | passes      | T1     |
| S4-L2-D11, S4-L2-D12         | a nonlinear part; both sections visible                     | passes      | T1     |
| Elective T4 (no IDs)         | items 1–3 nonlinear, 4–6 linear: one mode per part          | modes pass  | T1, T7 |
| Elective T7 (no IDs)         | nested sections taken in a fixed order                      | passes      | T1     |
| S1-L2-D1, S1-L2-D2           | `allow-skipping` per section, true and false                | passes      | T3     |
| T5-L2-D1                     | unlimited attempts set on the test part                     | passes      | T3     |
| S3-L2-D1, S3-L2-D2, S4-L2-D1 | select 2 of 3 (with and without a required item), reshuffle | passes      | T4     |
| T2-L2-D1                     | a 60-second test limit, the time remaining shown            | placeholder | T5     |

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

Plan: to write before the phase starts. Scope: `qti-test`, the T3 machine.

- [ ] `min-time`, `max-time` and `allow-late-submission` on the test, part, section and item-ref.
- [ ] `duration` counts `interacting` only; running out of time ends the item session or the part
      through the T3 machine.
- [ ] `timing` and each item's `duration` in `DeliveryState`.
- [ ] Conformance: T2-L2-D1 passes; `spec/` stories for the limits on part, section and item-ref.

Done when: a time limit at each level ends what it limits, and `duration` excludes suspended time.

### T6. Scoring that follows `submission-mode`

Plan: [submission-mode-scoring.md](submission-mode-scoring.md) (#299). Was roadmap phase 7; it moved
here because simultaneous submission is not QTI without it. A simultaneous part is a paper exam
(decided 2026-12-01): responses are scored in the background on every change without ending an
attempt, no feedback shows, and submitting the part counts each item's one attempt and closes it.
`auto-score-items` is built in there; deprecating it elsewhere is roadmap 5 phase 5's.

- [x] `submitTestPart` in `@qti-components/delivery`, with vectors.
- [ ] `delivery` rules: one attempt and no feedback in a simultaneous part.
- [ ] `qti-test`: background scoring on change, part submission on `submit()` / `qc-test-submit`,
      `qc-test-part-submitted`, the lock, end attempts disabled in a simultaneous part.
- [ ] Conformance: a `spec/` story for a simultaneous part (scores present, no feedback and no
      attempt ended before submission; restored mid-part); the suite has none.

Done when: that plan's "Done when".

### T7. Test-part boundaries

Plan: to write before the phase starts. Scope: the navigation mixin, the T3 machine,
`test-processing.mixin.ts`.

- [ ] From T3: what the candidate sees of a closed item with `allow-review="false"` (the `todo`
      story in `spec/session-control`), and the navigation mixin's linear check reading
      `navigationRules`.
- [ ] Test parts follow each other: navigation stays inside the current part, leaving it ends the
      part (its item sessions close, a simultaneous part is submitted) and an earlier part cannot be
      entered again (info model §2.8.2).
- [ ] At the end of a nonlinear part with individual submission, unsubmitted responses are
      signalled, so a host can ask the candidate to submit or discard them.
- [ ] Test feedback per `access` and per scope, with "feedback" as a navigation target next to item
      and section. Its behaviour and specs are those of Citolab/qti-components#197 (open into
      `main`: `during` shows as soon as its outcome matches, `atEnd` becomes available when its test
      part or the test ends and opens through `<test-show-feedback>`); T7 moves that logic into
      `delivery`, from the model and the test outcomes, without changing it.
- [ ] Conformance: Elective T4 (leaving the nonlinear part) passes; `spec/` stories for leaving a
      part, unsubmitted responses and part feedback.

Done when: a two-part test cannot navigate back into part 1, and each part's feedback shows at its end.

### T8. The processing order between items

Plan: to write before the phase starts. Scope: `test-processing.mixin.ts`,
`internal/item-sequencing.ts`, the T3 machine.

- [ ] Branch rules treat a section merged from a `qti-assessment-section-ref` as a leaf (info model
      §7.5): a rule cannot target a section inside it. Found in T1 (S9-L2-D1).
- [ ] A `with-replacement` instance's variables are looked up as `Q01.2.SCORE` (info model §7.47),
      onto the clone `Q01#2`; plain `Q01.SCORE` is the last submitted instance with simultaneous
      submission. Found in T4.
- [ ] Test outcome processing runs after every submission: per item in an individual part, per
      part in a simultaneous one (info model §2.9).
- [ ] Leaving an item runs, in order: response and outcome processing, branch rules (item, then
      sections from the inside out, then the test part), pre-conditions on the target, then
      template processing of the next item (implementation guide §4.5.3).
- [ ] Pre-conditions and branch rules on a test part are always considered, also when the part is
      nonlinear; on items and sections only in linear parts.
- [ ] Sequencing reads the T1 model and test variables, not the live DOM.
- [ ] Response, outcome and template values and the interaction state move into `DeliveryState`;
      `testContext` no longer holds state.
- [ ] Conformance: `spec/` stories for branch rules and pre-conditions on item, section and part,
      each quoting implementation guide §4.5.3; the suite has none.

Done when: a branch rule on a test outcome set by the previous item fires, and a part-level
pre-condition skips a part after a nonlinear one.
