# The main roadmap

Everything we plan to build on `next`, and everything QTI 3 has that we do not support yet, in one
place. Work that is ready to build is a sub-roadmap with phases; the rest has a slot here (see
"Not yet in a sub-roadmap"), so nothing we miss is out of sight. This file also holds what the
sub-roadmaps share: the guardrails, the rules for every phase and what was found.

## The sub-roadmaps, in order

| #   | Roadmap                                                                     | Starts                     | Release                                               | Status |
| --- | --------------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------- | ------ |
| 1   | [QTI test navigation](roadmap-qti-navigation.md) (T0–T9)                    | after G1; now              | 10.0 (T0–T6, T8); T7, T9 in 10.x                      | doing  |
| 5   | [The host API major](roadmap-host-api.md) (phases 2–18)                     | now, next to 1             | 10.0 (2, 3, 5, 6, 10–15, 17, 18); 4, 8, 9, 16 in 10.x | doing  |
| 6   | [Behaviour spec and accessibility](roadmap-behaviour-spec.md)               | now, next to 1 and 5       | 10.x; F-10 and F-11 in 10.0                           | todo   |
| 2   | CitoTestUit server pilot (below)                                            | after 10.0, when 1 is done | 10.x                                                  | slot   |
| 3   | [Response processing as pure functions](roadmap-pure-processing.md) (P1–P3) | after 10.0, next to 2      | 10.x                                                  | todo   |
| 4   | [Adaptive selection (CAT)](roadmap-adaptive-selection.md) (A1–A4)           | when roadmap 2 is done     | 10.x                                                  | todo   |
| 7   | [The server harness, `apps/server`](server-harness.md) (N1–N5)              | not decided (Q2 there)     | none: a private app; N5 after roadmap 3               | todo   |

The numbers stay as they were (the plans and code comments name them); the order of the rows is
the order of the work. See "Releases" below.

```mermaid
graph LR
  G[G Guardrails] --> R1a[1: T0-T6, T8]
  G --> R5[5 Host API, 10.0 phases]
  R1a --> V10{{10.0}}
  R5 --> V10
  V10 --> R2[2 CitoTestUit server pilot]
  V10 --> R3[3 Pure processing]
  R2 --> R4[4 Adaptive selection]
  V10 --> R6[6 Behaviour spec and accessibility]
  G -. G4 accessibility gate .-> R6
  R1a -. delivery package .-> R2
  R3 -. scoring under Node .-> R2
  R1a -. delivery package .-> R7[7 Server harness]
  R3 -. pure processing, N5 .-> R7
  R7 -. blueprint .-> R2
```

- **1** makes QTI 3 test parts complete: navigation and submission mode, item session control, the
  processing order between items, test-part boundaries, selection, ordering and time limits. Its
  rules live in `@qti-components/delivery`, a public package (0.x) with no browser globals, so
  they can run on a server.
