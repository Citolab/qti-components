# Found: what the phases found that changed the plan

Moved out of ROADMAP.md ("Found") on 2026-12-14 without changes. Things a phase found that changed the plan, in either roadmap. Newest first.

A phase that finds something that changes a decision adds a line here; the decision itself goes into
`host-api-decisions.md` → Decided (ROADMAP.md → How phases work).

- 2026-12-18: roadmap 5 phase 8 moved back into 10.0 and built in one PR (user): the `qti-item`
  upgrade was fragmenting over small PRs. Building it found that the answer-key requests cannot be
  the core's (`core-boundary.spec.ts`), so the corrections package declares them; that an item set
  as XML was never shuffled (Q-69); and that a PCI conformance story attached its console listener
  too late once the item rendered sooner. `showSolution` on `qti-item` was dropped (Q-70).

- 2026-12-18: roadmap 5 phase 26 added with the user, who asked whether the host tests should move
  to qti-player and then chose to do 11's removals in 10.0. A search found 8 tests and stories in
  qti-components written around a named host (Kennisnet, CitoTestUit, Examenkompas,
  PeilingLezen), and ~23 deprecated names in host-api.md plus the `--cito-*` / `--test-button-*` theme fallbacks. Two removals have no replacement yet
  (`item(id)`, `qc-item-transform` on `qti-item`): phase 26 A0. 11 has nothing planned.

- 2026-12-11: roadmap B rewritten with the user, who asked whether old-browser tests should move
  to qti-player. Running the suites in Chrome for Testing 120 and 125 (B3) showed that the code
  needs anchor positioning, `light-dark()`, `round()` and `@scope` without a fallback, so the
  2026-11-02 legacy floors could not be reached by closing small gaps. Decided: Safari and iPadOS
  from 17.5 with an anchor-positioning fallback (B1), Firefox from 147 with ESR 153, the Chrome rule
  written in B4; the old-browser code and the `LEGACY=1` tooling go in 10.x (B5); cross-browser
  tests and screenshots move to qti-player (B6–B8).
- 2026-12-11: roadmap 5 phase 20 (the Kennisnet flow in the qti-player wikiwijs example) left three
  findings. `submit()` not closing an individual part's items is roadmap 1 T7 (Q-60). Which items
  changed since their last check, and whether a hand-scored outcome was set yet, are rows under
  "Not yet in a sub-roadmap", not decided. The SCORE of 0 without a default is QTI's (info model
  §4.5), not a bug.
- 2026-12-10: the Q5 stories (roadmap 5 phase 17) found that extended text renders
  `format="xhtml"` as plain text and has no `qti-counter-up`/`qti-counter-down`. Both go to 10.x
  (user): `xhtml` is a deviation until then (Q-58, the support matrix shows `@format` partial); the
  counters are not supported yet, so no deviation.
- 2026-12-07: roadmap 5 phase 14 dropped (user). Nothing is renamed: our elements (`test-*`,
  `item-*`, `qti-test`, `qti-item`), the `qti-` events we send, the `data-qti-*` attributes and the
  `--qti-*` properties keep their names. A rename of our 38 elements to `qc-` with aliases was built
  and undone before merging: too many renames for too little gain. New names that are ours stay
  `qc-` (`CLAUDE.md`). This also ends the 2026-12-04 finding below about `qti-shared-stimulus`,
  which is a class authors write, not ours.
- 2026-12-07: open issues triaged with the user. Closed what is done, decided or too broad; folded
  the concrete rest into phases: #256 (phase 4), #244 and #19 (phase 9), #251 (phase 10), #252
  (phase 16), #301 (phase 17), #342's open question (phase 18), #250 (G4), #326 (B1), #322 (T7),
  #242 (a slot under "Not yet in a sub-roadmap"). Kept open: #255 (correction display after a
  runtime response change) and #340 (port the boolean-condition fix to 9.x). #341's
  `count-attempt` decision is logged as Q-51.
- 2026-12-07: open PRs triaged with the user. #365 (roadmap 6 Q2, C2: the PCI frame keeps its
  native role and gets its own name) merged into `next`, so it ships in 10.0, not 10.x. #381's
  comment plugin is a row under "Not yet in a sub-roadmap"; #387's study is covered by
  [feature-modules.md](feature-modules.md), and "roadmap 7" is now the server harness. #324's
  `test-next` crash on a late connect is fixed on `main`. #197 (test feedback per `access`) stays
  open as the source for roadmap 1 T7.
- 2026-12-07: issue #393 (`qti-multiple` does not flatten a container argument) is a deviation in
  what we support, so a roadmap 5 phase 18 step (10.0) with `qti-ordered`, which has the same code.
