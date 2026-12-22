# The main roadmap

What we build, in which order, and what is still to decide. The TL;DR is all most readers need;
the sub-roadmaps hold the phases, and "Reference" below holds the detail. Updated 2026-12-18.

## TL;DR

Now, next, later, each in order. No dates: there are none.

**Before 10.0 (now)**

1. **10.0 without the 9.x names** (today, 2026-12-18): every deprecated alias removed, so 10.0 is
   what 11 would have been; the tests and stories written around a host move to qti-player or are
   renamed after their behaviour ([5·26](roadmap-host-api.md)).
2. **The docs site**: versions per major, the API reference generated from `host-api.md`, `llms.txt`
   ([5·25](roadmap-host-api.md), [docs-site.md](docs-site.md)).
3. **Closed items and the solution state**: `submit()` closes an individual part, a closed interaction
   takes no input, the corrections package shows the solution, and nothing shows by itself on
   `show-solution` ([show-solution.md](show-solution.md), pulled in 2026-12-22 for Kennisnet).
4. **Ship 10.0**: the host-migration files complete, the day-one hosts on the prerelease, the
   READMEs, cut 9.x, release ([5·11](roadmap-host-api.md)).

Alongside, without holding up the release: the import checker may start ([I1–I3](qti-import.md)).

**10.x (next)** — the order agreed 2026-12-14 (user).

1. **What hosts asked for**: backend scoring through a hook (5·21), a refused submit shows why
   (5·24), and the cookbook gaps ("Also in 10.x": items changed since their check, a graded flag,
   `atEnd` feedback after a restore, why feedback shows, the disabled look, the bookmark token).
2. **The rest of test navigation**: test-part boundaries (T7), the built-in `duration` (T9)
   ([roadmap 1](roadmap-qti-navigation.md)).
3. **The rest of the host API**: hooks, loading and reset (5·9), core stories in plain markup (5·4), docs prose on the site (5·16),
   form-associated interactions
   ([form-associated-interactions.md](form-associated-interactions.md)).
4. **Guardrails**: rule checks, fixtures against the XSD, the CI and accessibility gates, the
   design-system contract ([G2–G5](roadmap-guardrails.md)).
5. **Behaviour and accessibility** ([S0–S4](roadmap-behaviour-spec.md)); S2 needs the
   accessibility gate of step 4.
6. **Browsers**: the Safari 17.5 fallback, the floors as host API, the legacy code out,
   cross-browser tests in qti-player ([B1–B8](roadmap-browsers.md)).
7. **Server and processing**: pure processing ([3](roadmap-pure-processing.md)), the server
   harness ([7](server-harness.md)), the CitoTestUit pilot (2), adaptive selection
   ([4](roadmap-adaptive-selection.md)).

An experiment next to 10.x, on a branch: the basic profile and feature modules
([roadmap 8](roadmap-basic-profile.md)).

**11 (later)**

Nothing planned: its removals moved into 10.0 (5·26, 2026-12-18).

```mermaid
flowchart LR
  classDef now fill:#fff3cd,stroke:#b8860b,color:#5c4400
  classDef next fill:#eceff1,stroke:#607d8b,color:#263238
  classDef later fill:#fdecea,stroke:#c62828,color:#7f1d1d
  classDef side fill:#ffffff,stroke:#607d8b,stroke-dasharray:5 5,color:#263238

  subgraph NOW["Before 10.0 — now"]
    direction TB
    A0["1 no 9.x names, host-neutral tests<br/>5·26"]:::now --> A1["2 docs site<br/>5·25"]:::now --> A3["3 closed items and<br/>the solution state"]:::now --> A2{{"4 ship 10.0<br/>5·11"}}:::now
    AI["import checker I1–I3<br/>may start"]:::side
  end

  subgraph NEXT["10.x — next, in order"]
    direction TB
    B2["1 what hosts asked for<br/>5·21, 5·24, cookbook gaps"]:::next
    B2 --> B3["2 rest of test navigation<br/>T7, T9"]:::next --> B4["3 rest of the host API<br/>5·4, 9, 16"]:::next
    B4 --> B5["4 guardrails<br/>G2–G5"]:::next --> B6["5 behaviour and accessibility<br/>S0–S4"]:::next
    B6 --> B7["6 browsers<br/>B1–B8"]:::next --> B8["7 server and processing<br/>roadmaps 3, 7, 2, 4"]:::next
    BX["experiment: basic profile<br/>roadmap 8"]:::side
  end

  subgraph LATER["11 — later"]
    C1["nothing planned"]:::later
  end

  A2 --> B2
  A2 --> C1
  A2 -.-> BX
  B5 -. "G4 accessibility gate" .-> B6
  BX -. "I4, N4" .-> B8
```

