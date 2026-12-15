# Roadmap 8: the basic profile and feature modules

**In short:** this roadmap is the basic profile and the feature modules (made 2026-12-14 from
roadmap 5 phase 19, with the user): a frontend-only `qti-test` without the advanced test features,
and the test features as modules, an experiment after 10.0 on a branch of its own.

A sub-roadmap (see [ROADMAP.md](ROADMAP.md)), made on 2026-12-14 with the user from roadmap 5 phase 19
and [feature-modules.md](feature-modules.md). It is an experiment after 10.0, on a branch of its
own (decided 2026-12-09): a frontend-only `qti-test` without the advanced test features, and the
test features as modules a test loads only when it uses them. The rules in
[ROADMAP.md](ROADMAP.md) → "In every phase" apply.

| What                                              | Where                                                     | Status          |
| ------------------------------------------------- | --------------------------------------------------------- | --------------- |
| The idea, the rule, the basic profile, the sizing | [feature-modules.md](feature-modules.md)                  | to investigate  |
| Phase 19: the steps of option (a), below          | this file (it was roadmap 5 phase 19; the number is kept) | parked          |
| The import checker's `basic` profile, I4          | [qti-import.md](qti-import.md) (roadmap I)                | waits for basic |
| Basic against the server, N4                      | [server-harness.md](server-harness.md) (roadmap 7)        | waits for basic |

```mermaid
flowchart LR
  V10{{"10.0 released"}} --> P19["19 basic profile,<br/>test features as modules"]
  FM["feature-modules.md<br/>(to investigate)"] -. sizing .-> P19
  P19 --> I4["I4 qti-import: basic profile"]
  P19 --> N4["7: N4 basic against the server"]
```

Not decided: whether feature modules are built at all (feature-modules.md → Questions to answer).
A basic that ships before 11 is an extra entry point.

## 19. The basic profile, an experiment after 10.0

**Parked (user, 2026-12-09).** Not in 10.0: after the release, an experiment on a branch of its
own, not on `next` ([host-api-decisions.md](host-api-decisions.md) → Decided). The steps below are the sizing of
option (a) and stay as the starting point; "10.0" in them reads "the experiment". A basic that
ships before 11 is an extra entry point, because removing a feature from `qti-test` is a break.

Sized 2026-12-08 ([host-api-decisions.md](host-api-decisions.md) → Decided, the basic profile). The sizing, with the
evidence and the open shapes, is [feature-modules.md](feature-modules.md) → Sizing option (a). Read
from source, not run. Needs: 10.0 released; roadmap 1 T8 (done). Scope: `qti-test`,
`qti-transformers`, `qti-delivery`, `qti-extended`, `apps/e2e`, the host-migration files, the site.

**Size.** One phase is about the size of phase 18: a handful of PRs. Steps 1 to 3 together are about
one phase; steps 4 and 5 are about one and a half more, because their code is woven through
`test-navigation.ts` (1029 lines, ~290 of them time or simultaneous), the state mixin and the
lifecycle, which phase 18 (the simultaneous deviation) and roadmap 1 T7 also change. All of (a) is
about 2½ phases, which points to (b), or to the partial (a): steps 1, 1a, 2, 3, 6 and 7 in 10.0
(about 1¼ phases), steps 4 and 5 in 10.x. Without step 1a, the time and simultaneous members stay
on basic until 11.

Not counted, because they only add and can come in a 10.x minor: the "end this now" command and a
`test-timer` fed from outside (feature-modules.md → "What basic needs instead").

**With test features as modules** (user, 2026-12-08; [feature-modules.md](feature-modules.md) →
Test features as modules). The count stays about the same; what changes is where each step ends:

- Step 1's scan is a check, not a loader: `buildTestModel` already reads every test-level tag, and
  compares it with the features that registered; an item does the same with its interaction tags.
  `qti-import` decides what loads, so nothing is imported at runtime.
- Steps 3 to 5 each end in a feature entry of its own (`qti-branch-rule`, `qti-time-limits`,
  simultaneous submission) instead of code moved into the advanced entry. The seams are the same
  work.
- New in step 1: the `features/` build, next to `dist/` and `cdn/` in the umbrella: one entry per
  feature, code splitting, Lit bundled into a shared chunk, a versioned folder; and one umbrella
  subpath per feature for bundler hosts. Shown to work with a throwaway build (feature-modules.md).
