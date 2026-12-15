# Roadmap 7: the server harness, `apps/server`

**In short:** this roadmap is the server harness (added 2026-12-04, with the user): `apps/server`, a
private reference server in the monorepo that runs `delivery` behind HTTP and scores with today's
processing in JSDOM, later with roadmap 3's pure processing, checked against the same scoring
vectors that decide whether the .NET qti-scoring-engine can be a backend. JavaScript first. It is
the blueprint for roadmap 2's server, which stays in its own repo; qti-express stays outside as an
archive.

The seventh sub-roadmap (see [ROADMAP.md](ROADMAP.md)): a small reference server in the monorepo
that proves `@qti-components/delivery`, and later the processing, run on a Node server behind
HTTP, with tests at every layer. Decided with the user on 2026-12-04: JavaScript first; scoring on
the server starts with today's processing in JSDOM, moves to the pure processing of
[roadmap 3](roadmap-pure-processing.md), and the scoring vectors decide later whether the .NET
[qti-scoring-engine](https://github.com/Citolab/qti-scoring-engine) can be a backend. The rules in
[ROADMAP.md](ROADMAP.md) → "In every phase" apply. Plans are written before each phase starts.

## Why in the monorepo, and what stays outside

- **In the monorepo** (`apps/server`, next to `apps/e2e`): a change in `delivery` or the processing
  that breaks the server fails CI in the same PR, the vectors and fixtures are shared, and the
  end-to-end test runs basic and the server together. No yalc or pkg.pr.new round trips.
- **Outside, on published versions:** a real server (the CitoTestUit pilot, roadmap 2) keeps its own
  deploy, storage, auth and choice of scoring, in its own repo. It is the real consumer of the public
  API; `apps/server` is its blueprint.
- **qti-express** (`../qti-express`, last changed 2025-04) stays where it is, as an archive. Its
  scoring loads the whole CDN bundle into JSDOM; N3 does the same thing from the workspace packages,
  so it is a rewrite, not a move.

`apps/server` is private and never published; it has no persistence and no auth. It imports only
public entry points (a lint rule, as for `apps/e2e`), so it tests the host API, not the internals.
Our own extensions (`data-qc-*`, custom operators) are plugged in there through the same module
registration hosts use ([feature-modules.md](feature-modules.md)), which proves extending works on
a server too.

## The test layers

| Layer                | What it proves                                                                                    | Where                                                                               | Today                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1. Unit              | the rules are right: `delivery`, later the pure processing                                        | vitest `node` project, JSON vectors                                                 | exists; `no-browser-globals.spec.ts` guards `delivery` |
| 2. Installed in Node | the **packed** packages import and run under Node ESM: exports maps, no hidden DOM dependency     | a smoke spec over the packed tarballs, like `consumer-types` in `ci:push-quality`   | missing (N1)                                           |
| 3. Server contract   | commands and state over HTTP, (de)serialization, resume; scoring: item XML + responses → outcomes | `apps/server` specs, in-process requests, no port; a vitest `server` project (Node) | missing (N2, N3)                                       |
| 4. End to end        | basic `qti-test` in the browser against the server: the server resolves and scores, basic renders | vitest browser project; a `globalSetup` starts the server                           | missing (N4)                                           |

Layer 1 needs no server. The server adds value from layer 3 on: the JSON boundary between server and
browser is where it goes wrong. Layer 2 is cheap and catches the most common Node failure, a package
that runs in the repo and not once installed. Layer 4 runs in CI only, not in the pre-commit hook.

## Scoring: three engines, one set of vectors

1. **JSDOM, today's processing (N3).** The server builds the item in JSDOM from the workspace's
   `@qti-components/processing` and the item element, sets the responses and reads the outcomes, as
   qti-express did with the CDN bundle. It works now, needs nothing from roadmap 3, and is the
   baseline the other engines are checked against.
2. **Pure processing in JavaScript (N5, after roadmap 3).** The evaluator walks `@xmldom/xmldom`
   nodes; no JSDOM. It replaces engine 1 once both give the same outcomes on every vector.
3. **.NET, the qti-scoring-engine (later, not in this roadmap).** It runs the same scoring vectors
   (roadmap 3's design). Where it agrees on all of them, the server can hand scoring to it behind
   the same interface; where it does not, a difference is a bug in one engine or a question for
   `.claude/rules/qti-spec.md`.

The scoring vectors are roadmap 3's (P1 fixes the format: item XML + a candidate's responses → the
outcome variables). Until P1, N3 checks against the conformance fixtures' expected outcomes in
`apps/e2e`; from P1 on, engine 1 runs the vectors too, which also checks roadmap 3 against today's
behaviour.

The server scores through one interface (`score(item, responses) → outcomes`), so swapping an
engine changes no route and no test.

## Status

| #   | Phase                                              | Needs                     | Status |
| --- | -------------------------------------------------- | ------------------------- | ------ |
| N1  | `apps/server` and the installed-in-Node smoke spec | none                      | todo   |
| N2  | Delivery over HTTP                                 | N1                        | todo   |
| N3  | Response processing in JSDOM                       | N1                        | todo   |
| N4  | Basic against the server, end to end               | N2, N3; the basic profile | todo   |
| N5  | Pure processing replaces JSDOM                     | N3; roadmap 3 P3          | todo   |

## Phases

### N1. `apps/server` and the installed-in-Node smoke spec

- [ ] `apps/server`: private, a minimal HTTP server (framework chosen in the phase's plan; Express
      only if it earns its place), workspace dependencies only, public entry points only (lint).
- [ ] A vitest `server` project, Node environment, for `apps/server/**/*.spec.ts`.
- [ ] Layer 2: pack `delivery` (and the processing packages once N3 uses them) through pnpm, install
      the tarballs in a temp folder, run one delivery vector under plain Node. In CI, next to
      `consumer-types`.

### N2. Delivery over HTTP

- [ ] Routes for a test session: start (test XML, seed) → `DeliveryState`; a command → the next
      state; the state survives a JSON round trip and a restart (resume).
- [ ] The server resolves what basic leaves out (selection and ordering, the "prepare" step in
      [feature-modules.md](feature-modules.md)) and serves the resolved test.
- [ ] Contract specs, in-process, over roadmap 1's delivery vectors where they fit.

### N3. Response processing in JSDOM

- [ ] `score(item, responses) → outcomes` with JSDOM and the workspace's processing and item
      element. Measure first what the item needs from the DOM (custom elements, `attachInternals`,
      adopted stylesheets); the server sets the responses directly, so the interactions may not
      need to render.
- [ ] A route: item + responses → outcomes; specs against the conformance fixtures' expected
      outcomes; from roadmap 3 P1, against the scoring vectors.
- [ ] Our custom operators registered the way a host would, and scored.

### N4. Basic against the server, end to end

- [ ] A browser spec: basic `qti-test` gets the resolved test from the server, sends responses, shows
      the outcomes the server returns; a resume restores from the server's state.
- [ ] Needs the basic profile, an experiment after 10.0 ([host-api-decisions.md](host-api-decisions.md) → Decided).

### N5. Pure processing replaces JSDOM

- [ ] The pure evaluator behind the same `score` interface; engine 1 and engine 2 agree on every
      scoring vector; then JSDOM leaves `apps/server`.
- [ ] Open: whether a .NET backend is tried behind the same interface, once the qti-scoring-engine
      runs the same vectors (roadmap 3).

## Questions (not decided)

- **Q1. The relation to roadmap 2** (the CitoTestUit pilot, which scores in .NET today): is
  `apps/server` its starting point, or only its blueprint? Proposed: blueprint; the pilot's server
  lives with CitoTestUit.
- **Q2. The lane.** `apps/server` changes no published package, so its phases could go into `next`
  now, next to roadmaps 1 and 5. N4 waits for the basic profile either way.
- **Q3. JSDOM's gaps.** If the item needs browser APIs JSDOM lacks, N3 may need small shims;
  they live in `apps/server`, never in a published package.
