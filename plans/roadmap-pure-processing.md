# Roadmap 3: response processing as pure functions

**In short:** this roadmap makes response, outcome and template processing pure functions, the same
code in the custom elements and under Node, checked by scoring vectors every engine runs (the .NET
one too).

The third sub-roadmap (see [ROADMAP.md](ROADMAP.md)): response, outcome and template processing as
pure functions that run in the browser and under Node, from the same code. It starts when
[roadmap 1](roadmap-qti-navigation.md) is done and runs next to roadmap 2 (the CitoTestUit pilot,
which scores with the .NET [qti-scoring-engine](https://github.com/Citolab/qti-scoring-engine)), in
`qti-processing` only. The rules in [ROADMAP.md](ROADMAP.md) → "In every phase" apply. Plans are
written before each phase starts.

## The design

- **Value rules per operator**: `and(values)`, `equal(a, b, attrs)` and so on, with QTI's NULL and
  cardinality rules, no element involved. Much of this is already in the operators' mixins.
- **One evaluator that walks the XML**: it reads only `localName`, attributes and children, and
  calls the operator for each node. A custom element in the browser and an `@xmldom/xmldom` node in
  Node are both an `Element`, so the same evaluator walks both.
- **A custom element's `calculate()` calls the evaluator** and behaves as it does now.
- **The rule that makes it work**: the evaluator reads attributes, never properties of an upgraded
  element, and gets variables from a `ctx` passed in, never from Lit context or `closest`.
- It plugs into roadmap 1's processing seam (T0), so `delivery` does not change.
- **Scoring vectors, shared between engines**: like roadmap 1's `test-model.vectors.json`, one
  language-neutral JSON file of cases that every scoring engine runs as its test, so the JS
  evaluator and the .NET qti-scoring-engine (and any later engine) are checked against the same
  expected outcomes. Two levels: an item (item XML + a candidate's responses → the outcome
  variables) and a test (test XML + the outcomes per item → the test outcomes). Each case has a
  plain-language name. Seeded from the .NET engine's `Scoring.Tests/Resources` and the 1EdTech
  conformance fixtures in `apps/e2e`; a difference between engines is a bug in one of them, or a
  question for `.claude/rules/qti-spec.md`.
- **One NULL table, checked exhaustively**: a language-neutral JSON file with, per operator, what it
  gives when an operand is NULL, each row with its spec section (info model §2.11.3) or, where QTI is
  silent, its entry in `qti-decisions.md` (Q-73 for the two mapping operators). One definition of NULL
  for all of them: no value, an empty string, an empty container (§2.11.3.34). For the logic operators
  the check runs every combination of true, false and NULL up to three operands, so for those sizes it
  proves the rule instead of sampling it.
- **Property tests** for the operators with too many inputs to enumerate (containers, mappings,
  numbers): generated inputs against a rule from the spec, with a fixed seed in CI so a run repeats.
  They add evidence, not proof. A failure they find is reduced to its smallest case and saved as a
  scoring vector, so every engine gets it.
- Neither says that we read QTI correctly, or that the elements are wired up: the spec references, the
  conformance stories and the `test-navigation` specs stay. A formal model (Lean, Dafny) is not
  planned.

What has to move, read from source on 2026-10-30: 76 operators and about 4,600 lines; 46 files
read variables through Lit context, `closest` or the item; 20 use `@property`; rules such as
`qti-set-outcome-value` write into the item; `qti-response-processing` substitutes its template in
the DOM; `qti-assessment-item` resets outcomes and keeps `numAttempts` and `completionStatus`.

## Status

| #   | Phase                                     | Needs | Status |
| --- | ----------------------------------------- | ----- | ------ |
| P1  | A vertical slice: `match_correct`         | none  | todo   |
| P2  | Every operator                            | P1    | todo   |
| P3  | Templates and the steps around processing | P2    | todo   |

"none" means nothing beyond roadmap 1.

## Phases

### P1. A vertical slice: `match_correct`

- [ ] The evaluator, `ctx`, and the operators the `match_correct` template needs (about ten), as
      pure functions; their elements call them.
- [ ] The slice runs under Node on `@xmldom/xmldom` and in the browser, on the same cases.
- [ ] The .NET engine's test resources (`Scoring.Tests/Resources`) as the check: the JS evaluator
      scores them as the .NET engine does.
- [ ] The scoring-vector format (see the design), with the `match_correct` cases as its first
      vectors; the JS evaluator runs them, and the qti-scoring-engine can run the same file.
- [ ] The NULL table's format, with the rows of the slice's operators, and the exhaustive check over
      true, false and NULL for its logic operators.

Done when: a `match_correct` item scores the same in the browser, under Node and in .NET.

### P2. Every operator

- [ ] The remaining operators and rules, each checked against the .NET cases that cover it; the
      ones .NET does not cover keep their own specs. Every checked case becomes a scoring vector.
- [ ] The NULL table has a row for every operator; a spec fails when an operator has none. The rows
      run as specs, the logic operators exhaustively.
- [ ] Property tests for the container, mapping and numeric operators, among them: the order of a
      `multiple` container never changes `qti-match` or `qti-map-response`; a repeated value never
      changes a mapped score; a mapped answer stays within `lower-bound` and `upper-bound`, and no
      answer gives 0 (Q-73). The library (fast-check, for example) is chosen in the phase's plan.
- [ ] No operator reads a property of an upgraded element or a Lit context.

Done when: the evaluator scores every .NET case the browser scores, under Node, and the NULL table
covers every operator.

### P3. Templates and the steps around processing

- [ ] Template substitution on the XML, before evaluation, not in the DOM.
- [ ] Resetting outcomes, `numAttempts` and `completionStatus` in the evaluator, so
      `qti-assessment-item` only calls it; outcome processing of the test the same way.
- [ ] An export from `@qti-components/processing`, experimental until a server uses it.

Done when: `qti-assessment-item` and the test call only the evaluator, and a Node script scores an
item and a test with no browser.