- 2026-12-04: the built-in `duration` variables (info model §2.2.2.2), found in roadmap 1 T5 and
  handed to T8, move to a new phase T9 in 10.x (user): no day-one host reads them, giving them a
  value is a change towards QTI (a minor), and they can reach expressions without changing what is
  stored. Until then a deviation, Q-50, listed as partial in the support matrix (phase 17).
- 2026-12-04: roadmap 1 T8d2 (#414) keeps only the values on a live `DeliveryState` (T8 decision 7):
  the lifecycle, the time and the position stay where they are, and the state's fields for them are
  placeholders. Moving them is internal and breaks nothing, so 10.x. Its characterization spec
  (`apps/e2e/src/tests/qti-test-state-json.spec.ts`) answers items through the shadow root and an
  `@internal` member, against `tests.md`, until a public way to answer an item exists; rewrite it
  then, 10.x.
- 2026-12-04: roadmap 5 phase 3 (PR 4) found, for 10.x: `test-show-correct-response` does not show
  what a host asked with `qtiTest.showCorrectResponse(true)` (it still reads "Show"), and on a
  `qti-item` with `showCandidateCorrection(true)` in force, verdicts a changed answer cleared come
  back on the next view change. The `show-solution` gap it found is a phase 18 step (10.0), moved to 10.x
  with the rest of the solution state ([show-solution.md](show-solution.md), 2026-12-10).
- 2026-12-04: roadmap 1 T5 and T6 left, besides the steps now in T7, T8 and phases 6 and 18:
  time limits run in `<test-navigation>`, so a `<qti-test>` without one measures nothing and ends
  nothing; the test's stopwatch runs only while an item is current, so time before the first item
  is on screen does not count (QTI counts navigation too); the CEM lacks `qti-test`'s mixin
  properties (`clock`, `state`, `requestTimeout`; the rest of G5 is 10.x). CitoTestUit, whose tests
  are simultaneous, never calls `submit()`, so no attempt is ever counted; that is the host's
  (`host-migration/citotestuit.md`). Read from source, not run.
- 2026-12-04: 10.0 narrowed with the user (Releases → "Narrowed on 2026-12-04"). The host survey
  found, for roadmap 5: CitoTestUit's and Examenkompas's T8d entries say "nothing breaks" and
  "recommended", but assigning `testContext` restores nothing in 10.0, so both are breaking;
  phase 10 would strip members hosts import that `host-api.md` does not list (CitoTestUit:
  `QtiAssessmentItemRef`, `asSeed`, `transformItemApi`, `transformTestApi`, `CustomElements`,
  `QtiPositionObjectInteraction`; QTI-Editor: the `menu-auto-size` mixin and the interactions'
  `/styles`); phase 14 renames the `qti-shared-stimulus` hook with no alias, and CitoTestUit's
  authored items carry it; phase 6 turns on Examenkompas options that are ignored today. The
  conformance audit found no QTI support statement anywhere, unsupported features silently
  ignored, and the deviations phase 18 lists. Read from source and fixtures, not run.

- 2026-12-04: roadmap 5 phase 2 left two tooling gaps. `pnpm run tsc` fails locally on Starlight's
  own `rehype-file-tree.ts` (TS7030, in `node_modules`), and CI runs no `tsc` at all, so a type
  error outside a built package goes unseen. A CI test shard was cancelled at its 15-minute timeout
  because "Install Playwright" (`--with-deps`, apt) stalled about 13 minutes; a rerun passed.
  Neither is release scope; both slow a release.
- 2026-12-03: roadmap 5 phase 3 found that "hosts load the correction paint themselves" cannot mean a
  page stylesheet: the theme lives in the container's shadow root. With the user: the sheet goes in
  the container's `<template><style>`, published as `corrections-css` (a string) and
  `corrections.css`, and it restates the theme's layer order (`host-api-decisions.md` → Decided). No core code
  sets a correction state, so all correction paint left the theme; the four verdict and answer-key
  mixins went with it.

- 2026-12-01: roadmap 5 phase 3 found most of #245 already done on `next`: no core package depends
  on the corrections package and `ConfigContext` no longer declares its options. What was left: the
  answer-key rules in four interaction stylesheets, the answer-key element in text-entry, and the
  package named in core comments. With the user: the correction paint leaves `qti-theme` for the
  corrections package, which hosts load themselves; the corrections VRT moves into that package
  (`tests.md` changes with it); its two options become attributes in phase 6, with the rest.
  `core-boundary.spec.ts` in the corrections package now fails when the core names it.

- 2026-11-30: 10.0 widened with the user: QTI 3 test navigation complete (roadmap 1 T5–T8 pulled
  in from 10.x) and the whole host API (roadmap 5 phases 9 and 16 pulled in, with G5's JSDoc
  check), so third-party implementors get one stable target. T8's move of state out of
  `testContext` lands in the major. CitoTestUit and Examenkompas test it; PeilingLezen is not
  updated to 10.0.

- 2026-11-30: 10.0's scope was confirmed with the user: the final surface (roadmap 1's T0–T2, every
  roadmap 5 phase marked 10.0, G3), so 11 can be far away. Roadmap 6 left the 10.0 gate.
  F-10 and C2 are changes towards QTI and the accessibility guidance, so they ship as fixes in
  10.x. F-10 keeps its "no alias" decision. CitoTestUit, QTI-Editor and Examenkompas must run 10.0
  on the day it is released.