- **2** tries server delivery with CitoTestUit: the same `delivery` code on a Node server, the
  browser sending commands and showing what the server answers. Scoring is the .NET
  [qti-scoring-engine](https://github.com/Citolab/qti-scoring-engine): the client sends only the
  responses, the server reads default outcomes from the item XML and returns the outcomes. The
  engine reads QTI Results Reporting 2.x `assessmentResult`s, so the pilot has one adapter from the
  session state to that envelope and back (or the engine gets a JSON endpoint). A slot until it
  gets a plan.
- **3** makes response, outcome and template processing pure functions, the same code in the
  custom elements and under Node. Not needed by 2, which scores in .NET; it runs next to it.
- **4** adds `qti-adaptive-selection`: a section whose items an external CAT engine chooses (IMS
  CAT 1.0), on 1's model and lifecycle.
- **5** builds the host API in [host-api.md](host-api.md) and ships the major, 10.0, together with all of
  roadmap 1 (T0–T6, T8) instead of after roadmap 4 (decided 2026-11-18, widened 2026-11-30,
  narrowed 2026-12-04).
- **6** is the behaviour spec: how a candidate operates each interaction (keys, focus, roles,
  announcements), and the accessibility guidelines that go with it. Its plan is
  [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) (PR #359, merged 2026-11-18). Its S2
  needs the accessibility gate (G4); its docs go to the Astro site, its names are `qc-`, and what
  hosts see of its message catalogue is decided in `host-api.md`. It ships in 10.x minors, F-10
  and C2 included, and does not hold up 10.0 (decided 2026-11-30).
- **7** is the server harness (added 2026-12-04, with the user): `apps/server`, a private reference
  server in the monorepo that runs `delivery` behind HTTP and scores with today's processing in
  JSDOM, later with roadmap 3's pure processing, checked against the same scoring vectors that
  decide whether the .NET qti-scoring-engine can be a backend. JavaScript first. Its plan is
  [server-harness.md](server-harness.md); it is the blueprint for roadmap 2's server, which stays
  in its own repo, and qti-express stays outside as an archive.

The guardrails (G) and browser compatibility (B) run next to all of them. The licence stays GPL-3.0 (decided 2026-10-30).
Results Reporting is out of scope (decided 2026-10-30); it has a row below.

## Releases: 10.0, 10.x, 11

Decided with the user on 2026-11-18. 10.0 ships as soon as the public surface is final, so hosts
and QTI-Editor can run it in production and find problems early; the work that does not change the
surface follows in 10.x minors.

Widened on 2026-11-30: 10.0 is **QTI 3 test navigation complete, with a stable host API** for
third-party implementors (Stampino templates, the `qc-` events, the elements' API, plugins).
So all of roadmap 1 (T0–T8) and all of roadmap 5 (phases 2–16) ship in 10.0, with the
JSDoc check from G5. This replaces "T3–T8, phases 9 and 16 in 10.x". It also settles T8's last
step: `testContext` stops holding state in the major, not in a minor. Roadmap 6 is out of 10.0.
CitoTestUit, QTI-Editor and Examenkompas run the `10.0.0-next.x` prereleases while this is built
and must run 10.0 on the day it is released (roadmap 5, phase 11). PeilingLezen is not updated
to 10.0.

Narrowed on 2026-12-04, with the user: 10.0 is **what the day-one hosts need, every break, and
everything we support working as QTI says**. It does not have to cover every QTI feature.

- What the hosts need (survey 2026-12-04 of `plans/host-migration/*.md` and of the hosts' source and
  fixtures in PrototypesQTI, not of production content; QTI-Editor's app repo not read): one test
  part, nonlinear and simultaneous; no time limits, branch rules, pre-conditions, test feedback,
  PCI or adaptive items. QTI-Editor uses the item level only.
- Every break stays in 10.0, used by a host or not, because 10.x is additive only.
- Additive work moves to 10.x: roadmap 1 T7 (test-part boundaries) and T9 (the built-in
  `duration` variables, moved 2026-12-04), roadmap 5 phases 4, 8, 9 and
  16, G3 and the rest of G5. This takes back part of the 2026-11-30 widening (phases 9 and 16, G5's
  JSDoc check), at little cost to third-party implementors, since 10.x only adds.
- Every deviation from QTI in a feature we support is fixed in 10.0 (roadmap 5 phase 18), F-10 and
  F-11 included: a change we would otherwise ship as a fix in 10.x is pulled forward.
- A QTI support matrix ships with 10.0 (roadmap 5 phase 17): generated from the XSD, the CEM and
  the conformance stories, so every supported and every unsupported element and attribute is
  listed and CI fails when it drifts. Multi-part tests are listed as partial until T7, the built-in
  `duration` variables until T9.

- **Until 10.0**, QTI-Editor and test hosts follow the `10.0.0-next.x` prereleases (`@next` on npm)
  or the pkg.pr.new build of a PR.
- **10.0: the surface final, what we support as QTI says.** Everything that renames, removes or
  reshapes a member, changes what is stored, or adds a required import; what the day-one hosts
  need; and no deviation from QTI in what we support:

  - roadmap 1: T0–T6 and T8 (done; T8 is the processing order, outcome processing after each
    submission included);
  - roadmap 5: phases 2, 3, 5 and 12 (done), 6, 10, 11, 13, 14, 15, 17 (the support matrix) and 18
    (the deviations fixed);
  - guardrails: the part of G5 that phase 17 needs (every registered element in the CEM).

  A renamed member keeps its old name as a deprecated alias for one major.

- **10.x: minors, no breaks.** Roadmap 1 T7 and T9; roadmap 5 phases 4, 8 (additive only; removing
  `item-container` members waits for 11), 9 and 16; roadmaps 2, 3 and 4; roadmap 6 except F-10 and
  F-11 (keyboard, announcements, focus, select-then-place, C2); browser compatibility (B);
  guardrails G2, G3, G4 and the rest of G5. C2 (the PCI frame keeps its native role) is a change
  towards the accessibility guidance, so it is a fix (next bullet), with its host-migration entries.
  `@qti-components/delivery` stays 0.x on its own version line, so its state and commands may
  still change.
- **A change towards QTI behaviour is a fix, not a break** (decided 2026-11-18): `allow-review` or
  `validate-responses` taking effect, no return to an earlier test part, branch rules in QTI's
  order. We never promised the non-QTI behaviour, so such a change is a minor in 10.x, with a
  host-migration entry for every host it touches.
- **11** removes the deprecated aliases (the `cito-` names, the old element names, `test-url`,
  `testContext`, `sessionContext`, `stampContext`, …).

F-10 is decided ([host-api.md](host-api.md) → Decided) and ships in 10.0 (2026-12-04). F-11 (the
order response while a gap is open) moved from 11 into 10.0 on 2026-12-04; it is still open with
colleagues ([host-api.md](host-api.md) → Open decisions) and must be decided before phase 18 ends.

## Not yet in a sub-roadmap

What QTI 3 has that no sub-roadmap builds yet. Read from the elements the library registers and the
names its source mentions on 2026-10-30, not run against the conformance suite; each row is
checked when it gets a phase.

| QTI                                                                                                                                                                                                                         | Today                                                | Slot                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | -------------------- |
| Results Reporting (`assessmentResult`, `itemResult`, `testResult`)                                                                                                                                                          | not supported                                        | out of scope for now |
| Template rules: `qti-template-condition`, `qti-set-default-value`, `qti-template-default` on the item-ref                                                                                                                   | not found in source                                  | after roadmap 5      |
| Template content: `qti-template-block`, `qti-template-inline`                                                                                                                                                               | not found in source                                  | after roadmap 5      |
| `qti-outcome-processing-fragment`, `qti-variable-mapping`                                                                                                                                                                   | not found in source                                  | after roadmap 5      |
| `qti-drawing-interaction`                                                                                                                                                                                                   | not found in source                                  | after roadmap 5      |
| Companion materials: `qti-calculator`, `qti-protractor`, `qti-rule`                                                                                                                                                         | not found in source                                  | after roadmap 5      |
| Accessibility catalogs and PNP: `qti-catalog-info`, `qti-catalog`, `qti-card`                                                                                                                                               | mentioned, not registered                            | after roadmap 5      |
| `class` and `data-*` on `qti-assessment-section-ref` (§7.5): carried onto the merged section; QTI does not say whether the reference's or the section's win (suggested: merge `class` tokens, the reference's `data-*` win) | dropped on merge (found in roadmap 1 T1, 2026-11-27) | not decided          |

Not QTI features, but slots of their own:

| What                                                                                              | Today                              | Slot                       |
| ------------------------------------------------------------------------------------------------- | ---------------------------------- | -------------------------- |
| A processor for response, outcome and template processing without the DOM                         | processing runs as custom elements | roadmap 3                  |
| `test-container` holding only the current item, not the whole test                                | the whole test is in the DOM       | roadmap 2 (CitoTestUit)    |
| A .NET port of `delivery`, checked against roadmap 1's test vectors                               | none                               | after roadmap 2            |
| [Feature modules](feature-modules.md): load only the QTI a test uses; to investigate, API-neutral | every feature always bundled       | decide with T8; after 10.0 |
| The import checker, `@qti-components/import` ([qti-import.md](qti-import.md))                     | none: the player checks nothing    | not decided; needs T6      |

Test navigation (everything about moving through a `qti-assessment-test`) is in roadmap 1's "QTI
test support" table; adaptive selection is roadmap 4.

## How phases work

Each phase is one branch, one worktree and one PR into `next` (or one PR per step, where it says
so). Once 10.0 has shipped, a 10.x phase goes into `main`, which then holds 10.x, and `next` holds 11. The PR that ships a phase sets its status in its roadmap and ticks its steps in the same
commit, so no roadmap runs behind the code. A phase starts only when everything in **Needs** is
`done`. When something found in a phase changes a decision, the decision goes into `host-api.md`
and the phase gets a line under **Found** here.

## Decided before the phases: the accessibility gate

Decided 2026-10-28; built in the guardrails work (G4). Not built yet.

Every story is checked by axe (`@storybook/addon-a11y`), and a violation fails the story, locally
and in CI: `a11y: { test: 'error' }` in `.storybook/preview.ts`, which today has `'todo'` locally
and `'off'` in CI, so axe fails nothing.

A story opts out only with the `a11y-todo` tag and a reason that names an issue or a phase:

```ts
export const Default: Story = {
  // a11y-todo: #412 hotspot areas have no accessible name
  tags: ['a11y-todo']
};
```

- The tag is `a11y-todo`, never `todo`: `todo` means "placeholder", and vitest skips those stories
  entirely.
- One story at a time: never on a file's `meta`, and never by switching off a single axe rule.
- The tagged stories are the list of known violations. It is visible in the sidebar as a badge
  (`.storybook/manager.ts`, next to `todo` and `xfail`) and through the tag filter, and it only
  shrinks. The stories that fail when the gate goes on get the tag, with a reason that names this
  work.

How it is enforced:

- `.storybook/preview.ts`:
  - a `beforeEach` turns the tag into `parameters.a11y.test = 'todo'` (the addon reads only the
    parameter, never tags);
  - an `afterEach` fails a tagged story once its axe report is `passed`
    ("axe passes now: remove the a11y-todo tag"), so a fix must remove the tag.
- `story-policy.spec.ts` fails on an `a11y-todo` tag with no `// a11y-todo: #123 …` or `phase N`
  reason above it.
- Review catches a new story that arrives with the tag; nothing else stops it.

To check when building it:

- whether `parameters` changed in the project's `beforeEach` reach the addon's `afterEach`;
- whether the project's `afterEach` runs after the addon's, so the report exists when it looks.

If not, the stale check moves into a vitest setup file, as `.storybook/vitest.vrt.setup.ts` does.

## In every phase

- A changeset: `major` when it breaks, otherwise `minor` or `patch` (`next` is in pre mode). A change
  towards QTI behaviour is not a break: `minor`, with host-migration entries (see Releases).
- A host-migration entry for every host that uses a member the phase touches, linked from the changeset.
- A contract story for every member the phase adds or changes (#240), so roadmap 5's phase 10 only closes gaps.
- Stored state keeps restoring: a phase that changes what `qti-test` stores or restores keeps every
  9.x state restoring (the stored-states spec, from T1e), derives or defaults each field that
  version 1 lacks and says how, and never drops a state silently.
- A renamed or moved story moves its VRT baseline; a re-blessed PNG is checked, not trusted.
- Where the code and QTI disagree, QTI wins, in this order (decided 2026-10-28; it replaces "follow
  the suite literally"): the XSD for structure, then the spec text for behaviour, then the 1EdTech
  conformance suite. When two of them disagree, present the evidence and ask; never pre-pick a
  deviation or add a non-QTI switch to keep old behaviour. Hosts that break get a host-migration
  entry instead.
- The rules in `CLAUDE.md` and `.claude/rules/` apply to every phase; a phase that has to break one
  says so in its PR and changes the rule in the same commit.
- `next` has no required checks, so `gh pr merge --auto` merges at once: wait for CI to pass
  (`gh pr checks <n> --watch --fail-fast`), then merge.

## G. Guardrails: the rulebook and its checks

Plan: this section. Decided with the user on 2026-10-28, topic by topic; the decisions are the rules
in `CLAUDE.md` and `.claude/rules/`. Each step is its own PR into `next`.

- [x] **G1** One rulebook and the Claude setup (PR #352): `CLAUDE.md` is the one instruction file (`AGENTS.md`,
      `SKILLS.md` and `.github/skills/` folded in), path-scoped rules, permissions and git hooks for
      Claude, skills, two read-only reviewer agents, `.mcp.json` with the QTI servers.
- [ ] **G2** `guidance-references.spec.ts` (every path and script a rule names exists) and
      `story-policy.spec.ts` (suffix taxonomy, one docs story per component, `query-exception:`,
      reasons on `todo`/`xfail`/`a11y-todo`, the `storySort` table of contents), each with a
      shrink-only list of today's violations.
- [ ] **G3** Every fixture validates against the QTI 3 XSD (pinned to the suite's version); first
      measure which Invalid Examples the XSD rejects, the rest are rejected by the runtime and their
      stories assert it.
- [ ] **G4** CI gates: `tsc` over stories, specs and tools; the accessibility gate above; `astro check`
      and build; changeset presence; Chromatic removed; and, once confirmed, `prettier --check`,
      stylelint over `*.styles.ts`, ESLint on `tools/**/*.mjs`, code under `docs/` out of the skip
      filter.
- [ ] **G5** The design-system contract as specs, generic over the CEM: every `part=` has `@csspart`
      and every `:state()` has `@cssstate`; interactions work with no theme; states never reflow;
      the `--qc-*` inputs the theme reads equal the tier-1 list and the Theming page; JSDoc on every
      host-api member; the CONTRACT §6 VRT guard restored.

Done when: CI fails on a broken rule reference, a story outside the taxonomy, an invalid fixture, an
axe violation without `a11y-todo`, a type error in a story or spec, and an undocumented part or state.

## B. Browser compatibility and the readiness banner

Plan: this section, added 2026-11-02; not decided step by step yet. Each step is its own PR into
`next`.

First the latest stable Safari, Chrome and Firefox, and the current Firefox ESR. The legacy
baseline is Safari 16.4+, Chrome 111+ and Firefox 121+: proposed minimums that look reachable
with polyfills and small fixes, to be verified. It includes first-generation iPad Pros on iPadOS
16.4 or later; a Chromebook follows its installed Chrome. `.browserslistrc` has the Safari/iOS 16.4
floor today (unguarded `attachInternals`), not the Chrome and Firefox ones.

- [ ] **B1** Close the gaps on the baseline. Keep the custom-state shim and the CSS transforms: they
      fix custom states, not compatibility as a whole. Cover what is left in popovers, dropdown
      positioning, theme colours, scoped styles and correction-state styling.
- [ ] **B2** Verify on the baseline, a real first-generation iPad Pro included: answer selection,
      dropdowns, drag and drop, validation, navigation, and submitting and restoring responses.
      Document the known limitations.
- [ ] **B3** An optional `<test-browser-support>` in `qti-extended` that shows a readiness banner once
      the polyfills have initialized:

  - green: every capability the test needs works, verified fallbacks included;
  - orange: optional functionality is missing, or compatibility is not verified;
  - red: a required capability is missing and the test cannot run reliably.

  It detects capabilities and behaviour, never browser names: `CSS.supports()`, API checks and
  small behavioural probes. `named-feature()` is an optional enhancement; its absence never rejects
  a browser.

Done when: the baseline passes the essential test-taking flows, the known limitations are
documented, and the banner reports readiness against what the test actually needs.

## Found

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
  back on the next view change. The `show-solution` gap it found is a phase 18 step (10.0).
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

Things a phase found that changed the plan, in either roadmap. Newest first.

- 2026-12-04: roadmap 5 phase 2 left two tooling gaps. `pnpm run tsc` fails locally on Starlight's
  own `rehype-file-tree.ts` (TS7030, in `node_modules`), and CI runs no `tsc` at all, so a type
  error outside a built package goes unseen. A CI test shard was cancelled at its 15-minute timeout
  because "Install Playwright" (`--with-deps`, apt) stalled about 13 minutes; a rerun passed.
  Neither is release scope; both slow a release.
- 2026-12-03: roadmap 5 phase 3 found that "hosts load the correction paint themselves" cannot mean a
  page stylesheet: the theme lives in the container's shadow root. With the user: the sheet goes in
  the container's `<template><style>`, published as `corrections-css` (a string) and
  `corrections.css`, and it restates the theme's layer order (`host-api.md` → Decided). No core code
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
  Phases 2, 3, 6, 7 and 14 no longer wait for it. `host-api.md` → Decided marks the fold withdrawn.
- 2026-10-30: `computedContext` is read from the live DOM, mishandles nested sections, carries four
  of seven session-control attributes and reads `navigation-mode` off sections, which QTI
  defines on the test part only; the T track (T1–T3) fixes that.
- 2026-10-28: the Theming page set `--qti-spacing` and lacked ten tier-1 inputs; fixed by hand, and
  the reason for phase 12.
- 2026-10-27: `allowReorder` defaults to on (`config.context.ts:73`), not off (phase 5).
- 2026-10-27: the corrections package subclasses `TestNavigation`, so phase 3 needs phase 1's extension point.
  Settled 2026-12-01: phase 1 was dropped, so `TestNavigation` keeps it (`host-api.md` → Decided).
- 2026-10-27: `testHostContext` is also read by `test-container` and the item-refs; it stays, narrowed (phase 1).
