# The main roadmap

What we build, in which release, and what is still to decide. The sub-roadmaps hold the phases; this
file holds the overview, the release rules, what every phase follows, and what was found. Updated
2026-12-14.

## At a glance

| Release              | Lane                                   | What it is                                                                                                     | Status                      |
| -------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------- |
| **9.x**              | `main`                                 | fixes and non-breaking features for today's hosts, until 10.0 ships                                            | released as it goes         |
| **10.0** (the major) | `next`, as `10.0.0-next.x` prereleases | the host API final, every break, what the day-one hosts need, and what we support working as QTI says          | building; see "Before 10.0" |
| **10.x** (minors)    | `main`, once 10.0 ships                | additive only: the rest of test navigation, the server work, pure processing, CAT, behaviour and accessibility | planned; see "10.x"         |
| **11**               | `next`, once 10.0 ships                | removes the names 10.0 deprecated                                                                              | planned; see "11"           |

```mermaid
flowchart LR
  V9["9.x on main"] --> PRE["10.0.0-next.x on next<br/>(CitoTestUit, QTI-Editor and Examenkompas test it)"]
  PRE --> V10{{"10.0"}}
  V10 --> V10x["10.x minors on main"]
  V10 --> V11["11 on next"]
  V10x -. "every push to main merges into next" .-> V11
```

## The sub-roadmaps