## Not decided yet

Everything still open, in one place. Each line says where it lives and when it is decided.

| What is open                                                                                          | Where it lives                                                            | Decided when                       |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------- |
| The docs site's design direction (D5)                                                                 | [docs-site.md](docs-site.md) → Open                                       | before D5; not needed for 10.0     |
| Whether the feature modules are built at all; their decision was due with roadmap 1 T8, which is done | [feature-modules.md](feature-modules.md) → Questions to answer            | with roadmap 8, after 10.0         |
| Whether the drag-and-drop interactions clear their verdicts when a host changes the answer (#255)     | "Also in 10.x"                                                            | 10.x, revisit                      |
| `class` and `data-*` on `qti-assessment-section-ref`: whose win on merge                              | "Not yet in a sub-roadmap"                                                | not decided                        |
| Whether the test's own first navigation still sends `qc-test-navigate` once `start-at` is used        | "Also in 10.x"                                                            | after `start-at` adoption          |
| Roadmap 2, the CitoTestUit server pilot: a slot until it gets a plan                                  | "The sub-roadmaps"; [server-harness.md](server-harness.md) Q1             | after 10.0                         |
| Results Reporting: out of scope for now                                                               | "Not yet in a sub-roadmap"                                                | not planned                        |
| QTI features with no release yet (templates, drawing, companion materials, PNP)                       | "Not yet in a sub-roadmap"                                                | after roadmap 5                    |
| The Chrome and Edge floor ("current or two before", proposed)                                         | [roadmap-browsers.md](roadmap-browsers.md) B4                             | in B4                              |
| Linear and simultaneous together (row 5), and a spec story for row 4                                  | [navigation-submission-matrix.md](navigation-submission-matrix.md) → Open | to verify against QTI              |
| The accessibility gate: two things to check when it is built                                          | [roadmap-guardrails.md](roadmap-guardrails.md) → The accessibility gate   | when G4 builds it                  |
| The host API's open decisions                                                                         | [host-api-decisions.md](host-api-decisions.md) → Open decisions           | per entry                          |
| The import checker's questions (Q2–Q10)                                                               | [qti-import.md](qti-import.md) → questions                                | before the step that needs each    |
| The server harness's questions (Q1–Q3) and a .NET backend behind it                                   | [server-harness.md](server-harness.md) → Questions (not decided)          | before its phases                  |
| The behaviour spec's Proposed and Open rows                                                           | [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md)                    | with the party that has a say (S0) |

## The sub-roadmaps

A sub-roadmap is a topic that runs across releases; its phases land in 10.0, 10.x or later. "Now"
says whether anyone works on it today.

| #   | Roadmap                                                                     | 10.0 part                               | Now                                   | Later                                                  |
| --- | --------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------- | ------------------------------------------------------ |
| 5   | [The host API major](roadmap-host-api.md) (2–25)                            | **5·25 and 5·11 left**; the rest done   | **active**                            | 4, 8, 9, 16, 21, 24 in 10.x (TL;DR 10.x steps 1 and 3) |
| 1   | [QTI test navigation](roadmap-qti-navigation.md) (T0–T9)                    | done: T0–T6, T8                         | paused until 10.0                     | T7, T9 in 10.x (step 2)                                |
| 6   | [Behaviour spec and accessibility](roadmap-behaviour-spec.md) (S0–S4)       | done: F-10, F-11 (phase 18), C2 (#365)  | paused; S0 and S1 were started        | S0–S4 in 10.x (step 5)                                 |
| G   | [Guardrails](roadmap-guardrails.md) (G1–G5)                                 | done: G1, the part of G5 phase 17 needs | paused until 10.0                     | G2, G3, G4, the rest of G5 in 10.x (step 4)            |
| B   | [Browser compatibility](roadmap-browsers.md) (B1–B8)                        | none needed; B3 built                   | paused until 10.0                     | the rest in 10.x; B6–B8 in qti-player (step 6)         |
| I   | [The import checker, `qti-import`](qti-import.md) (I1–I4)                   | none: starts next to it                 | not started; may start now            | I1–I3 as they land (0.x), I4 with roadmap 8            |
| 8   | [The basic profile and feature modules](roadmap-basic-profile.md) (19)      | none                                    | parked                                | an experiment after 10.0                               |
| 3   | [Response processing as pure functions](roadmap-pure-processing.md) (P1–P3) | none                                    | not started                           | 10.x, next to 2 (step 7)                               |
| 7   | [The server harness, `apps/server`](server-harness.md) (N1–N5)              | none: a private app, never released     | not started; N1–N3 may start (its Q2) | not tied to a release; N5 after roadmap 3              |
| 2   | CitoTestUit server pilot (a slot, no file yet)                              | none                                    | a slot until it gets a plan           | after 10.0 (step 7)                                    |
| 4   | [Adaptive selection (CAT)](roadmap-adaptive-selection.md) (A1–A4)           | none                                    | not started                           | after 2 (step 7)                                       |

What waits for what, between the sub-roadmaps (a phase-level picture is in each one):

```mermaid
flowchart LR
  R1["1 test navigation"] --> R5["5 host API, ships 10.0"]
  G["G guardrails"] --> R5
  R5 --> R8["8 basic profile<br/>(after 10.0)"]
  R1 --> R3["3 pure processing"]
  R1 --> R2["2 CitoTestUit server pilot"]
  R3 -. "scoring under Node" .-> R2
  R7["7 server harness"] -. blueprint .-> R2
  R3 --> R7
  R2 --> R4["4 adaptive selection (CAT)"]
  G -. "G4 axe gate" .-> R6["6 behaviour and accessibility"]
  R5 -. "5·17 support matrix" .-> RI["I import checker"]
  R8 --> RI
  R8 --> R7
  B["B browsers"]
```

What each roadmap does is the "In short" at the top of its file. Roadmap 2 has no file yet: it tries
server delivery with CitoTestUit: the same `delivery` code on a Node server, the browser sending
commands and showing what the server answers. Scoring is the .NET
[qti-scoring-engine](https://github.com/Citolab/qti-scoring-engine): the client sends only the
responses, the server reads default outcomes from the item XML and returns the outcomes. The engine
reads QTI Results Reporting 2.x `assessmentResult`s, so the pilot has one adapter from the session
state to that envelope and back (or the engine gets a JSON endpoint). A slot until it gets a plan.

The numbers stay as they were (the plans and code comments name them). The licence stays GPL-3.0
(decided 2026-10-30). Results Reporting is out of scope (decided 2026-10-30); it has a row in "Not
yet in a sub-roadmap".

## The plan files

Every file in `plans/`, and where it belongs. A plan that is built goes into `host-api.md` or
`qti-decisions.md` and is deleted, as its own header says.

| File                                                               | What it is                                                               | Roadmap               | Status                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------ | --------------------- | --------------------------------------- |
| [ROADMAP.md](ROADMAP.md)                                           | this file: the overview                                                  | all                   | kept current                            |
| [roadmap-qti-navigation.md](roadmap-qti-navigation.md)             | roadmap 1, its phases                                                    | 1                     | doing                                   |
| [roadmap-host-api.md](roadmap-host-api.md)                         | roadmap 5, its phases                                                    | 5                     | doing                                   |
| [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md)             | roadmap 6, the behaviour spec and its phases                             | 6                     | doing                                   |
| [roadmap-guardrails.md](roadmap-guardrails.md)                     | roadmap G, with the accessibility gate                                   | G                     | doing                                   |
| [roadmap-browsers.md](roadmap-browsers.md)                         | roadmap B, the browser floors and the readiness banner                   | B                     | doing                                   |
| [qti-import.md](qti-import.md)                                     | roadmap I, the import checker: plan, phases and questions                | I                     | todo                                    |
| [roadmap-basic-profile.md](roadmap-basic-profile.md)               | roadmap 8, phase 19                                                      | 8                     | parked                                  |
| [roadmap-pure-processing.md](roadmap-pure-processing.md)           | roadmap 3, its phases                                                    | 3                     | todo                                    |
| [roadmap-adaptive-selection.md](roadmap-adaptive-selection.md)     | roadmap 4, its phases                                                    | 4                     | todo                                    |
| [server-harness.md](server-harness.md)                             | roadmap 7, its phases and questions                                      | 7                     | todo                                    |
| [roadmap-found.md](roadmap-found.md)                               | what the phases found that changed the plan, newest first                | all                   | a log                                   |
| [host-api.md](host-api.md)                                         | the host API: what hosts may use                                         | 5 (all)               | the contract, kept current              |
| [host-api-decisions.md](host-api-decisions.md)                     | every host API decision, and the open ones                               | 5 (all)               | a log, kept current                     |
| [qti-decisions.md](qti-decisions.md)                               | where QTI is silent or ambiguous, what we chose (`Q-` entries)           | all                   | a log, kept current                     |
| [host-migration/](host-migration/README.md)                        | what each host must change, one file per host (below)                    | 5·11                  | kept current                            |
| [delivery-state.md](delivery-state.md)                             | where the state of a delivery lives, what every context becomes          | 1                     | agreed 2026-11-02, built phase by phase |
| [navigation-submission-matrix.md](navigation-submission-matrix.md) | navigation mode, submission mode and adaptive items: the decision matrix | 1 (T3, T6, T8)        | drafted 2026-12-04, two points open     |
| [archive/](archive/)                                               | done phases of roadmaps 1 and 5; the plans of 5·17 and 5·23              | 1, 5                  | finished, kept for reference            |
| [docs-site.md](docs-site.md)                                       | the docs site: versions, the API reference, LLMs, keeping it in sync     | 5·25 (16 after)       | todo, before 10.0                       |
| [show-solution.md](show-solution.md)                               | closed items, review and the solution state on screen                    | before 10.0           | todo                                    |
| [form-associated-interactions.md](form-associated-interactions.md) | interactions as plain form-associated custom elements                    | 10.x ("Also in 10.x") | todo                                    |
| [feature-modules.md](feature-modules.md)                           | load only the QTI a test uses; the basic profile and its sizing          | 8                     | to investigate                          |

The host-migration files: [README](host-migration/README.md) (how they work),
[citotestuit.md](host-migration/citotestuit.md), [examenkompas.md](host-migration/examenkompas.md),
[kennisnet.md](host-migration/kennisnet.md) (with
[kennisnet-migration-guide-9x.md](host-migration/kennisnet-migration-guide-9x.md), the 7.28 → 9.x
guide, and [kennisnet-rapport-bouwen-en-testen.md](host-migration/kennisnet-rapport-bouwen-en-testen.md),
building their front end against a new release), [peilinglezen.md](host-migration/peilinglezen.md)
and [qti-player.md](host-migration/qti-player.md).

## Reference

The detail behind the TL;DR: each release, the backlog, and how we work.

### The releases at a glance

| Release              | Lane                                   | What it is                                                                                                     | Status                |
| -------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------- |
| **9.x**              | `main`                                 | fixes and non-breaking features for today's hosts, until 10.0 ships                                            | released as it goes   |
| **10.0** (the major) | `next`, as `10.0.0-next.x` prereleases | the host API final, every break, what the day-one hosts need, and what we support working as QTI says          | building; see "10.0"  |
| **10.x** (minors)    | `main`, once 10.0 ships                | additive only: the rest of test navigation, the server work, pure processing, CAT, behaviour and accessibility | planned; see "10.x"   |
| **11**               | `next`, once 10.0 ships                | nothing planned: 10.0 ships without the deprecated names (5·26)                                                | not planned; see "11" |

How the lanes move:

```mermaid
flowchart LR
  V9["9.x on main"] --> PRE["10.0.0-next.x on next<br/>(CitoTestUit, QTI-Editor and Examenkompas test it)"]
  PRE --> V10{{"10.0"}}
  V10 --> V10x["10.x minors on main"]
  V10 --> V11["11 on next"]
  V10x -. "every push to main merges into next" .-> V11
```

### 10.0

Where 10.0 stands: what is left, what is done, and what was decided for it. The decisions
themselves, with their reasons, live in [host-api-decisions.md](host-api-decisions.md) → Decided; this section only
lists them. What was moved out of 10.0 is under "10.x" and "After 10.0".

```mermaid
flowchart LR
  classDef done fill:#d4edda,stroke:#2e7d32,color:#1b4d20
  classDef todo fill:#eceff1,stroke:#607d8b,color:#263238

  D["Done: roadmap 1 T0–T6, T8;<br/>5·2, 3, 5, 6, 8, 10, 12, 13, 15, 17, 18, 20, 23;<br/>G1, part of G5"]:::done
  P26["5·26 no 9.x names,<br/>host-neutral tests"]:::todo
  P25["5·25 docs site: versions,<br/>API reference, LLMs"]:::todo
  P11{{"5·11 ship 10.0"}}:::todo
  D --> P11
  P26 --> P25
  P25 --> P11
```

The phases' own dependencies are in [roadmap-host-api.md](roadmap-host-api.md) → Dependencies.

#### Left before 10.0

The critical path is 5·26, 5·25, the solution state, then 5·11. Nothing else holds up the release.

- [x] **5·26 10.0 without the 9.x names; host-neutral tests and stories** (added 2026-12-18,
      done 2026-12-18: #608, #609 and `test/host-neutral`): every deprecated alias, fallback and
      warning removed (part A); a CI job runs qti-player's tests on every package PR, and the
      host-shaped tests and cookbook stories stay here, named after their behaviour (part B). Steps in [roadmap-host-api.md](roadmap-host-api.md).

- [x] **5·25 the docs site, D3–D4** ([docs-site.md](docs-site.md), added 2026-12-14): the API
      reference generated from `host-api.md` and the CEM, `llms.txt`, and CI checks that keep the
      site in sync with the code. Done 2026-12-18. D1 (Astro 7, Starlight 0.43, link check) is done; D2, versions
      per major, is parked (2026-12-15), so the hosts testing the prerelease still have no docs
      online and 5·11 still loses the 9.x docs; the design (D5) comes last.
- [ ] **Closed items, review and the solution state** ([show-solution.md](show-solution.md), pulled in
      from 10.x on 2026-12-22, user): its five steps, developed next to qti-player's `minimal`.
- [ ] **5·11 ship the major** (its steps in [roadmap-host-api.md](roadmap-host-api.md)): every
      host-migration file complete; CitoTestUit, QTI-Editor and Examenkompas on a prerelease; the
      package READMEs point at `main`; the docs follow the cut; leave pre mode, cut `9.x`, merge
      `next` into `main`, release.

#### Done for 10.0

- **Roadmap 1:** T0–T6 and T8, test navigation complete for one test part.
- **Roadmap 5:** phases 2 (`src` and start-up), 3 (corrections out of the core), 5 and 6 (options
  against QTI, as attributes), 8 (`<qti-item>` has the shape of `<qti-test>`, 2026-12-18), 10 (enforcement), 12 and 23 (design tokens; box slots and feedback
  inputs), 13 (side-effect-free registration), 15 (QTI 3 only), 17 (the support matrix), 18 (every
  deviation fixed, F-10 and F-11) and 20 (Kennisnet's formative flow in qti-player). 14 was dropped.
- **Guardrails:** G1, and the part of G5 phase 17 needs (every registered element in the CEM).
- **Found and fixed on the way:**
  - a resumed item whose attempts are used took a click on its choices (2026-12-13; the choices and
    active-element mixins pass `disabled` and `readonly` on from the first render;
    `delivery.spec.ts`);
  - a changeset under `.changeset/pre/` was never released; `changeset-check` now fails a PR that
    adds one there (2026-12-13);
  - the release after PR #562 is out, `10.0.0-next.80` with extended `1.0.0-next.15`, and
    qti-player's browser tests pass on it (2026-12-12).
- **Checked against the day-one hosts:** Kennisnet's summative flow runs on QTI in qti-player's
  `examples/wikiwijs-summative` and `tests/WikiwijsSummative.test.ts` (2026-12-14; qti-player #14,
  #16): hand-in, grading the open question with `setOutcomes`, the result, the review with the
  answer key, a reload after hand-in. The formative flow is phase 20
  ([kennisnet.md](host-migration/kennisnet.md) → "Can Kennisnet upgrade to 10.0?").

#### Decided for 10.0

| Decision                                                                                               | Decided    |
| ------------------------------------------------------------------------------------------------------ | ---------- |
| Every break ships in 10.0, used by a host or not, because 10.x only adds                               | Releases   |
| No deprecated aliases: a renamed member ships under its new name only (replaces "alias for one major") | 2026-12-18 |
| `<qti-item>` has the shape of `<qti-test>` in 10.0, in one PR (5·8); no `showSolution` on it           | 2026-12-18 |
| F-10: order reads only `min-choices` and `max-choices`, no alias                                       | 2026-12-04 |
| F-11: gaps in an order are the interaction's state; the response is QTI's, with no gaps                | 2026-12-04 |
| The `--button-*` slots hosts set are host API                                                          | 2026-12-08 |
| `<test-navigation>` is not deprecated                                                                  | 2026-12-09 |
| A host reads "answered" in a `<test-stamp>` template                                                   | 2026-12-09 |
| A hand-scored interaction takes its verdict from the score (qti-decisions.md Q-54)                     | 2026-12-09 |
| The corrections types are public                                                                       | 2026-12-09 |
| An adaptive item in a simultaneous part runs as one attempt without its loop (qti-decisions.md Q-4)    | 2026-12-01 |
| Box slots and feedback inputs as tokens, so hosts need no `::part()` for them (5·23)                   | 2026-12-14 |

### 10.x: minors, no breaks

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

#### Moved out of 10.0 (decided)

| What                                                                                 | Where | Decided                |
| ------------------------------------------------------------------------------------ | ----- | ---------------------- |
| Backend scoring through a hook (5·21); Kennisnet uses `setOutcomes` meanwhile        | 10.x  | 2026-12-14             |
| A refused submit shows why, validation through a hook (5·24), with migration entries | 10.x  | 2026-12-14             |
| A disabled look, the bookmark and character-sheet tokens (rest of 5·23)              | 10.x  | 2026-12-14             |
| The message catalogue's host surface                                                 | 10.x  | 2026-12-08             |
| Phases 4, 8, 9 and 16; roadmap 1 T7 and T9; roadmap 6                                | 10.x  | 2026-11-30, 2026-12-04 |

#### Also in 10.x

From "Found" (see [roadmap-found.md](roadmap-found.md)):

- moved into 10.0 with [show-solution.md](show-solution.md) step 1 (2026-12-22): the slider, the PCI and the custom interaction take
  input while `disabled`. The slider's mouse and touch handlers never read it, the PCI locks only
  on an explicit `disable()`, and the custom interaction reads it nowhere; so a resumed item whose
  attempts are used still takes an answer there. Found writing the fix for its choices, where the
  other interactions were read (not run) and do refuse input;
- the lifecycle, time and position move onto the live `DeliveryState` (T8d2), and the
  characterization spec `qti-test-state-json.spec.ts` is rewritten once a public way to answer an
  item exists;
- `test-show-correct-response` reads what a host asked with `showCorrectResponse(true)`, and a
  cleared verdict stays cleared on `qti-item` with `showCandidateCorrection(true)`;
- interactions become plain form-associated custom elements, with one owner of the answer
  ([form-associated-interactions.md](form-associated-interactions.md); found by PR #562);
- the drag-and-drop interactions keep their verdicts when a host changes the answer, as in 9
  (decided 2026-12-11, user); revisit whether they clear like a choice and a text entry (a
  `requestUpdate` in their `response` setter moved the kennisnet VRT baselines), together with
  whether the test judges again after an attempt ends (`test-correction-elements.ts:65`);
- the JSX types: file the second wc-toolkit bug (attribute-only props typed `unknown` when their class
  is exported; the first is jsx-types#61) and drop `tools/build/patch-jsx-*.mjs` once both are fixed
  upstream (roadmap 5 phase 10 → Found, #551);
- `delivery.spec.ts`'s `it.todo` for #550 becomes a test: the ref id read in a microtask after
  `qc-item-rendered`;
- `tsc` runs in CI and passes locally (G4);
- extended text gets rich text entry for `format="xhtml"` (today plain, Q-58) and the character
  counters of the shared vocabulary (`qti-counter-up`, `qti-counter-down`, vocabulary §1.2.3.2,
  counting from `expected-length`, only the characters the candidate typed); the todo stories
  Q5-L2-D104 to D110 pass when it is done.

Host requests and gaps judged 10.x (they were rows under "Not yet in a sub-roadmap"):

| What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Today                                                                                       | Slot                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Keep loaded items in the navigation instead of fetching each again (issue #242); without the #85 race                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | every navigation fetches the item                                                           | 10.x, after roadmap 1 T7                                                           |
| Corrections options as attributes on the corrections elements (`correct-response-mode`, `host-api.md` → Delivery options); then revisit whether `configContext` still passes unknown keys through (`host-api-decisions.md` → Decided, 2026-12-07)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | keys of `configContext`, passed through                                                     | 10.x, after 5·6 (judged 2026-12-12)                                                |
| Which items changed since their last check, on the computed item (`computedContext`), so a formative host need not keep its own set (found by roadmap 5 phase 20), also on `StampItem` ([api-extension-kennisnet-wikiwijs.md](api-extension-kennisnet-wikiwijs.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | internal (`#changed` in `test-navigation`); hosts keep a set in `itemData`                  | 10.x (judged 2026-12-12)                                                           |
| `graded`: whether a hand-scored item (`external-scored`) was scored yet, on the computed item and on `StampItem`. It can not be derived: QTI starts a numeric outcome at 0 without a default (info model §2.2.2.3), so `SCORE` 0 is "not graded" or "wrong". `qti-test` keeps it per item: on when `setOutcomes` sets `SCORE`, off when the answer changes or a new attempt starts, saved in `state`. "Still to grade" is then `externalScored == 'human' && !graded`. `<test-scoring-buttons>` gives it to its template, so no button looks chosen before the item is graded, and replaces the grading script of qti-player's two Wikiwijs pages. Ours, not QTI's: a `Q-` entry when built (found by roadmap 5 phase 20; [api-extension-kennisnet-wikiwijs.md](api-extension-kennisnet-wikiwijs.md)) | not exposed; hosts track what they graded                                                   | 10.x (judged 2026-12-12; shape 2026-12-22), with the `externalScored` row below    |
| `externalScored` on `StampItem`, so a template need not keep its own list of hand-scored items ([api-extension-kennisnet-wikiwijs.md](api-extension-kennisnet-wikiwijs.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | on the computed item, not in the stamp contract; hosts keep `item.data.human`               | 10.x (judged 2026-12-17)                                                           |
| Test outcomes in the stamp (`test.outcomes.<identifier>`), for a result page from outcome processing ([api-extension-kennisnet-wikiwijs.md](api-extension-kennisnet-wikiwijs.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | only `qti-test.getOutcome()`; hosts sum item scores in the template                         | 10.x (judged 2026-12-17)                                                           |
| Show the `atEnd` `<test-feedback>` of a submitted test again after a restore: today it shows only once `submit()` runs again, so a host that saves `state` (qti-player's classroomready) cannot show the result page from it. Q-62 gets a line (found by the qti-player cookbook audit, 2026-12-11)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `<test-feedback>` reacts to `qc-test-submitted` and later outcome changes only              | 10.x (judged 2026-12-12); qti-player PR #5 (classroomready) shows the gap          |
| Say why feedback shows: `qc-item-feedback-show` has no cause, so a host cannot tell feedback from a just-ended attempt from feedback restored with a session; qti-player's vraagtypen guesses with a timer (cookbook audit)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `detail`: `{ kind, identifier, outcomeIdentifier, element, item }`                          | 10.x (judged 2026-12-12)                                                           |
| The test's own first navigation is not a candidate's: `qc-test-navigate` is sent for it too, and qti-player's wikiwijs keeps a `first` flag to skip it. Check whether `start-at` already changes it (cookbook audit)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | sent as any other request                                                                   | 10.x; check after `start-at` adoption (judged 2026-12-12)                          |
| Render cost of `navigate="section"`: a section of about 14 items repaints in full on every answer and scroll; qti-player's examen sets `content-visibility: auto` on `qti-assessment-item-ref` (50-1000 ms per frame without it). The theme sets it, or the section renders fewer items (cookbook audit)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | the host sets it                                                                            | 10.x, next to "`test-container` holding only the current item" (judged 2026-12-12) |
| Tokens for what `::part()` still does in hosts: the feedback shape (`box-shadow`, accent border, tint of `::part(feedback)`), button padding, alignment, minimum size and border width (`::part(button)`), and the on/disabled look of `test-*` elements that hosts select by attribute (`[disabled]`, `[shown]`, `[bookmarked]`). "Tokens only" (host-api-decisions.md → Decided, 2026-12-10) promised a token where a look cannot be had; these have none and no plan. Decide per item: a token, or lost to hosts (cookbook audit)                                                                                                                                                                                                                                                                  | built 2026-12-14 (roadmap 5 phase 23): box slots and feedback inputs; the disabled look not | 10.x: `--button-disabled-*`                                                        |
| Build `--qc-color-bookmark` (`<test-bookmark>`) as an `@cssprop` component token: decided 2026-12-10 (host-api-decisions.md → Decided), no step builds it. `--qc-size-sheet` dropped 2026-12-14: the character sheet is `20em` wide, `font-size` scales it. qti-player's examenkompas sets `--qti-bookmark-color` meanwhile                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | decided, not built                                                                          | 10.x, `qti-extended` (judged 2026-12-12): additive                                 |

### After 10.0: experiments

Not tied to a release ([roadmap 8](roadmap-basic-profile.md)):

**After 10.0, an experiment on a branch** (decided 2026-12-09): the basic profile and the feature
modules ([feature-modules.md](feature-modules.md); [roadmap 8](roadmap-basic-profile.md) phase 19,
parked). A basic that ships before 11 is an extra entry point.

**After 10.0, with the basic profile:** the import checker's I4 ([qti-import.md](qti-import.md)).

| What                                                        | Where                             | Decided    |
| ----------------------------------------------------------- | --------------------------------- | ---------- |
| The basic profile (5·19), too large for 10.0                | after 10.0, a branch              | 2026-12-09 |
| The import checker `qti-import`, opt-in on its own 0.x line | next to 10.0, does not hold it up | 2026-12-10 |

### 11: the removals

Once 10.0 ships, `next` holds 11. Nothing is planned for it: 11 was to remove what 10.0 kept as a
deprecated alias for one major (`cito-` tokens and events, `test-url`, `testContext`,
`sessionContext`, `auto-score-items`, the item-container members, …), and on 2026-12-18 the user
moved those removals into 10.0 (5·26). What a host changes is in host-api.md → "Removed in 10.0"
once 5·26 lands (until then → Deprecated names).

### Not yet in a sub-roadmap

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

| What                                                                                                                                                            | Today                              | Slot                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------- |
| A processor for response, outcome and template processing without the DOM                                                                                       | processing runs as custom elements | roadmap 3                                       |
| `test-container` holding only the current item, not the whole test                                                                                              | the whole test is in the DOM       | roadmap 2 (CitoTestUit)                         |
| A .NET port of `delivery`, checked against roadmap 1's test vectors                                                                                             | none                               | after roadmap 2                                 |
| [Feature modules](feature-modules.md): load only the QTI a test uses; to investigate, API-neutral                                                               | every feature always bundled       | roadmap 8, after 10.0 (it said: decide with T8) |
| A comment plugin in `qti-extended` (`qc-item-comment`): one per item in a `<template item-ref>`, or following the current item among the controls; from PR #381 | T3c carries `allow-comment`, no UI | after roadmap 1 T3c                             |

Test navigation (everything about moving through a `qti-assessment-test`) is in roadmap 1's "QTI
test support" table; adaptive selection is roadmap 4.

### How we work

#### Releases: 10.0, 10.x, 11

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
- **No deprecated aliases** (2026-12-18, replaces "11 removes the deprecated aliases"): a renamed
  or removed member is gone in the major that renames it, listed old → new in host-api.md. 11 has
  nothing planned.

#### How phases work

Each phase is one branch, one worktree and one PR into `next` (or one PR per step, where it says
so). Once 10.0 has shipped, a 10.x phase goes into `main`, which then holds 10.x, and `next` holds 11. The PR that ships a phase sets its status in its roadmap and ticks its steps in the same
commit, so no roadmap runs behind the code. A phase starts only when everything in **Needs** is
`done`. When something found in a phase changes a decision, the decision goes into
`host-api-decisions.md` and the phase gets a line under **Found** ([roadmap-found.md](roadmap-found.md)).

#### In every phase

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

#### The accessibility gate

Decided before the phases (2026-10-28), built in G4: it is in
[roadmap-guardrails.md](roadmap-guardrails.md) → The accessibility gate.

### Found

What the phases found that changed the plan is in [roadmap-found.md](roadmap-found.md), newest first.