- The advanced entry is basic with every feature: one "everything" import.
- Step 6 adds the combination rule: each feature tested on top of basic alone, and everything
  together.
- A feature for more than one test part waits for roadmap 1 T7 (10.x).
- The import map and its bootstrap line are `qti-import`'s ([qti-import.md](qti-import.md) → The
  import map), not this phase's.

Under (a) these break, each a `major` with host-migration entries: the entries, the refusal,
selection no longer automatic in basic, and the time and simultaneous members leaving basic.

- [ ] **1. Entries and the refusal** (new seam). `@qti-components/test` registers basic;
      `@qti-components/test/advanced` registers today's `qti-test`; the umbrella's `/qti-test` is
      advanced. Each module declares what it covers (tags, attribute values); one scan on load
      refuses a test basic does not run, with the refusal event (open shape 4). The tag guard (open
      shape 2). Section-refs and `allow-review="false"` are refused here, without more code.
- [ ] **1a. The time and simultaneous members on the advanced class only** (partial (a) only;
      about a quarter of a phase). `clock`, `timingSaveInterval` and `pauseWhenHidden` are declared
      in `test-state.mixin.ts` and `qti-test.ts` on the shared base: their declarations move to an
      advanced subclass, and the woven code reads them through an optional interface with basic's
      defaults. `qc-test-time-up` and `qc-test-part-submitted` move out of `public-events.ts` into
      the advanced entry's `HTMLElementEventMap` augmentation. The logic stays where it is until
      steps 4 and 5, so removing it then is not a break.
- [ ] **2. The prepare hook; selection and ordering out of basic** (new seam). `prepare` on
      `qti-test`, before `postLoadTestTransformCallback` (`test-container.ts:138-148`); advanced
      plugs in `selectionAndOrdering()`. `qti-number-selected`, `qti-number-presented` and the
      section-ref resolve go to advanced; `qti-test-variables` reads the resolved test instead of
      `selectItemRefs`. `qtiTransformTest()` keeps its public methods.
- [ ] **3. Branch rules and pre-conditions out of basic** (small seam). An injected sequencer in
      `test-navigation.mixin.ts` (`_resolveNext`, `resolveFirstItem`): basic's is the following
      item; advanced's is T8b's `nextItem`. `qti-branch-rule`, `qti-pre-condition`,
      `item-sequencing.ts` and `qc-test-items-skipped` go to advanced.
- [ ] **4. Simultaneous submission out of basic** (half a seam: `submitTestParts?.()`). The lock,
      background scoring, end-attempt refusal, `scoreResponse()` and the last-submitted lookup move
      behind a part-submission hook; `qc-test-part-submitted` goes to advanced. The submitted values
      (T8d3) stay.
- [ ] **5. Time out of basic** (new seams, the largest). A follow-on-update hook in the derive, a
      stored-part hook in the state mixin (basic keeps `timing` unread and writes it back), the
      `time` field of `computedContext` added by the module; `clock`, `timingSaveInterval`,
      `pauseWhenHidden` and `qc-test-time-up` on the advanced class. `test-timer` and
      `test-time-up` document that they need advanced.
- [ ] **6. Tests.** Basic's own set on `Basic/T4-T7` and a refusal story per feature; about 30
      specs, 25 story files and 15 fixtures move whole to advanced, 15 to 20 files are split. Basic
      fixtures for the tests that use a feature only through their fixture
      (`test-startup.fixtures.ts`, the events, requests and outcomes API stories,
      `qti-test-state-json.spec.ts`), and a proof of outcome processing after each submission
      without a branch rule.
- [ ] **7. Hosts and docs.** Entries in `citotestuit.md` and `examenkompas.md` (advanced, or
      nothing if the umbrella stays full); `host-api.md` gains the two profiles; the site pages for
      time limits and selection say they need advanced.

Done when, for 10.0: a page that imports `@qti-components/test` alone renders the suite's `Basic`
tests, refuses `Advanced/T12` and `Advanced/S3-S4` listing what each uses, and its bundle has none
of the modules steps 2 and 3 move out; under partial (a), basic's public type has none of the
members step 1a moves. For 10.x (steps 4 and 5, or all of them under (a) in 10.0): the bundle has
none of the time and simultaneous modules either. The bundle check reads the build's metafile in
CI, which is new tooling for this phase.