| #   | Roadmap                                                             | Phases | In 10.0                                  | In 10.x                                   | Status |
| --- | ------------------------------------------------------------------- | ------ | ---------------------------------------- | ----------------------------------------- | ------ |
| 1   | [QTI test navigation](roadmap-qti-navigation.md)                    | T0–T9  | T0–T6, T8 (all done)                     | T7, T9                                    | doing  |
| 5   | [The host API major](roadmap-host-api.md)                           | 2–25   | 2, 3, 5, 6, 10–15, 17, 18, 20, 23, 25    | 4, 8, 9, 16                               | doing  |
| 6   | [Behaviour spec and accessibility](roadmap-behaviour-spec.md)       | S0–S4  | F-10 and F-11 (phase 18); C2 (#365)      | S0–S4                                     | doing  |
| 2   | CitoTestUit server pilot (a slot, below)                            | none   | none                                     | all, after 10.0                           | slot   |
| 3   | [Response processing as pure functions](roadmap-pure-processing.md) | P1–P3  | none                                     | all, next to 2                            | todo   |
| 4   | [Adaptive selection (CAT)](roadmap-adaptive-selection.md)           | A1–A4  | none                                     | all, after 2                              | todo   |
| 7   | [The server harness, `apps/server`](server-harness.md)              | N1–N5  | none: a private app, never released      | not tied to a release; N5 after roadmap 3 | todo   |
| G   | Guardrails (below)                                                  | G1–G5  | G1, the part of G5 phase 17 needs (done) | G2, G3, G4, the rest of G5                | doing  |
| B   | Browser compatibility (below)                                       | B1–B8  | none                                     | all; B6–B8 in qti-player                  | doing  |
| I   | [The import checker, `qti-import`](qti-import.md)                   | I1–I4  | none: starts now, next to it             | I1–I3 as they land (0.x), I4 with basic   | todo   |

The numbers stay as they were (the plans and code comments name them). What each roadmap does:

- **1** makes QTI 3 test parts complete: navigation and submission mode, item session control, the
  processing order between items, test-part boundaries, selection, ordering and time limits. Its
  rules live in `@qti-components/delivery`, a public package (0.x) with no browser globals, so
  they can run on a server.
- **5** builds the host API in [host-api.md](host-api.md) and ships the major, 10.0 (phase 11).
- **6** is the behaviour spec: how a candidate operates each interaction (keys, focus, roles,
  announcements), and the accessibility guidelines that go with it. Its S2 needs the accessibility
  gate (G4); its docs go to the Astro site, its names are `qc-`, and what hosts see of its message
  catalogue is decided in `host-api.md`.
- **2** tries server delivery with CitoTestUit: the same `delivery` code on a Node server, the
  browser sending commands and showing what the server answers. Scoring is the .NET
  [qti-scoring-engine](https://github.com/Citolab/qti-scoring-engine): the client sends only the
  responses, the server reads default outcomes from the item XML and returns the outcomes. The
  engine reads QTI Results Reporting 2.x `assessmentResult`s, so the pilot has one adapter from the
  session state to that envelope and back (or the engine gets a JSON endpoint). A slot until it
  gets a plan.
- **3** makes response, outcome and template processing pure functions, the same code in the
  custom elements and under Node, checked by scoring vectors every engine runs (the .NET one too).
- **4** adds `qti-adaptive-selection`: a section whose items an external CAT engine chooses (IMS
  CAT 1.0), on 1's model and lifecycle.
- **I** is the import checker (placed 2026-12-10, with the user): an optional step in the loading
  chain that warns which elements, attributes and combinations our player does not support or runs
  differently, such as an adaptive item in a simultaneous part (qti-decisions.md Q-4). Its support
  profile is the support matrix (roadmap 5 phase 17), so what it reports as supported is what the
  matrix says. I1–I3 start now and do not hold up 10.0; I4 is the basic profile's, after it.
- **7** is the server harness (added 2026-12-04, with the user): `apps/server`, a private reference
  server in the monorepo that runs `delivery` behind HTTP and scores with today's processing in
  JSDOM, later with roadmap 3's pure processing, checked against the same scoring vectors that
  decide whether the .NET qti-scoring-engine can be a backend. JavaScript first. It is the
  blueprint for roadmap 2's server, which stays in its own repo; qti-express stays outside as an
  archive.

The licence stays GPL-3.0 (decided 2026-10-30). Results Reporting is out of scope (decided
2026-10-30); it has a row in "Not yet in a sub-roadmap".

## Before 10.0

Where 10.0 stands, in four parts: what is done, what is left, what was decided to wait, and what was
decided for it. Updated 2026-12-14. The decisions themselves, with their reasons, live in
[host-api.md](host-api.md) → Decided; this section only lists them.

```mermaid
flowchart LR
  classDef done fill:#d4edda,stroke:#2e7d32,color:#1b4d20
  classDef doing fill:#fff3cd,stroke:#b8860b,color:#5c4400
  classDef todo fill:#eceff1,stroke:#607d8b,color:#263238

  R1["Roadmap 1: T0–T6, T8<br/>test navigation"]:::done
  P3["5·3 corrections out of the core"]:::done
  P5["5·5 options against QTI"]:::done
  P12["5·12 design tokens"]:::done
  P23["5·23 tokens for the button box<br/>and for feedback"]:::done

  P2["5·2 src on qti-test, start-up"]:::done
  P6["5·6 options as attributes"]:::done
  P13["5·13 side-effect-free registration"]:::done
  P15["5·15 QTI 3 only"]:::done
  G5a["G5, part: every element in the CEM"]:::done
  P17["5·17 QTI support matrix"]:::done
  P18["5·18 every deviation fixed<br/>F-10, F-11"]:::done
  P20["5·20 Kennisnet's flow<br/>in qti-player"]:::done
  P10["5·10 enforcement<br/>(unlisted exports @internal)"]:::done
  P25["5·25 docs site: versions,<br/>API reference, LLMs"]:::todo
  P11{{"5·11 ship 10.0"}}:::todo

  P5 --> P6
  P6 --> P10
  G5a --> P17
  R1 --> P18
  P18 --> P20
  P20 --> P10
  P12 --> P23
  P10 --> P11
  P23 --> P11
  P17 --> P11
  P18 --> P11
  P2 --> P11
  P13 --> P11
  P15 --> P11
  P3 --> P11
  P25 --> P11
```

### Left before 10.0

The critical path is 5·25, then 5·11. Nothing else holds up the release.

- [ ] **5·25 the docs site, D1–D4** ([docs-site.md](docs-site.md), added 2026-12-14): the live site
      documents 9.x, so the hosts testing the prerelease have no docs online, and 5·11 would lose
      the 9.x docs. Versions per major (`/`, `/next/`, `/9.x/`), the API reference generated from
      `host-api.md` and the CEM, `llms.txt`, and CI checks that keep the site in sync with the code.
- [ ] **5·11 ship the major** (its steps in [roadmap-host-api.md](roadmap-host-api.md)): every
      host-migration file complete; CitoTestUit, QTI-Editor and Examenkompas on a prerelease; the
      package READMEs point at `main`; the docs follow the cut; leave pre mode, cut `9.x`, merge
      `next` into `main`, release.

### Done for 10.0

- **Roadmap 1:** T0–T6 and T8, test navigation complete for one test part.
- **Roadmap 5:** phases 2 (`src` and start-up), 3 (corrections out of the core), 5 and 6 (options
  against QTI, as attributes), 10 (enforcement), 12 and 23 (design tokens; box slots and feedback
  inputs), 13 (side-effect-free registration), 15 (QTI 3 only), 17 (the support matrix), 18 (every
  deviation fixed, F-10 and F-11) and 20 (Kennisnet's formative flow in qti-player). 14 was dropped.
- **Guardrails:** G1, and the part of G5 phase 17 needs (every registered element in the CEM).
- **Found and fixed on the way:**
  - a resumed item whose attempts are used took a click on its choices (2026-12-13; the choices and
    active-element mixins pass `disabled` and `readonly` on from the first render;
    `kennisnet.spec.ts`);
  - a changeset under `.changeset/pre/` was never released; `changeset-check` now fails a PR that
    adds one there (2026-12-13);
  - the release after PR #562 is out, `10.0.0-next.80` with extended `1.0.0-next.15`, and
    qti-player's browser tests pass on it (2026-12-12).
- **Checked against the day-one hosts:** Kennisnet's summative flow runs on QTI in qti-player's
  `examples/wikiwijs-summative` and `tests/WikiwijsSummative.test.ts` (2026-12-14; qti-player #14,
  #16): hand-in, grading the open question with `setOutcomes`, the result, the review with the
  answer key, a reload after hand-in. The formative flow is phase 20
  ([kennisnet.md](host-migration/kennisnet.md) → "Can Kennisnet upgrade to 10.0?").

### Not in 10.0 (decided)

| What                                                                                 | Where                             | Decided                |
| ------------------------------------------------------------------------------------ | --------------------------------- | ---------------------- |
| Backend scoring through a hook (5·21); Kennisnet uses `setOutcomes` meanwhile        | 10.x                              | 2026-12-14             |
| A refused submit shows why, validation through a hook (5·24), with migration entries | 10.x                              | 2026-12-14             |
| A disabled look, the bookmark and character-sheet tokens (rest of 5·23)              | 10.x                              | 2026-12-14             |
| The basic profile (5·19), too large for 10.0                                         | after 10.0, a branch              | 2026-12-09             |
| The import checker `qti-import`, opt-in on its own 0.x line                          | next to 10.0, does not hold it up | 2026-12-10             |
| The message catalogue's host surface                                                 | 10.x                              | 2026-12-08             |
| Phases 4, 8, 9, 16 and 22; roadmap 1 T7 and T9; roadmap 6                            | 10.x                              | 2026-11-30, 2026-12-04 |

### Decided for 10.0

| Decision                                                                                            | Decided    |
| --------------------------------------------------------------------------------------------------- | ---------- |
| Every break ships in 10.0, used by a host or not, because 10.x only adds                            | Releases   |
| A renamed member keeps its old name as a deprecated alias for one major                             | Releases   |
| F-10: order reads only `min-choices` and `max-choices`, no alias                                    | 2026-12-04 |
| F-11: gaps in an order are the interaction's state; the response is QTI's, with no gaps             | 2026-12-04 |
| The `--button-*` slots hosts set are host API                                                       | 2026-12-08 |
| `<test-navigation>` is not deprecated                                                               | 2026-12-09 |
| A host reads "answered" in a `<test-stamp>` template                                                | 2026-12-09 |
| A hand-scored interaction takes its verdict from the score (qti-decisions.md Q-54)                  | 2026-12-09 |
| The corrections types are public                                                                    | 2026-12-09 |
| An adaptive item in a simultaneous part runs as one attempt without its loop (qti-decisions.md Q-4) | 2026-12-01 |
| Box slots and feedback inputs as tokens, so hosts need no `::part()` for them (5·23)                | 2026-12-14 |

## 10.x: minors, no breaks

After 10.0, `main` holds 10.x. Everything here only adds, or changes behaviour towards QTI (a fix,
with host-migration entries, see "Releases").

```mermaid
flowchart LR
  classDef todo fill:#eceff1,stroke:#607d8b,color:#263238
  classDef doing fill:#fff3cd,stroke:#b8860b,color:#5c4400
  classDef ext fill:#e3f2fd,stroke:#1565c0,color:#0d3c61

  V10{{"10.0"}}

  subgraph NAV["Roadmap 1: test navigation"]
    T7["T7 test-part boundaries"]:::todo
    T9["T9 built-in duration"]:::todo
  end

  subgraph API["Roadmap 5: host API"]
    P4["4 core stories in plain markup"]:::todo
    P8["8 qti-item shaped like qti-test"]:::todo
    P9["9 hooks, :state(loading), reset"]:::todo
    P16["16 docs prose on the Astro site"]:::todo
    P21["21 backend scoring hook"]:::todo
    P24["24 a refused submit shows why"]:::todo
  end

  subgraph SPEC["Roadmap 6: behaviour and accessibility"]
    S01["S0, S1 review and read<br/>(in progress)"]:::doing --> S2["S2 select, end to end"]:::todo
    S2 --> S3["S3 the other patterns"]:::todo --> S3b["S3b auto-scroll"]:::todo
    S2 --> S4["S4 rendered docs, Figma"]:::todo
  end

  subgraph SRV["Server and processing"]
    N13["7: N1–N3 apps/server,<br/>delivery over HTTP, JSDOM scoring"]:::todo --> N4["7: N4 basic against the server"]:::todo
    P1["3: P1 match_correct slice,<br/>scoring vectors"]:::todo --> P2x["3: P2 every operator"]:::todo --> P3x["3: P3 templates"]:::todo
    P3x --> N5["7: N5 pure processing<br/>replaces JSDOM"]:::todo
    R2["2: CitoTestUit pilot"]:::ext --> R4["4: A1–A4 adaptive selection (CAT)"]:::todo
    N13 -. blueprint .-> R2
    P3x -. "scoring under Node" .-> R2
  end

  subgraph GB["Guardrails and browsers"]
    G4["G4 CI gates, axe gate"]:::todo
    G23["G2 rule checks, G3 fixtures vs XSD"]:::todo
    G5r["G5 the rest: design-system contract"]:::todo
    B["B1–B8 browser floors, Safari 17.5 fallback,<br/>cross-browser tests in qti-player"]:::todo
  end

  V10 --> NAV
  V10 --> API
  V10 --> SPEC
  V10 --> SRV
  V10 --> GB
  G4 --> S2
```

Roadmap 7 is drawn here but is not tied to a release: `apps/server` is private, so N1–N3 can start
before 10.0 (its Q2). N4 needs the basic profile, an experiment after 10.0.

**Also in 10.x, from "Found":**

- first after 10.0 (decided 2026-12-13, user): the slider, the PCI and the custom interaction take
  input while `disabled`. The slider's mouse and touch handlers never read it, the PCI locks only
  on an explicit `disable()`, and the custom interaction reads it nowhere; so a resumed item whose
  attempts are used still takes an answer there. Found writing the fix for its choices, where the
  other interactions were read (not run) and do refuse input;
- the lifecycle, time and position move onto the live `DeliveryState` (T8d2), and the
  characterization spec `qti-test-state-json.spec.ts` is rewritten once a public way to answer an
  item exists;
- `test-show-correct-response` reads what a host asked with `showCorrectResponse(true)`, and a
  cleared verdict stays cleared on `qti-item` with `showCandidateCorrection(true)`;
- hooks become events: `qc-test-transform` / `qc-item-transform` for the transform callbacks
  ([roadmap-host-api.md](roadmap-host-api.md) phase 22; its `qc-item-stimulus-place` came in 10.0, #573);
- interactions become plain form-associated custom elements, with one owner of the answer
  ([form-associated-interactions.md](form-associated-interactions.md); found by PR #562);
- the drag-and-drop interactions keep their verdicts when a host changes the answer, as in 9
  (decided 2026-12-11, user); revisit whether they clear like a choice and a text entry (a
  `requestUpdate` in their `response` setter moved the kennisnet VRT baselines), together with
  whether the test judges again after an attempt ends (`test-correction-elements.ts:65`);
- the JSX types: file the second wc-toolkit bug (attribute-only props typed `unknown` when their class
  is exported; the first is jsx-types#61) and drop `tools/build/patch-jsx-*.mjs` once both are fixed
  upstream (roadmap 5 phase 10 → Found, #551);
- `kennisnet.spec.ts`'s `it.todo` for #550 becomes a test: the ref id read in a microtask after
  `qc-item-rendered`;
- `tsc` runs in CI and passes locally (G4);
- the solution state shows on screen ([show-solution.md](show-solution.md), moved from roadmap 5
  phase 18 on 2026-12-10): the interactions show the correct response, `<test-show-solution>`, the
  corrections package's `solution-display`, and the host-migration entries. 10.0 has
  `qti-test.showSolution()`, which enters the state but changes nothing on screen yet.
- extended text gets rich text entry for `format="xhtml"` (today plain, Q-58) and the character
  counters of the shared vocabulary (`qti-counter-up`, `qti-counter-down`, vocabulary §1.2.3.2,
  counting from `expected-length`, only the characters the candidate typed); the todo stories
  Q5-L2-D104 to D110 pass when it is done.

**After 10.0, an experiment on a branch** (decided 2026-12-09): the basic profile and the feature
modules ([feature-modules.md](feature-modules.md); roadmap 5 phase 19, parked). A basic that ships
before 11 is an extra entry point.

**After 10.0, with the basic profile:** the import checker's I4 ([qti-import.md](qti-import.md)).

**Not in a release yet, to place:** the rows under "Not yet in a sub-roadmap".

## 11: the removals

Once 10.0 ships, `next` holds 11. 11 only removes what 10.0 kept as a deprecated alias for one
major, so it can be far away.

```mermaid
flowchart LR
  classDef gone fill:#fdecea,stroke:#c62828,color:#7f1d1d
  V10{{"10.0 deprecates"}} --> V11{{"11 removes"}}
  V11 --> A["cito- tokens and events<br/>(qc- since 10.0)"]:::gone
  V11 --> C["test-url<br/>(src, phase 2)"]:::gone
  V11 --> D["testContext, sessionContext,<br/>stampContext"]:::gone
  V11 --> E["auto-score-items<br/>(Q-25)"]:::gone
  V11 --> F["item-container members<br/>(phase 8)"]:::gone
```

The full list of deprecated names is in [host-api.md](host-api.md) → Deprecated names.

## Releases: 10.0, 10.x, 11

The rules that decide where a change goes. Decided with the user on 2026-11-18, widened on
2026-11-30 and narrowed on 2026-12-04 (each under "Found").

- **10.0 is what the day-one hosts need, every break, and everything we support working as QTI
  says** (2026-12-04). It does not have to cover every QTI feature.
  - The day-one hosts are CitoTestUit, QTI-Editor and Examenkompas. They run the
    `10.0.0-next.x` prereleases (`@next` on npm) or a PR's pkg.pr.new build while it is built, and
    must run 10.0 on the day it ships (phase 11). PeilingLezen is not updated to 10.0.
  - What they need (survey 2026-12-04 of `plans/host-migration/*.md` and the hosts' source and
    fixtures in PrototypesQTI, not of production content; QTI-Editor's app repo not read): one test
    part, nonlinear and simultaneous; no time limits, branch rules, pre-conditions, test feedback,
    PCI or adaptive items. QTI-Editor uses the item level only.
  - Every break, used by a host or not: anything that renames, removes or reshapes a member,
    changes what is stored, or adds a required import.
  - Every deviation from QTI in a feature we support is fixed (phase 18), F-10 and F-11 included.
  - A QTI support matrix ships with it (phase 17), generated from the XSD, the CEM and the
    conformance stories; CI fails when it drifts. Multi-part tests are partial until T7, the
    built-in `duration` until T9.
- **10.x is minors, no breaks.** `@qti-components/delivery` stays 0.x on its own version line, so
  its state and commands may still change.
- **A change towards QTI behaviour is a fix, not a break** (2026-11-18): `allow-review` or
  `validate-responses` taking effect, no return to an earlier test part, branch rules in QTI's
  order. We never promised the non-QTI behaviour, so it is a minor in 10.x, with a host-migration
  entry for every host it touches. C2 (the PCI frame keeps its native role) is such a fix.
- **11 removes the deprecated aliases**, nothing else planned.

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

| What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Today                                                                                       | Slot                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| A processor for response, outcome and template processing without the DOM                                                                                                                                                                                                                                                                                                                                                                                                                                                  | processing runs as custom elements                                                          | roadmap 3                                                                          |
| `test-container` holding only the current item, not the whole test                                                                                                                                                                                                                                                                                                                                                                                                                                                         | the whole test is in the DOM                                                                | roadmap 2 (CitoTestUit)                                                            |
| A .NET port of `delivery`, checked against roadmap 1's test vectors                                                                                                                                                                                                                                                                                                                                                                                                                                                        | none                                                                                        | after roadmap 2                                                                    |
| [Feature modules](feature-modules.md): load only the QTI a test uses; to investigate, API-neutral                                                                                                                                                                                                                                                                                                                                                                                                                          | every feature always bundled                                                                | decide with T8; after 10.0                                                         |
| Keep loaded items in the navigation instead of fetching each again (issue #242); without the #85 race                                                                                                                                                                                                                                                                                                                                                                                                                      | every navigation fetches the item                                                           | 10.x, after roadmap 1 T7                                                           |
| Corrections options as attributes on the corrections elements (`correct-response-mode`, `full-correct-response-only-when-incorrect`, `host-api.md` → Delivery options); then revisit whether `configContext` still passes unknown keys through (`host-api.md` → Decided, 2026-12-07)                                                                                                                                                                                                                                       | keys of `configContext`, passed through                                                     | 10.x, after 5·6 (judged 2026-12-12)                                                |
| Which items changed since their last check, on the computed item (`computedContext`), so a formative host need not keep its own set (found by roadmap 5 phase 20)                                                                                                                                                                                                                                                                                                                                                          | internal (`#changed` in `test-navigation`); hosts keep a set in `itemData`                  | 10.x (judged 2026-12-12)                                                           |
| Whether a hand-scored outcome (`external-scored`) was set yet, on the computed item: QTI starts a numeric outcome at 0 without a default (info model §4.5), so `score` cannot tell "not graded" from 0 (found by roadmap 5 phase 20)                                                                                                                                                                                                                                                                                       | not exposed; hosts track what they graded                                                   | 10.x (judged 2026-12-12)                                                           |
| A comment plugin in `qti-extended` (`qc-item-comment`): one per item in a `<template item-ref>`, or following the current item among the controls; from PR #381                                                                                                                                                                                                                                                                                                                                                            | T3c carries `allow-comment`, no UI                                                          | after roadmap 1 T3c                                                                |
| Show the `atEnd` `<test-feedback>` of a submitted test again after a restore: today it shows only once `submit()` runs again, so a host that saves `state` (qti-player's classroomready) cannot show the result page from it. Q-62 gets a line (found by the qti-player cookbook audit, 2026-12-11)                                                                                                                                                                                                                        | `<test-feedback>` reacts to `qc-test-submitted` and later outcome changes only              | 10.x (judged 2026-12-12); qti-player PR #5 (classroomready) shows the gap          |
| Say why feedback shows: `qc-feedback-show` (to become `qc-item-feedback-show`) has no cause, so a host cannot tell feedback from a just-ended attempt from feedback restored with a session; qti-player's vraagtypen guesses with a timer (cookbook audit)                                                                                                                                                                                                                                                                 | `detail`: `{ kind, identifier, outcomeIdentifier, element, item }`                          | 10.x (judged 2026-12-12)                                                           |
| The test's own first navigation is not a candidate's: `qc-test-navigate` is sent for it too, and qti-player's wikiwijs keeps a `first` flag to skip it. Check whether `start-at` already changes it (cookbook audit)                                                                                                                                                                                                                                                                                                       | sent as any other request                                                                   | 10.x; check after `start-at` adoption (judged 2026-12-12)                          |
| Render cost of `navigate="section"`: a section of about 14 items repaints in full on every answer and scroll; qti-player's examen sets `content-visibility: auto` on `qti-assessment-item-ref` (50-1000 ms per frame without it). The theme sets it, or the section renders fewer items (cookbook audit)                                                                                                                                                                                                                   | the host sets it                                                                            | 10.x, next to "`test-container` holding only the current item" (judged 2026-12-12) |
| Tokens for what `::part()` still does in hosts: the feedback shape (`box-shadow`, accent border, tint of `::part(feedback)`), button padding, alignment, minimum size and border width (`::part(button)`), and the on/disabled look of `test-*` elements that hosts select by attribute (`[disabled]`, `[shown]`, `[bookmarked]`). "Tokens only" (host-api.md → Decided, 2026-12-10) promised a token where a look cannot be had; these have none and no plan. Decide per item: a token, or lost to hosts (cookbook audit) | built 2026-12-14 (roadmap 5 phase 23): box slots and feedback inputs; the disabled look not | 10.x: `--button-disabled-*`                                                        |
| Build `--qc-color-bookmark` (`<test-bookmark>`) as an `@cssprop` component token: decided 2026-12-10 (host-api.md → Decided), no step builds it. `--qc-size-sheet` dropped 2026-12-14: the character sheet is `20em` wide, `font-size` scales it. qti-player's examenkompas sets `--qti-bookmark-color` meanwhile                                                                                                                                                                                                          | decided, not built                                                                          | 10.x, `qti-extended` (judged 2026-12-12): additive                                 |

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
- `next` requires the `ci` check (since 2026-12-08), so `gh pr merge <n> --auto --squash` merges
  once CI passes.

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
      filter; `syncpack` (`pnpm run deps:lint`) for consistent dependency versions (issue #250).
- [ ] **G5** The design-system contract as specs, generic over the CEM: every `part=` has `@csspart`
      and every `:state()` has `@cssstate`; interactions work with no theme; states never reflow;
      the `--qc-*` inputs the theme reads equal the tier-1 list and the Theming page; JSDoc on every
      host-api member; the CONTRACT §6 VRT guard restored.

Done when: CI fails on a broken rule reference, a story outside the taxonomy, an invalid fixture, an
axe violation without `a11y-todo`, a type error in a story or spec, and an undocumented part or state.

## B. Browser compatibility and the readiness banner

Plan: this section, added 2026-11-02, rewritten 2026-12-11 with the user (see "Found"): we state
which browsers we support, keep a fallback only where a supported browser needs it, and test
across browsers in qti-player instead of here. B1 to B3 keep their numbers; B4 to B8 are new.
B1, B4 and B5 are PRs into `qti-components`; B6 to B8 are PRs in
[qti-player](https://github.com/Citolab/qti-player). All of it is 10.x: none of it holds up 10.0.

What a browser needs is what `<test-feature-support-check>` checks
(`packages/qti-extended/src/test-feature-support-check/feature-support.ts`). The version that has
every `required` feature, read from release notes and caniuse on 2026-12-11 (only Chrome was run):

| Browser        | Has every required feature | Set by                                                             | Floor we support (2026-12-11)    |
| -------------- | -------------------------- | ------------------------------------------------------------------ | -------------------------------- |
| Chrome, Edge   | 125 (run in CfT 125)       | anchor positioning, `round()`, `:state()`; 128 for the optional    | current or two before (proposed) |
| Safari, iPadOS | 26.0                       | anchor positioning; `@scope`, `:state()` 17.4; `light-dark()` 17.5 | 17.5, with B1's anchor fallback  |
| Firefox        | 147                        | anchor positioning; `@scope` 146; `:state()` 126                   | 147, which includes ESR 153      |

Decided with the user on 2026-12-11:

- **Safari and iPadOS from 17.5**, the first with `light-dark()`, `@scope` and `:state()`. Safari
  17.5 to 18 have no anchor positioning, so B1 builds a fallback for it. First-generation iPad Pros
  stop at iPadOS 16 and are not supported; the iPads that stopped at iPadOS 17 are.
- **Firefox from 147**, which includes the current ESR (153); ESR 140 is not supported. Firefox
  ships every two weeks since September 2026, so "two versions back" would be a month.
- **Chrome and Edge**: the rule ("current or two versions back", Cito's, the same as Trifork's
  Chromebook statement) is written into `host-api.md` in B4, not before.
- **The removal (B5) is 10.x**, on `main`: the custom-state shim keeps shipping in 10.0.
- The 2026-11-02 legacy floors (Safari 16.4, Chrome 111, Firefox 121) are dropped: they lack
  `light-dark()` and `@scope`, which the theme needs without a fallback. Every browser the
  custom-state shim was written for (Safari 16.4–17.3, Chrome before 125) is below the new floors.

- [ ] **B1** Safari 17.5 to 18 run every test (rewritten 2026-12-11; it was "close the gaps on the
      legacy baseline"). Needs nothing.

  Decided before it:

  - First measure: run the suites (or qti-player's flows) in Mobile Safari on the iOS 17.5 and 18
    simulator runtimes (Xcode), since Playwright ships only its current WebKit and cannot run an
    older one. The banner lists only CSS and DOM features; JavaScript the build does not transpile
    for 17.5 (the `.browserslistrc` targets) shows up here too.
  - A fallback for anchor positioning where a test needs it to work: the inline-choice dropdown and
    the graphic-order numbers (`qti-inline-choice-interaction.styles.ts`,
    `qti-graphic-order-interaction.ts` and its styles). The corrections badges in
    `qti-text-entry-interaction-correction.ts` and `qti-extended-text-interaction-correction.ts`
    (which already has an `@supports not (anchor-name)` fallback) are checked too.
  - Once the fallback lands, `anchor-positioning` moves from `required` to `optional` in
    `feature-support.ts`, so the banner is orange, not red, in Safari 17.5 to 18.
  - Issue #326 (a drag bank's placeholders in Chrome 120) closes: Chrome 120 is below the floor.

- [ ] **B2** Check by hand on Safari 17.5 and 18 and on a real iPad (rewritten 2026-12-11; it was the
      first-generation iPad Pro): answer selection, dropdowns, drag and drop, validation,
      navigation, submitting and restoring. Before each major, and once after B1. Known limitations
      go on B4's site page.
- [x] **B3** An optional `<test-feature-support-check>` in `qti-extended` (named `<test-browser-support>`
      until 2026-12-11) that shows a readiness banner once the polyfills have initialized:

  - green: every capability the test needs works, verified fallbacks included;
  - orange: optional functionality is missing, or compatibility is not verified;
  - red: a required capability is missing and the test cannot run reliably.

  It detects capabilities and behaviour, never browser names: `CSS.supports()`, API checks and
  small behavioural probes. `named-feature()` is an optional enhancement; its absence never rejects
  a browser.

  Built 2026-12-11. Green shows nothing; orange and red show a banner where the host places it.
  "Compatibility not verified" is not reported yet: nothing tells the element which browsers B2
  verified. The minimums it encodes come from running the suites in Chrome for Testing 120 and 125:
  125 runs every test once `setValidity` no longer anchors to the element itself (fix on `main`),
  128 runs everything as intended (`position-try-fallbacks`, standard CSS `zoom`). Placed on every
  qti-player example.

- [ ] **B4** The browser baseline as host API. Needs B1 (the Safari floor holds only with its
      fallback).

  - An entry in `host-api.md` → Decided with the floors above: Chrome and Edge current or two
    before (125 the lowest the code runs on, 128 the first that runs everything as intended),
    Safari and iPadOS 17.5, Firefox 147 with ESR 153.
  - A "Browser support" page on the Astro site, with B2's known limitations.
  - `.browserslistrc` set to the floors. It changes what autoprefixer and the build write: diff the
    built CSS and JS and run the kennisnet VRT before and after.
  - The floors and the banner's `required` list are one statement: a feature becomes `required`
    only together with a floor that has it. The PR says how a check keeps them together (a spec
    over `feature-support.ts` against the floors, or one table both read).
  - Not QTI behaviour, so no `qti-decisions.md` entry. No host-migration entries: no host runs a
    browser below the floors that works today.

- [ ] **B5** Remove what exists only for browsers below the floors, in 10.x on `main`. Needs B4 and
      B6's old-Chrome run (it takes over the one real-browser check that goes: the feature check's
      red banner).

  Goes:

  - The `legacy` Vitest project, the `*.legacy.spec.ts` exclude, `legacyChromePath` and
    `requireLegacyChrome` (`vitest.config.ts`); `test:legacy` and `test:legacy:install`
    (`package.json`); the `*-legacy-*.png` lines in `.gitignore`.
  - The three legacy specs:
    `packages/qti-corrections/src/stories/kennisnet/kennisnet.legacy.spec.ts`,
    `packages/qti-extended/src/test-feature-support-check/test-feature-support-check.legacy.spec.ts`,
    `tools/testing/legacy/state-fallback.legacy.spec.ts`.
  - `tools/testing/legacy-chrome.mjs` moves to qti-player (B6), not deleted; it extracts only on
    macOS (`ditto`), so it gains a linux64 path there.
  - The custom-state shim (`packages/qti-base/src/utils/custom-state-set.ts`, its spec, and where
    it is installed) and the PostCSS fallback (`tools/postcss/custom-state-fallback.mjs`, its spec,
    its line in `postcss.config.mjs`), so the theme's ~250 `:state()` selectors lose their
    `[data-state~=…]` arms. `:state()` becomes a `required` check in `feature-support.ts`, whose
    header says the shim covers it.
  - The `@supports (width: round(…))` guard in `qti-choice-interaction.styles.ts`: `round()` is in
    every floor (Safari 15.4, Firefox 118).
  - The Storybook baseline overlay's "Legacy Chrome 120" source
    (`.storybook/extensions/baseline-overlay.ts`, which names a `test:vrt:legacy` script that does
    not exist).
  - Mentions: `CLAUDE.md` (the `legacy` project), `.claude/rules/tests.md` ("Legacy Chrome is a
    manual `LEGACY=1` run"), `CONTRACT.md` §10 (the split of mixed `:state()` lists), the comments
    in the kennisnet `story-width.ts`, `register-globally.ts` and `with-correction.ts`, and the
    feature check's stories.

  Stays: `observable-polyfill` in the drag-drop core (Safari and Firefox have no Observable); B1's
  anchor fallbacks; testing in Chromium only here (`.claude/rules/tests.md`); the kennisnet VRT,
  which guards the theme. A `minor` changeset for each package it touches. The list was read on
  2026-12-11: search again for "Chrome 1", "Safari 1", "legacy" and `data-state` before the PR.

- [ ] **B6** qti-player runs its tests in Chromium, Firefox and WebKit, in its CI. Needs nothing.

  Decided before it:

  - Vitest browser `instances` for `chromium`, `firefox` and `webkit` (`vitest.workspace.js`,
    Playwright). A test that cannot run in one browser says why and names an issue; no browser is
    skipped as a whole.
  - Playwright pinned exactly (today `^1.58.2`), so a browser build changes only with a commit.
  - A `test` job in `.github/workflows/publish.yml` on push and pull request; deploy needs it and
    runs on `main` only. Today the workflow only builds and deploys.
  - An optional old-Chrome run: `legacy-chrome.mjs` (from qti-components, B5) downloads Chrome for
    Testing at 125 and at 120, and the run checks that every example shows the orange banner in
    125 and the red one in 120. By hand (`workflow_dispatch`) and locally, not on every PR.

- [ ] **B7** qti-player tests the qti-components that is about to ship. Needs B6.

  Decided before it:

  - `package.json` pins an exact prerelease (`10.0.0-next.75`), which stays what the deployed site
    runs. A job installs `@citolab/qti-components@next` and `@qti-components/extended@next` over
    the pin and runs the tests: nightly, and by hand.
  - The same job takes a pkg.pr.new URL pair as a `workflow_dispatch` input, so a qti-components PR
    is tried before it merges. Started by hand first; a `repository_dispatch` from qti-components'
    pkg.pr.new workflow needs a token with access to qti-player, decided once the hand-run is used.
  - A failure there is a qti-components bug (an issue there) or a cookbook change (a PR here),
    never a skipped test.

- [ ] **B8** Screenshot comparison in qti-player (`toMatchScreenshot`, Vitest browser). Needs B6.

  Decided before it:

  - Baselines per browser, rendered in the Playwright Docker image of the pinned version, locally
    (`docker run`) and in CI alike: macOS and Linux render fonts differently, so no baseline is
    made on a Mac.
  - A few stable pages, not every example: proposed `minimal` (no theme), one themed example's
    first item, `wikiwijs` after Nakijken (the marks) and `examenkompas` in the scorer view. Picked
    at the start of the step.
  - qti-components' kennisnet VRT stays and guards the theme in Chromium; qti-player's screenshots
    guard what a browser renders differently and the host pages. The same item is not
    screenshotted in both.
  - Re-blessing is a claim, as in `.claude/rules/tests.md`: every changed PNG is opened and the
    change named in the PR.

Done when: the floors are stated in `host-api.md` and on the site and agree with the banner, Safari
17.5 to 18 run every test, no code or tooling in qti-components exists only for browsers below the
floors, and qti-player's CI runs the cookbook flows and screenshots in Chromium, Firefox and WebKit
against `@next` and a PR's build.

## Found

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