- 2026-11-19: roadmap 6 fitted to the others: its S2 needs G4 (without the gate, axe fails nothing
  in CI); its docs page goes to `apps/site` (roadmap 5 phase 16); everything it names is `qc-`
  (phase 14); the host-visible part of its message catalogue (I2) is host API, so it is decided in
  `host-api.md`.
- 2026-11-18: F-10 decided after checking TAO, QTI.JS and Amp-up (their source, not run) and
  QTI-Editor: order reads only `min-choices` and `max-choices`, with no alias. F-11 is not decided
  for 10.0: the order response keeps one entry per slot (`''` for an empty slot) and the question
  moves to 11, to discuss with colleagues; it touches the corrections package, and compacting would
  lose the positions in stored states. This replaces "NULL while a gap is open" in PR #359's F-11 row.
- 2026-11-18: 10.0 ships when the surface is final (roadmap 1 T0–T2, roadmap 5's surface phases,
  roadmap 6's F-10, F-11 and C2), not after roadmap 4; the rest is 10.x, and 11 only removes
  aliases. A change towards QTI behaviour is a fix. `computedContext` is the tree of the test,
  with helpers for flat readers; `stampContext` stays the stamp's flat view of the current part
  (T2a, T2d). The behaviour spec (PR #359) is roadmap 6.
- 2026-11-18: hosts' stored 9.x states must keep restoring on `next`. A 9.x `QtiTestState` is a
  slim copy of `testContext` + `sessionContext`, so stored contexts convert without loss. T1e gets
  a public converter and a spec over real saved states; every phase keeps it passing.
- 2026-11-02 (T1a): `qti-item-session-control` inherits per attribute (the spec text), not per
  element as the XSD defaults would suggest; the flat session-control fields go in this major (T1b);
  the model keeps document order (`content`); nested sections stay a flat list in `computedContext`,
  numbered in document order. The rendered test is not its XML: our test,
  part and section elements move `title` to `data-title`, so `test-navigation` reads the markup
  through an adapter until it gets the test document itself.
- 2026-10-30: `delivery` is public (0.x), not private; the pilot scores with the .NET
  qti-scoring-engine, sending only responses; response processing as pure functions is its own
  roadmap 3, next to the pilot; Results Reporting is out of scope. Adaptive selection and the host
  API major are now 4 and 5.
- 2026-10-30: the rules of roadmap 1 go into a private package, `@qti-components/delivery`, with no
  browser globals, to keep server delivery possible; a CitoTestUit server pilot is roadmap 2, so
  adaptive selection, the host API major and results reporting are now 3, 4 and 5.
- 2026-10-30: this file became the main roadmap: four sub-roadmaps in order (QTI test navigation,
  adaptive selection, the host API major, results reporting) and a table of what QTI has that none
  builds yet. Navigation gained T7 (test-part boundaries) and T8 (processing order).
- 2026-10-30: the one roadmap is split in two: QTI test navigation first (T1–T6, with phase 7 as
  T6), then the host API major (phases 2–16). Phase numbers are kept.
- 2026-10-30: phase 0 (land PR #347: host-api, this roadmap, the research plans) was done
  (0f2339a8) and is out of the table; 2, 5 and 12 need nothing.
- 2026-10-30: phase 1 (fold `test-navigation` into `qti-test`) is dropped; `test-navigation` stays.
  Phases 2, 3, 6, 7 and 14 no longer wait for it. `host-api-decisions.md` → Decided marks the fold withdrawn.
- 2026-10-30: `computedContext` is read from the live DOM, mishandles nested sections, carries four
  of seven session-control attributes and reads `navigation-mode` off sections, which QTI
  defines on the test part only; the T track (T1–T3) fixes that.
- 2026-10-28: the Theming page set `--qti-spacing` and lacked ten tier-1 inputs; fixed by hand, and
  the reason for phase 12.
- 2026-10-27: `allowReorder` defaults to on (`config.context.ts:73`), not off (phase 5).
- 2026-10-27: the corrections package subclasses `TestNavigation`, so phase 3 needs phase 1's extension point.
  Settled 2026-12-01: phase 1 was dropped, so `TestNavigation` keeps it (`host-api-decisions.md` → Decided).
- 2026-10-27: `testHostContext` is also read by `test-container` and the item-refs; it stays, narrowed (phase 1).
