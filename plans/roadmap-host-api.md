# Roadmap 5: the host API major

The fifth sub-roadmap (see [ROADMAP.md](ROADMAP.md)): the order in which [host-api.md](host-api.md)
is built. It runs now, next to roadmap 1, and ships 10.0 (phase 11). Phases 4, 8, 9 and 16 follow
in 10.x minors (ROADMAP.md → Releases; decided 2026-11-18, widened 2026-11-30, narrowed
2026-12-04). It no longer waits for
roadmap 4: later roadmaps only add members and fields to the surface built here. `host-api.md`
says what the API is and holds every decision; this file says what is built when. The rules in
[ROADMAP.md](ROADMAP.md) → "In every phase" apply.

Phase numbers are kept from the single roadmap they came from (phases 0, 1 and 7 left it), because
the rules, plans and code comments name them.

## Dependencies

```mermaid
graph LR
  PG[G Guardrails] --> P13[13 Side-effect-free registration]
  PG --> P15[15 QTI 3 only]
  PG --> P16[16 Docs prose on the site]
  P2[2 src and start-up]
  P3[3 Corrections out]
  P5[5 Options research]
  P2 --> P4[4 Core stories plain]
  P3 --> P4
  P5 --> P6[6 Options as attributes]
  P2 --> P8[8 qti-item shape]
  P6 --> P8
  P2 --> P9[9 Hooks, loading, reset]
  P3 --> P9
  P6 --> P10[10 Enforcement]
  P10 --> P11[11 Ship the major]
  P12[12 Design tokens]
  P12 --> P11
  P17[17 QTI support matrix] --> P11
  P18[18 Deviations fixed] --> P11
  P11 -. "after 10.0, on a branch" .-> P19["19 Basic profile, experiment"]
  P21[21 Backend scoring hook] --> P20[20 Kennisnet flow on QTI]
  P22["22 Hooks as events (10.x)"]
  P18 --> P20
  P20 --> P10
  P24[24 Refused submit shows why; validity hook]
  P25[25 Docs site: versions, API reference] --> P11
  P25 -. "then, 10.x" .-> P16
```

Critical path: 25 and then 11 are left before 10.0 (5, 6, 10, 17, 18, 20 and 23 are done, 2026-12-14).
4, 8, 9 and 16 are 10.x (narrowed 2026-12-04), 21 and 24 too (2026-12-14); 14 was dropped (2026-12-07).

## Status

| #   | Phase                                             | Needs              | Status  |
| --- | ------------------------------------------------- | ------------------ | ------- |
| 2   | `src` on `qti-test` and start-up                  | none               | done    |
| 3   | Corrections out of the core                       | none               | done    |
| 4   | Core stories in the plain markup (10.x)           | 2, 3               | todo    |
| 5   | Options against QTI: research and docs page       | none               | done    |
| 6   | Options as attributes, `configContext` as a view  | 5                  | done    |
| 8   | `<qti-item>` has the shape of `<qti-test>` (10.x) | 2, 6               | todo    |
| 9   | Hooks, `:state(loading)`, `reset` (10.x)          | 2, 3               | todo    |
| 10  | Enforcement                                       | 6, 20              | done    |
| 11  | Ship the major                                    | 10, 12, 17, 18, 25 | todo    |
| 12  | Design tokens: one source for the tier-1 inputs   | none               | done    |
| 13  | Side-effect-free registration                     | G1                 | done    |
| 14  | `qc-` names for our own elements                  | G1                 | dropped |
| 15  | QTI 3 only                                        | none               | done    |
| 16  | Docs prose on the Astro site (10.x)               | G1                 | todo    |
| 17  | QTI support matrix, generated                     | none               | done    |
| 18  | Every deviation in what we support fixed          | T8                 | done    |
| 19  | The basic profile, an experiment after 10.0       | 11                 | parked  |
| 20  | Kennisnet's flow in the qti-player example        | 18                 | done    |
| 21  | Backend scoring hook; requests as hooks (10.x)    | none               | todo    |
| 22  | Hooks as events: transform, stimulus (10.x)       | none               | todo    |
| 23  | Design tokens update                              | 12                 | done    |
| 24  | Refused submit shows why; validity hook (10.x)    | none               | todo    |
| 25  | Docs site: versions, API reference, LLMs          | none               | todo    |

"none" means nothing beyond roadmap 1's T0 and T1. Phase 11 (10.0) also needs roadmap 1's T8 and the
part of G5 that phase 17 needs; phases 4, 8, 9 and 16 and roadmap 1's T7 ship in 10.x (narrowed
2026-12-04). Roadmap 6 ships in 10.x and does
not hold up phase 11 (decided 2026-11-30); F-10 and F-11 moved into phase 18, and C2 landed
before 10.0 (#365).

## Phases

### 2. `src` on `qti-test` and start-up

Plan: [host-api.md](host-api.md) → `<qti-test>` properties, Decided "Start-up is explicit" (#328).
Scope: `qti-test`, `test-container`, the state mixin.

- [x] `src` on `qti-test`; `test-url` on `test-container` a deprecated alias.
- [x] `state` may be a promise; the seed in `session.seed`; `start-at`; `navigate` defaults to `item`.

- [x] Host-migration entries from #328: CitoTestUit and Examenkompas (`state = fetchState()`
      instead of their own first `navigateTo`, required), Kennisnet and qti-player (recommended).
- [x] CitoTestUit's and Examenkompas's start-up run against the new contract: the entries were read
      from their source, not run here. Both hosts run the `10.0.0-next` builds by hand online with
      their teams, so they check it there (decided 2026-12-08).

The `item` default ships only together with the promise `state` and `start-at`. On its own it was
tried and reverted: CitoTestUit leaves `navigate` unset and navigates itself once its state is in, so
a default start would show item 1 first.

Done when: `<qti-test src="…"><test-container></test-container></qti-test>` loads and starts, the
#328 play functions pass (a sync state opens the saved item with one navigation; a promise state
resolving after load never shows item 1; `null` opens item 1; `start-at` wins; `section` restores
the section), and CitoTestUit's start-up is checked against the new contract (by its team, online).

Found (2026-12-01): selection and ordering run when the test loads, with the seed, so a promised
`state` that carries `session.seed` holds back the transform (not the fetch) until it settles.
Examenkompas starts itself with `navigateTo` like CitoTestUit and gets the same migration entry.
qti-player has its own host-migration file. `src` wins over `test-url`.

Found (2026-12-03): no host used `state` or the test's own start: all four restore `testContext` on
`qti-assessment-test-connected` and navigate themselves. CitoTestUit and Examenkompas leave
`navigate` unset, so the start is breaking for them (required entries); Kennisnet sets `navigate`
and gets a recommended entry (a promise fixes its dropped late state), not "no change". Items now
shuffle their choices with the state's seed. `start-at` respects linear mode and, with
`navigate="section"`, opens the item's section; it stays in the candidate's test part (host-api.md → Decided).

### 3. Corrections out of the core

Plan: [host-api.md](host-api.md) → Decided "The core does not know the corrections package" (#245).
Scope: `packages/qti-corrections`, the four interaction `*.styles.ts` with `full-correct-response`
(match, gap-match, associate, order), `qti-base` config, the item and interaction docs.

- [x] Every correction method, property, attribute and option lives on the corrections package's
      extended elements; `correctResponseMode` and `fullCorrectResponseOnlyWhenIncorrect` leave the
      core `ConfigContext` (`CorrectionConfig` in the package).
- [x] Correction stories, specs and VRT baselines move into the corrections package.
- [x] The core names no corrections package (the #245 list, and `qti-test.host.api.stories.ts`); `core-boundary.spec.ts` holds it.
- [x] The correction paint leaves `qti-theme` for a stylesheet of the corrections package, which a
      host loads itself (decided 2026-12-01), in the container's `<template><style>`; the Kennisnet
      corrections VRT moves with it, and `tests.md` says where VRT lives.
- [x] `showCorrectResponse(show)` and `showCandidateCorrection(show)` on the package's `qti-test`
      and `qti-item`; they hold until the next call. Its two options become attributes in
      phase 6, with the others.

PRs: (1) core cleanup and `core-boundary.spec.ts`; (2) the paint out of `qti-theme`; (3) stories,
specs and VRT into the package; (4) the methods, which ticks this phase.

Done when: `grep` finds no correction member or package name in the core, and the core builds and
tests without `@qti-components/corrections` installed.

### 4. Core stories in the plain markup

10.x (moved out of 10.0 on 2026-12-04). Plan: this file. Scope: core stories in `packages/qti-test`, `qti-elements`, `interactions/*`.

- [ ] Every core test story uses
      `<qti-test src="…"><test-container></test-container><nav><test-prev></test-prev><test-next></test-next></nav></qti-test>`,
      with no delivery option set.
- [ ] A story that needs an option moves to the options docs page (phase 5).
- [ ] The corrections package gets one overview story per correction interaction, in plain markup
      (no `play()` that calls methods): a panel per combination of candidate correction,
      `show-correct-response` and `show-full-correct-response`, and partial credit where it
      applies (issue #256). First one story, agreed, then the rest. Decide `extended-text`: QTI gives
      it no correct response, yet `QtiExtendedTextInteractionCorrection` exists; a `Q-` entry or
      remove the class.

Done when: no core story sets an option; any failure is a departure from QTI and gets a line under
Found, to be fixed or turned into an option.

### 5. Options against QTI: research and docs page

Decisions: [host-api.md](host-api.md) → Decided, "Options against QTI" (2026-12-01). Docs page:
`apps/site/src/content/docs/qti-test/delivery-options.mdx`. Docs only.

- [x] Per option: which hosts set it and why (read from host source, not run).
- [x] Per option: the QTI rule it departs from, with the spec section.
- [x] Keep, change the default or drop, recorded in `host-api.md`; host-migration entries for CTU,
      EK and PL.
- [x] The site page "Delivery options".

Done when: every option has a decision in `host-api.md` and a section on the docs page. That the
core stories set no option and pass is phase 4's "Done when".

Found:

- EK and PL set `configContext` on `test-navigation` (PL also on `test-container`), which consume
  the config and do not provide it, so the interactions never see those values (read, not run).
  Kennisnet's older player (`scripts/player/test/initTest.ts`) does the same; its current one
  (`projects/shared/src/lib/qti/qti-test.ts`, surveyed in `kennisnet.md`) sets it on `qti-test`.
  Phase 6's `configContext` on `qti-test` is the fix; the host files say so.
- `configContext` keeps its name (user, 2026-12-03): the 2026-10-27 rename to `config` is reversed,
  so no host changes it. `host-api.md` → Decided.

### 6. Options as attributes, `configContext` as a view

Plan: [host-api.md](host-api.md) → Delivery options, Decided "Options are attributes", "One disable
option", "Names". Scope: `qti-base` config, `qti-test`, interactions core.

- [x] Every option that survives phase 5 is an attribute with a reflecting property; `pciIframe`
      becomes `pci-sandbox` and `pci-allow`, with `configContext.pciIframe` the object over both.
      Also T5b's `timing-save-interval` and `pause-when-hidden`: documented as attributes, set only
      through `configContext` today.
- [x] `auto-score-items` (on `test-navigation` only), `reportValidityAfterScoring` and
      `test-end-attempt` `require-answer` still work and warn once; none becomes an attribute on
      `qti-test` or `qti-item`.
- [x] `configContext` reads and merges; it keeps its name, no `config` (decided 2026-12-03).
- [x] `disableAtMaxChoices` replaces both disable options.
- [x] `itemData` and `setOutcomes`; the old names deprecated aliases.

Done when: each option works set as an attribute and through `configContext`, and the deprecated names warn once.

Shipped in two PRs (decided 2026-12-07, user): the options first (`feat/options-as-attributes`),
then `itemData` and `setOutcomes`, which ticks the phase.

Found (2026-12-07):

- `test-navigation.configContext` is now an alias of `qti-test`'s (warns once), so the options EK
  and PL set there reach the interactions (phase 5, Found). For EK that switches on
  `disableAfterIfMaxChoicesReached: true`, which never took effect before: a behaviour change in its
  host file. `test-container` still has no config property (PL sets one; it does nothing).
- The corrections options stay keys of `configContext` and pass through the view; their attributes
  are a slot in `ROADMAP.md` → Not yet in a sub-roadmap, with the pass-through to revisit then
  (`host-api.md` → Decided).
- `allowReorder` and `inlineChoiceAutosize` are `boolean | undefined` properties (user;
  `host-api.md` → Decided).
- `setOutcomes` on an item not on screen writes into the test state, and `qc-test-set-outcomes`
  ships with it, replacing `qc-test-update-outcome` (user; `host-api.md` → Decided).
  `<test-scoring-buttons>` sends it.

### 8. `<qti-item>` has the shape of `<qti-test>`

10.x (moved out of 10.0 on 2026-12-04: only additive; removing `item-container` members waits for 11). Plan: [host-api.md](host-api.md) → `<qti-item>`, Decided "`<qti-item>` has the shape of `<qti-test>`" (#236).
Scope: `packages/qti-item`.

- [ ] `src`, `xml`, `state`, `view`, `configContext`, `qtiContext`, `disabled`, `readonly`, the transform
      callback on `qti-item`; `item-container` keeps only the registry and the `<template><style>`.
- [ ] `QtiItemState` round-trips between a test and a standalone item; `qc-item-state-changed`.
- [ ] `<qti-item>` handles its requests itself, `qc-item-set-outcomes` first: a plugin beside the
      item sends it to `<qti-item>`, not to the inner item (found in phase 10).
- [ ] `<qti-item>`'s own `disabled` and `readonly` get their own `.api` story: the contract-stories
      spec cannot tell them from the inner item's, which `qti-item.api.stories.ts` already names
      (`NAMED_FOR_ANOTHER_ELEMENT`).
- [ ] `<qti-item>` gets `showSolution(show)`, as on `qti-test`, once it has an item session: a
      standalone item has no item session control and no lifecycle to gate it (moved from phase 18,
      decided 2026-12-10 with the user).

Done when: an item state saved in a test restores into a `qti-item` and back.

### 9. Hooks, `:state(loading)`, `reset`

10.x (moved out of 10.0 on 2026-12-04). Plan: [host-api.md](host-api.md) → Hooks, Styling (#243), `<qti-test>` methods (#244).

- [ ] `qc-item-answer-key-shown` and `qc-item-correction-shown` (sent by the corrections package).
- [ ] A load's lifecycle, one story set in `apps/e2e` with msw delaying or failing item responses
      (`slow-loading-items.stories.ts` has the setup), see host-api.md → Decided "A load starts,
      then succeeds or fails, and a failure keeps the screen":
  - [ ] `:state(loading)` on `qti-test` and `qti-item`, from `qc-test-navigation-started` until
        the navigation ends.
  - [ ] `requestTimeout` aborts an item or stimulus load and sends `qc-test-navigation-failed`;
        `0` means no limit.
  - [ ] A failed navigation (timeout, an item that does not load, an unknown id) keeps the item
        on screen.
- [ ] `reset(itemId?)` on `qti-test`, `reset()` on `qti-item`; and a reset control usable inside
      `<template item-ref>`, which resets that item (issue #244).
- [ ] `qc-test-load-failed` on `qti-test`, as `qc-item-load-failed` on the item: a test whose XML
      does not load or parse sends it, instead of only logging (`test-container`'s `#load`) and
      leaving a blank page (issue #19).

Done when: the Kennisnet table in Hooks has a story per row.

### 10. Enforcement

Plan: [host-api.md](host-api.md) → How this is enforced (#240, #251).

- [x] Exports not in `host-api.md` are `@internal`, and CI fails on a public name it does not
      list (reworded 2026-12-10, user; host-api.md → Decided "As private as possible in 10.0; four
      hosts"). No `.d.ts` trim and no member tags (narrowed the same day, user).
  - [x] Check Kennisnet's items for response processing and qti-player's members
        (`host-migration/qti-player.md`) against `host-api.md`, before anything is trimmed:
        an unlisted member breaks qti-player's build (2026-12-10).
  - [x] `host-api.md` shrinks to what Examenkompas, CitoTestUit, Kennisnet and qti-player use;
        QTI-Editor's names (Editor) and Peilinglezen leave the public promise (2026-12-10,
        Decided "The shrink"); qti-player's plugins and the stamp's item fields are added with
        their `.api` stories, and Styling, CONTRACT §11 and the site's styling guide say tokens
        only.
  - [x] Built from the shrink: `computedItemContext` to `@qti-components/base/internal`;
        `--qc-color-order-placed*` out of `qc.tokens.json`; `hasCorrectResponse` typed on a
        computed item (it was there, untyped); `tokens.spec.ts` accepting `@cssprop` component
        tokens (2026-12-10).
  - [x] Every unlisted export tagged `@internal`, checked by `host-api-reports.spec.ts`; the
        Editor names stay public where they are (2026-12-10, user). API Extractor fails on a
        public signature that uses an `@internal` name (`ae-incompatible-release-tags`).
  - [x] ~~Every unlisted class member tagged `@internal`~~ and ~~the published `.d.ts` trimmed~~:
        dropped (2026-12-10, user). A class's members are public only where `host-api.md` lists
        them, as the page says; the gate (`pnpm run test`, `tools/host-api`) runs in CI.
  - [x] API Extractor reports in CI (`pnpm run api`, the `package` job); `qti-base` and `qti-test`
        tagged `@public` / `@internal` (2026-12-07).
  - [x] `qti-item`, `qti-transformers` and `qti-loader` tagged and reported (2026-12-07).
  - [x] `qti-elements`, `qti-processing` and `qti-corrections` tagged and reported (2026-12-07).
  - [x] `qti-extended`, `qti-delivery` (`@beta`) and `qti-utilities` tagged and reported (2026-12-07).
  - [x] `interactions-core`, the 21 interactions and `qti-interactions` tagged and reported
        (2026-12-07).
  - [x] The umbrella `@citolab/qti-components` reported: `.` and `qti-test/plugin-api`, read from
        the bundled `.d.ts` (2026-12-07).
  - [x] Internal names leave each root entry; the ones other packages import move to
        `<package>/internal` (not `stripInternal`, see Found).
    - [x] `base`: 27 names to `./internal`, 25 no longer exported; `utilities` internal as a whole;
          custom operators public (2026-12-07).
    - [x] `elements`, `test` and `transformers` with one name each in `./internal`; the internals of
          `interactions-core`, `corrections`, `extended`, `interactions`, `item`, `processing` and
          the PCI no longer exported from the root, so not from the umbrella either;
          `getItemByUri` public (2026-12-07).
  - [x] No `./*` wildcard exports: `interactions-core` shares its mixins and hotspot helpers
        through `./internal`; `loader` and `utilities` have an `exports` map (2026-12-07).
  - [x] Types public signatures use are exported, or written out where they were local aliases;
        element base classes exported as types (2026-12-08).
- [x] The custom-elements manifest lists only the public members: private, protected, `#private`
      and static members out everywhere, QTI elements keep their attribute-backed properties, and
      our own elements' unlisted members are `@internal` or `#private` (2026-12-08).
- [x] `sessionContext` and `testContext` deprecated in 10.0 and removed in 11; `view` an input only;
      whether `computedContext` is renamed decided ([delivery-state.md](delivery-state.md)): both
      contexts and their types `@deprecated`, `view` a property on `qti-test`, `computedContext`
      kept (2026-12-08).
- [x] Contract stories for every member; host-shaped tests for Kennisnet (issue #251). CitoTestUit
      and Examenkompas get none: they run the `10.0.0-next` builds by hand online with their teams
      (decided 2026-12-08).
  - [x] A spec fails on a member with no story, with a shrink-only list of the gaps
        (`tools/host-api/host-api-stories.spec.ts`); stories for `view` and
        `postLoadTransformCallback` on `qti-test` and the item's delivery options (2026-12-08).
  - [x] The `qti-test` events and requests (2026-12-08): `qti-test.events.api.stories.ts` and
        `qti-test.requests.api.stories.ts`; `submit()` with them.
  - [x] The rest that is built (2026-12-08): the item's `disabled`/`readonly`/`processResponse()`,
        `qti-item`'s `view`, `qtiContext`, `qc-item-rendered` and `qc-item-response-changed`,
        `test-container`'s `customElementRegistry` and `<template><style>`, `<test-stamp>`'s
        `debug`, `test.plugins` and `<test-section-link>`, `<test-lock>`'s `unlock()`; new
        `test-container` and `test-lock` `.api` files. What is left on the gap list is not built.
  - [x] Host-shaped tests (2026-12-08): `apps/e2e/src/tests/hosts/kennisnet.spec.ts`, on the
        shared `host-harness.ts`.
- [x] The `--button-*` slots in qti-theme `CONTRACT.md` §8 as host API, each reading its old
      `--test-button-*` name for one major (decided 2026-12-08, host-api.md → Decided).
- [x] The four Kennisnet decisions (2026-12-09, host-api.md → Decided). `<test-navigation>` not
      deprecated needs no code (the plans say so). Before stripping: `QtiTestCorrection`,
      `QtiItemCorrection`, `CorrectionConfig` and `CorrectResponseMode` lose `@internal` and are
      exported as public types. The "answered" `it.todo` in `kennisnet.spec.ts` becomes a test
      through a `<test-stamp>` template. A hand-scored interaction takes its verdict from `SCORE`
      against `MAXSCORE` (qti-decisions.md Q-54); the extended-text `candidate-correction`
      attribute goes, with a breaking entry in `kennisnet.md` and a changeset. Built 2026-12-10;
      no verdict without `SCORE` or `MAXSCORE` (user), and `qti-import` warns about it.
- [x] Before stripping: `host-api.md` lists what the day-one hosts import today (2026-12-07,
      host-api.md → Types and helpers; entries in each host's file). Found 2026-12-04 for
      CitoTestUit and QTI-Editor, then surveyed for all six hosts.

Done when: CI fails on any change to the public surface that `host-api.md` does not list
(reworded 2026-12-10, user: no `.d.ts` trim). The steps are done; the phase waits on phase 20,
which shrinks what Kennisnet uses.

Found (2026-12-11), writing the #551 fix: the analyzer read no mixin, so `state`, `view`, `startAt`
and the callbacks of `qti-test` were missing from the manifest and the JSX types. Two wc-toolkit
bugs remain: a setter with a wider type than its getter (jsx-types#61), and attribute-only props
typed `unknown` when their class is exported (not yet filed).

Found (2026-12-08), writing the Kennisnet host-shaped tests (`apps/e2e/src/tests/hosts/kennisnet.spec.ts`;
entries in `kennisnet.md`):

- `item.setOutcomes` in `qc-item-rendered` does not stick: the test restores the item from `state`
  after the event and overwrites the outcomes (run). host-api.md says "decorate it here"; markup
  stays, variables do not. `qti-test.setOutcomes(outcomes, itemRefId)` works, also for an item not on
  screen, and is what `kennisnet.md` now recommends. Proposed for phase 9 (a load's lifecycle):
  restore before `qc-item-rendered`, or say on this event that variables are written through the test.
  Decided 2026-12-11 (issue #550, closed): the order stays and the event says so (host-api.md →
  Decided).
- Without `<test-navigation>` nothing ends an attempt: `qc-test-end-attempt` reaches `qti-test`
  but only `test-navigation` handles it, and used items are not closed (run); `computedContext`
  is provided there too (read). host-api.md's example and its Deprecated row still say to leave
  the wrapper out; the fold that would allow that was withdrawn (Decided, 2026-10-30, "not yet
  revisited"). The host tests place it, as Kennisnet does. Open in host-api.md → Open decisions.
- With it, Kennisnet's `numAttempts` write through `updateItemVariables` counts: the first Nakijken
  closes an item with QTI's default `max-attempts` (1), so the `max-attempts="0"` package change in
  `kennisnet.md` is required.
- A bug: a resumed item whose attempts are used is `disabled` and its choice interaction is
  `disabled`, but its choices are not, so a click still changes the response (run). Read from
  source: `choices.mixin.ts` watches `disabled` with `waitUntilFirstUpdate`, so an interaction
  disabled from its first render never passes it on. Fixed 2026-12-13: the choices and
  active-element mixins pass `disabled` and `readonly` on from the first render (only `true` before
  it, so a choice authored disabled stays so); `kennisnet.spec.ts` runs it. Latent since 2023, it
  showed once #344 locked used items as they render.
- `navigateTo` to the item on screen fetches and renders it again, so Kennisnet's reload after submit
  needs no request from the page. `href` is reachable through `qc-test-loaded`'s test element.
- Four questions that need a decision, in host-api.md → Open decisions: whether `<test-navigation>`
  is deprecated, "answered" for a host, a verdict for a manually scored open question, and types for
  the corrections options and methods.

Found (2026-12-08), writing the rest of the stories: `qc-item-set-outcomes` sent by a plugin inside
`<qti-item>` (beside the item, as host-api.md places item plugins) does nothing. Only the item
element listens, for the request its own response processing sends from inside. host-api.md said
"exists"; now "on the inner item only". It stays on the gap list, for phase 8, with the other
requests of `<qti-item>`.

Found (2026-12-08), writing the event stories: `navigateTo('item', id)` with an id the test does
not have sends `qc-test-navigation-failed`, but afterwards the item on screen is gone (seen in a
story run; the cause is not traced). A refused linear jump keeps the item, as host-api.md says.
Not fixed yet: phase 9, a load's lifecycle.

Found (2026-12-08), writing the contract-stories spec: `requestTimeout` (`request-timeout`) is a
property that nothing reads, so nothing ends an item load that hangs (read from source, not run);
host-api.md listed it as existing. Decided 2026-12-08: wire it up, in phase 9 (a load's
lifecycle).

Found (2026-12-07), reading every host's imports (CitoTestUit, Examenkompas, Kennisnet,
Peilinglezen, qti-player, QTI-Editor):

- 55 imported names were not on the page. The interaction and correction classes fall under Extending,
  and the rest are now listed under Types and helpers.
- QTI-Editor's paths (`/styles`, `mixins/menu-auto-size`, the theme files) are all explicit
  exports already, so closing the `./*` wildcards breaks no day-one host.
- Packages compile against each other's `dist/*.d.ts` (`tsc --paths null`), so a member one of
  our packages uses from another cannot be `@internal` with `stripInternal`; those need another
  marker (an internal entry point, or not stripping them). Deduced from the build config, not
  yet probed.
- Peilinglezen subclasses `QtiTest` and imports `dist/exports/item.context`; neither is supported on 10 (it is on 7.x).
- Stripping breaks our own build (probe, 2026-12-07): with `getCustomOperator` `@internal` and
  `stripInternal`, `qti-elements` fails (TS2724). 57 unlisted `base` names are imported by 156 files
  in 28 packages, and 337 overrides reach across packages, so the user chose a report first and
  stripping later (2026-12-07).
- The per-package reports cannot see across packages: there another package's types are
  external. The umbrella's bundled `.d.ts` inlines them all, and its report found 16 `@internal`
  base types that public classes elsewhere extend or use (`QtiExpression` under 63 processing
  elements, `QtiVariableDeclaration`, `QtiRuleBase`, the interaction interfaces, event details).
  They are `@public` now (2026-12-07).
- `stripInternal` deletes the declaration, not only the export (probe, 2026-12-07): with
  `boxSizing` `@internal`, `dist/styles/box-sizing.styles.d.ts` became `export {}`, so an internal
  entry point re-exporting it pointed at nothing. Internal names leave the root `index.ts` instead.
- Moving `base`'s internals showed public signatures elsewhere using three of them (`ResponseValue`
  in corrections, `RecordValue` in the PCI, `DeliveryOptionsInterface` in item and test), and the
  site's response-processing guide teaching `registerCustomOperator`. All are public now
  (2026-12-07).
- Some forgotten-export warnings cannot be fixed in source (2026-12-08): TypeScript names the
  class a mixin returns `X_base`, and the umbrella's bundler renames a type it inlines twice to
  `X_2`. The reports keep them; the rest left are on members not on host-api.md, so they go when
  class members are stripped.
- The manifest listed 3,465 members on 187 elements, 2,165 of them private, protected or `#private`
  (2026-12-08). `@internal` already kept a member out (the analyzer skips it), but class members
  were left untagged in phase 10, so only a filter could clear them. The analyzer also reads
  `this.#internals.role = …` and a constructor assignment as public fields (`role`, `ariaLabel`,
  `_ttsContext`), which an `@internal` on the statement removes.

### 11. Ship the major

Plan: CLAUDE.md → Releasing.

- [ ] Every host-migration file complete for the major. CitoTestUit's and Examenkompas's T8d
      entries ("state replaces `testContext`") become breaking (found 2026-12-04): T8d2 (#414) adds
      a breaking "`testContext` is read only" entry for CitoTestUit, Kennisnet, Examenkompas and
      Peilinglezen, and the 9.x entries point to it. In `citotestuit.md` and `kennisnet.md` the 10.0
      entries sit under "Not in the library, still in the host", not under "Next major".
- [ ] CitoTestUit, QTI-Editor and Examenkompas run a `10.0.0-next.x` prerelease before the release,
      so they can run 10.0 on the day it is released (decided 2026-11-30). For CitoTestUit and
      Examenkompas, check their host-migration entries against it. QTI-Editor has no
      host-migration file.
- [ ] The package READMEs (`packages/qti-components`, `packages/qti-extended`) link to `main`
      instead of `next`, and drop their prerelease note (added 2026-12-11).
- [ ] Leave pre mode, merge `next` into `main`, release 10.0; cut `9.x` first. `next` becomes 11.
- [ ] The docs follow the cut (phase 25, D2): `/` shows 10, `/9.x/` is frozen from the last 9 tag,
      `/next/` shows 11.

### 12. Design tokens: one source for the tier-1 inputs

Done (2026-12-01). The decisions are in qti-theme `CONTRACT.md` §8, "One source: `qc.tokens.json`".

- [x] `packages/qti-theme/src/tokens/qc.tokens.json` (W3C Design Tokens Format 2025.10) holds every
      tier-1 input; `pnpm run tokens` generates the inputs group of `qti-variables.css` (same
      declarations as the hand-written one), the CONTRACT §8 table and the styling guide's table; the
      Theming page builds its controls from it; `@qti-components/theme/tokens.json` publishes it.
- [x] Drift fails CI: `pnpm run tokens:check` in `lint` and in a `tokens` job that runs on docs-only
      changes too, and `tools/build/tokens.spec.ts`.
- Not done, on purpose: the presets as Resolver Module token files. `.storybook/themes.css` stays
  hand-written; the spec checks each brand preset sets every core input.

Done when: a tier-1 input is added by editing `qc.tokens.json` only, and it appears in the CSS, both
tables and the Theming page; VRT unchanged.

### 13. Side-effect-free registration

Plan: `.claude/rules/lit.md`. Scope: every package with elements.

- [x] No `@customElement` decorator: a class file never defines its element; `register.ts` /
      `elements.ts` of each package does. The JSDoc `@customElement` tag stays (the CEM reads it).
- [x] Importing a class module registers nothing; a spec imports every class module and finds
      `customElements` unchanged (`packages/qti-components/src/side-effect-free-registration.spec.ts`).

Done when: the corrections and qti-extended subclasses register without a double-define guard.

Found (2026-12-08):

- The library code had no decorators left; only two processing specs (19 fixture elements), an
  unused import and a commented-out decorator remained. Importing all ~440 class modules defined no
  tag, so no host breaks and the phase needs no host-migration entry or changeset. The CEM is
  unchanged (187 elements).
- One known exception, a feature test and not an element: class modules import the
  `@qti-components/base` root, whose `register.ts` runs `installCustomStateSetFallback()`, which
  defines a throwaway `custom-state-support-probe` to classify `:state()` support. The spec loads
  `@qti-components/base/register` before it takes the snapshot.
- The `if (!customElements.get(tag))` guards in the `register.ts` files and in `/corrections` stay:
  they protect a module graph holding two copies of a package (the editor) and the warning when a
  host imports both entries. The spec shows the subclasses define bare after every class module is
  imported.

### 14. `qc-` names for our own elements (dropped)

Dropped 2026-12-07 (user): nothing is renamed. Our elements (`test-*`, `item-*`, `qti-test`,
`qti-item`), the `qti-` events we send, the `data-qti-*` attributes and the internal `--qti-*`
properties keep their names ([host-api.md](host-api.md) → Decided "Our names stay as they are").

Found (2026-12-07), in case it comes back:

- A rename of all 38 of our elements to `qc-` plus the current name, the old names as aliases that
  warn once, was built and undone before merging. The JSX types come from the manifest, so they
  would have dropped the old names.
- `qti-dialog` and `qti-graphic-order-marker` are gone. `qti-base-stimulus` and `qti-shared-stimulus`
  are classes authors write, which nothing of ours reads and QTI does not define.
- Three tags use `qti-` without QTI defining them: `qti-portable-custom-interaction-test` (registered
  by the PCI package), `qti-slider-interaction-five-pager` (a guide example) and
  `qti-item-early-options` (a story).
- We send 22 `qti-` events. Hosts listen to `qti-assessment-item-connected` (all four),
  `qti-navigation-loading-ended` (CTU, KN) and `qti-test-connected` (PL).

### 15. QTI 3 only

Done (2026-12-08). Plan: `.claude/rules/qti-spec.md`. Scope: `qti-transformers`, the docs.

- [x] QTI 2.x input is no longer supported: selection and ordering at test load read the QTI 3
      names only. No host feeds 2.x items (host-migration files), so no entries.
- Found: there were no 2.x transforms. The only 2.x left was a fallback in selection and ordering
  (`section-elements.ts`, `shuffle-sections.ts`) that also matched `assessmentItemRef`,
  `assessmentSection`, `selection`, `ordering`, `itemSessionControl` and `keepTogether`. A test in
  those names never rendered, so dropping it breaks nothing: a patch.

Done when: nothing in the published packages or the docs mentions QTI 2.x as supported.

### 16. Docs prose on the Astro site

10.x (moved out of 10.0 on 2026-12-04). Plan: `.claude/rules/docs.md`. Scope: `docs/*.mdx`, `apps/site`.

- [ ] Every prose page lives in `apps/site`; Storybook keeps autodocs and live examples and links
      to the site. No page exists in both.
- [ ] Each qti-extended plugin has a site page.
- [ ] A hello-world page first. (`llms.txt`, issue #252, moved to phase 25, D4.)

Done when: `docs/` holds no prose page that the site also has, and every Storybook docs page that
remains is a live example.

### 17. QTI support matrix, generated

Decided 2026-12-04 with the user: 10.0 says exactly what it supports, and it is generated, not
written. Plan: [qti-support-matrix.md](qti-support-matrix.md) (decided 2026-12-08 with the user).
Scope: `tools/`, `cem.config.mjs`, the docs site.

- [x] A generator joins three sources into one table per QTI element and attribute: - the QTI 3 XSD, pinned to the conformance suite's version: what exists in QTI; - the custom-elements manifest: which `qti-*` elements and attributes we implement; - the conformance stories by criterion id (pass, todo, xfail from their tags; the run enforces them, plan decision 3): which
      behave as QTI says.
- [x] Every XSD element or attribute absent from the CEM is an explicit "not supported" row; partial
      support links to its `Q-` entry in `plans/qti-decisions.md`. Multi-part tests are partial until
      roadmap 1 T7 (Q-60), the built-in `duration` variables until roadmap 1 T9 (Q-50).
- [x] The CEM is complete: a check fails when an element registered in a `register.ts` is missing
      from it (the part of G5 10.0 needs): `tools/cem/registered-elements.spec.ts`.
- [x] Attributes read by another element than the one that carries them (a response declaration's,
      read by processing) are annotated in one explicit list, so they do not show as unsupported.
- [x] The generated page is checked in and on the site; CI fails when it differs from a fresh run.
- [x] Every Basic and Advanced criterion of the 1EdTech delivery suite has a conformance story (issue
      #301): the item-level Advanced criteria have no owner phase today, so their rows come from
      here, tagged `todo` where they do not pass. S5 rubric blocks stay out (roadmap 1).

Done when: every QTI 3 element and attribute has a row that says supported, partial (with its `Q-`
entry) or not supported, and nothing in it is written by hand.

Found (2026-12-08): every registered element was in the CEM already. The analyzer reads the
`{ tag, ctor }` arrays (`elementManifestDefinitionsPlugin` in `cem.config.mjs`) and Lit's
`@property`, not only JSDoc; no JSDoc was missing. The check reads those arrays through the
TypeScript checker, spreads included, and fails when the plugin skipped a class. The correction
variants re-register the interactions' tags and pass on the interaction's entry. Not covered: an
attribute an element reads with `getAttribute` but does not declare; 69 of the 135 QTI tags in the
CEM list no attribute, some of which read QTI attributes (`qti-variable`'s `identifier`). That is a
question for the phase plan.

Found (2026-12-08, plan decision 2): 20 elements handled an attribute the CEM did not list.
`tools/cem/attribute-reads.spec.ts` now fails on one: it reads `getAttribute`/`hasAttribute` on
`this`, one helper call deep (`selectionFrom(this)`), and each tagged element's Lit `@property`
chain, and compares with the CEM. 16 got `@attr` JSDoc. Associate, graphic gap match and order
listed none of `Interaction`'s attributes: the analyzer follows a mixin chain only in the `extends`
clause, not through a `const`, so the chain moved there. `qti-template-processing` read a `template`
attribute QTI does not define there (info model §5.156 lists none) and only logged it; that read is
gone. An attribute that is read but does nothing is declared with a description starting
`Not implemented.`, the convention the CEM already uses, which the generator reads as "not
supported". Not covered: a mixin whose return type is a cast interface hides its `@property` members
from the checker (`DragDropSlottedMixin`'s `max-associations`); its elements list them through the
analyzer anyway. `qti-response-processing` with a standard `template` replaces its own rules with
the template's, where QTI says the internal rules are preferred when both are given (info model §4.6,
`template`); recorded as a deviation (qti-decisions.md Q-53), not fixed.

### 18. Every deviation in what we support fixed

Done 2026-12-10 (#495–#519). Decided 2026-12-04 with the user: what 10.0 supports works as QTI
says. Each item gets a story or spec that fails before the fix; a deviation that stays after all
is a `Q-` entry in `plans/qti-decisions.md` and a "partial" row in phase 17, never silent.

- [x] F-10: order reads only `min-choices` and `max-choices`, no alias (host-api.md → Decided).
- [x] F-11: gaps are the order's interaction state (`interactionState`), and the response is QTI's,
      without gaps (qti-decisions.md Q-1, decided 2026-12-04 with the user).
- [x] Simultaneous part: the background processing before the part is complete, documented as a
      deviation in T6 (host-api.md → Decided, §2.8.2, §4.6), fixed or re-decided with the user:
      results held until the part is submitted (Q-3, narrowed, decided 2026-12-08).
- [x] Q13_L2_D106 (match, `qti-header-hidden`) passes; it is xfail today, which `stories.md` does not
      allow for conformance.
- [x] The outcome-processing suite (`apps/e2e/src/tests/outcome-processing-lit.spec.ts`) runs again
      instead of `describe.skip`, and passes.
- [x] The text-entry xfail stories (validation, pattern mask) pass, or the feature is "not
      supported" in phase 17; text entry's form data is not null.
- [x] Test outcome processing after each submission, not only on `submit()`: roadmap 1 T8.
- [x] A test-level `qti-set-outcome-value` on a `multiple` or `ordered` outcome sets the value (info
      model, setOutcomeValue): `updateOutcomeVariable` appends to it instead, so a container nests
      and a NULL outcome throws. Found 2026-12-04 in T8d2, read from source, not run.
- [x] `qti-multiple` and `qti-ordered` flatten a container argument and ignore NULL ones (issue
      #393; QTI 3 `multiple`, `ordered`): today `multiple(QUESTIONED, SUSPECT)` stores
      `["TESS,TOM", "BAKER"]`, so `qti-container-size`, `qti-member` and feedback on the outcome go
      wrong (also the 1EdTech `adaptive_mh1` item). Spec cases for a container argument, a mix, NULL
      arguments and all-NULL (the result is NULL), also after `qti-set-outcome-value`. Found
      2026-12-07; `qti-ordered` has the same code, read from source, not run.
- [x] Adaptive items in a part with simultaneous submission are invalid (info model §5.159; found
      in T6). Today they run once, without their loop: rejected with a story that asserts it, or a
      `Q-` entry and a "partial" row in phase 17. Decided 2026-12-10 with the user: they keep
      running once (qti-decisions.md Q-4), and `qti-import` warns about them before delivery
      (`behaviour.adaptive-in-simultaneous`, its I3), which starts now and does not hold up 10.0
      (ROADMAP.md → Before 10.0). The "partial" row is phase 17's, linked to Q-4.
- `show-solution` works as QTI says: **moved to 10.x** on 2026-12-10, with the user
  ([show-solution.md](show-solution.md); qti-decisions.md Q-56, host-api.md → Decided, "The solution
  state"). 10.0 has the state itself: `qti-test.showSolution(show, itemId?)` enters and leaves it
  (#508). What the interactions show in it, `<test-show-solution>`, the corrections package's
  `solution-display`, the host-migration entries and `qti-item.showSolution` are that file's.
- [x] Decide with the user: once an adaptive item is `completed`, are its interactions read-only
      too? Its end-attempt buttons already close (issue #342, f99bbd07); QTI says the session closes,
      and what review allows is `allow-review`'s. A `Q-` entry either way. Decided 2026-12-09 with
      the user: read-only (qti-decisions.md Q-57). It already was: `delivery` closes the session
      once `completionStatus` is `completed` and `test-navigation` disables the item; the story
      `Completed Item Is Read Only` (`adaptive-item.stories.ts`) now holds it, and fails with that
      lock switched off.

Found (2026-12-08): the outcome-processing suite was skipped because it never registered the
elements; it now scores through `setOutcomes(…, itemId)` and asserts the QTI total (1, where its
FIXME expected 0). NULL set into a container outcome became `[null]` on the item too (the response
processing copy and `#applyOutcomes`, so `qti-item.setOutcomes` as well); it stays NULL now. A
`qti-multiple` or `qti-ordered` with no values used to drop out of its operator's operands; it is a
NULL operand now. The deprecated `qti-test.updateOutcomeVariable` still appends (only the rule was
in scope) but no longer throws on a NULL outcome.

Found (2026-12-08): the step for test outcome processing after each submission was already done by
roadmap 1 T8 (`TestProcessingMixin` runs it after an item's response processing in a part with
individual submission; a simultaneous part runs it when the part is submitted, also on time-up).
`conformance/spec/sequencing/processing-order.stories.ts` proves it: with that call removed, its
branch-rule story fails. Ticked without a code change.

Found (2026-12-08, F-10): QTI's default for an order without `min-choices` is that every choice is
required (info model §5.97); decided with the user to follow it (host-api.md → Decided, F-10). The
order's stories, Q15-L1-D8 and Q15-L1-D9 use the QTI attributes now. Those two are our own IDs:
upstream Q15 has L2 criteria only (Q15-L2-D1 to D5, D101 and up), so the L1 names do not map to the
suite. `qti-graphic-order-interaction` reads `max-choices` but was not checked against the same
`min-choices` default (read from source, not run).

Found (2026-12-08, F-11): the order's response is the placed identifiers in slot order, and a slot
left open before a placed choice goes to the item's `state` under the response identifier as JSON
positions (`'["","","A"]'`, `null` without a gap), through the drag-drop mixin's `saveResponse(value,
state)`. A restore reads the positions when they hold the same choices as the response, also when
the state comes after the variables (a positions change the order did not publish itself); a 9.x
response with `''` entries is read as positions. Stories: `Interactions/Order/API`, including a
resume through `qti-test`'s `state`. The corrections
package needed no change: it reads the placed chips, and the answer-key clone has its own response
identifier (`RESPONSE_cr`), so it never sees the candidate's positions.
`qti-graphic-order-interaction` has no slots, so no gaps. Q15-L1-D6 now expects `['A']`. Which
hosts read an order's response was not surveyed in the hosts' code: the entries go to all five,
read from source.

Found (2026-12-08, simultaneous part): decided with the user to keep the background runs but hold
their results until the part is submitted, in a new optional per-item state field
`pendingOutcomes` (`QtiTestState` and `DeliveryState`, with vectors). `processResponse` with
`endsAttempt: false` returns the outcomes instead of sending `qc-item-set-outcomes`, and
`test-navigation` holds them; `submit()` and time-up set them with `numAttempts` and
`completionStatus`. `conformance/spec/submission/simultaneous.stories.ts` asserts the held values,
the defaults mid-part, no `qc-item-outcomes-changed`, the scores after submit and after time-up,
and a resume mid-part that submits without reopening the answered item; that story fails with the
restore of `pendingOutcomes` removed. Q-3 stays a deviation, narrowed: an expression that reads the
moment it runs (`duration`) can differ from a run at submission. CitoTestUit does not call
`submit()` at hand-in (its T6 entry), so its saved states now hold default scores until it does.

Found (2026-12-10, text entry): the pattern mask is matched in code, not through the input's
`pattern` attribute, which the browser compiles with the `v` flag (Q-55); an empty response is
`null`, so the empty check tests for both; an interaction's `name` reflects, so the form data follows
a change of name. Several stories were `xfail` only because of the story itself: their tags were
stale, and the overview story spread `disabled: false` as an attribute (`stories.md` now says a
boolean attribute is present or absent). The three text-entry accessibility stories stay `xfail`
until the accessibility work (decided with the user 2026-12-09).

Found (2026-12-10, the solution state, core on `qti-test`): `qti-test.showSolution(show, itemId?)`
asks `test-navigation`, which keeps the item sessions, to move one through `delivery`'s new
`showItemSolution` (the table's `beginSolution`/`endSolution`); a refusal warns and changes nothing,
and so does a test without `<test-navigation>`. `qti-test.solution.api.stories.ts` asserts entering,
holding across navigation, leaving, by `itemId`, and the refusals. `qti-item` has no item session control
and no lifecycle, so nothing gates a standalone item: its `showSolution` moves to phase 8 (decided
with the user). Not covered: a state restored or assigned from `QtiTestState` seeds every
session again, and seeding never gives `solution`, so the state does not survive a restore (the
version 1 state cannot hold it, roadmap 1 T3d).

Found (2026-12-10, the last `xfail` stories): six choice stories were `xfail` with no reason. The
four vertical-writing stories (`qti-choice-interaction.vocabulary.stories.ts`) passed: stale tags.
`Event Detail Content` rendered no `response-identifier`, which QTI requires, and `Disabled
Individual Choice` used a `disabled` attribute that `qti-simple-choice` does not have (its
`disabled` property reads `aria-disabled`); both stories are fixed, not the interaction. What stays
`xfail` after this: the three text-entry accessibility stories (click on the label focuses the
input, tab focus, read-only still focusable), deferred with the user on 2026-12-09 to the
accessibility work (roadmap 6), so they do not hold up "Done when".

Done when: no story or spec in a feature phase 17 calls supported is xfail or skipped, and every
remaining deviation has a `Q-` entry.

### 19. The basic profile, an experiment after 10.0

**Parked (user, 2026-12-09).** Not in 10.0: after the release, an experiment on a branch of its
own, not on `next` ([host-api.md](host-api.md) → Decided). The steps below are the sizing of
option (a) and stay as the starting point; "10.0" in them reads "the experiment". A basic that
ships before 11 is an extra entry point, because removing a feature from `qti-test` is a break.

Sized 2026-12-08 ([host-api.md](host-api.md) → Decided, the basic profile). The sizing, with the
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

### 20. The Kennisnet flow, shown in the qti-player wikiwijs example

Plan: [host-api.md](host-api.md) → Decided "Kennisnet's formative flow moves onto QTI"
(2026-12-10). Shrinks the members Kennisnet uses. Built as a qti-player cookbook page, not in this
repository (decided 2026-12-10, user): `examples/wikiwijs` in qti-player, on `10.0.0-next.75`, with
its browser test `tests/Wikiwijs.test.ts`. Scoring is the items' own response processing for now;
backend scoring waits for phase 21, and the page marks where it goes.

- [x] Check: do Kennisnet's items carry response processing? In its demonstration test 16 of 17 do;
      the open question (ITEM005) has none and is graded by the candidate with `setOutcomes`
      (Q-54). Their real packages not checked.
- [x] Check: does QTI's solution state match the review after Resultaat? Not yet: the answer key
      sits next to a wrong answer, which is the corrections overlay (`solution-display="overlay"`,
      10.x, [show-solution.md](show-solution.md)). Until then the example uses
      `showCorrectResponse(true)` with `correctResponseMode: 'full'` and
      `fullCorrectResponseOnlyWhenIncorrect`, as Kennisnet does today. `showSolution(true)` would
      be refused anyway: the items are not closed (below).
- [x] Session control in the package: `max-attempts="0"` on the part of the example's copy (checks
      until the answer is right; partly right counts as wrong). `show-solution` is not needed for
      the marks (Q-56); it is once the review moves to `showSolution(true)` with the overlay,
      which only a closed item with `show-solution` may enter. A host whose packages lack it adds it with `postLoadTestTransformCallback`,
      as `kennisnet.spec.ts` does.
- [x] Nakijken ends the attempt through `<test-end-attempt>` and `<test-navigation>`: `numAttempts`
      and `completionStatus` follow from QTI, no `updateItemVariables`. Nakijken goes once `score`
      reaches `maxScore` in the stamp context (not `optimal`, which `setOutcomes` does not move).
      Marks with `showCandidateCorrection(true)` after a check, `false` once the answer changes.
- [x] The open question: `external-scored="human"` on its SCORE; the candidate grades it with
      `setOutcomes([{ identifier: 'SCORE', … }], itemId)` and the marks follow SCORE against
      MAXSCORE.
- [x] `kennisnet.spec.ts` stays until Kennisnet migrates (decided 2026-12-11, user): it guards
      `updateItemVariables`, `setOutcomes` and the review key as Kennisnet's app uses them today;
      the new flow is tested in qti-player. It goes when Kennisnet runs the new flow.
- [x] Entries in `kennisnet.md`: "The formative flow on 10.0, shown in the qti-player wikiwijs
      example". Recommended, not breaking: the current flow keeps working.

Found by the example, not fixed here (each its own decision):

- Ending the practice cannot close the items: `submit()` does not end an individual part's sessions
  (Q-60, roadmap 1 T7, 10.x; T7's step names it). The page locks each question it shows with the
  item's `disabled`, as Kennisnet does today.
- "Changed since the last check" is internal to `<test-navigation>`; the page keeps its own set and
  hands it to the stamp with `itemData`. A field on the computed item would save hosts that code:
  a row under `ROADMAP.md` → "Not yet in a sub-roadmap", not decided.
- ITEM005 declares SCORE with a default of 0, so the page cannot tell "not graded yet" from a 0
  and keeps that itself. Without the default it is 0 too, as QTI says (info model §4.5). Whether a
  hand-scored outcome was set yet: a row under `ROADMAP.md` → "Not yet in a sub-roadmap", not
  decided.

Done when: the example plays the flow on a released `10.0.0-next.N` and its browser test passes
(both true on 2026-12-11), and `kennisnet.md` has its entries.

### 21. Backend scoring through a hook; requests as hooks

Plan: [host-api.md](host-api.md) → Decided "Backend scoring through a hook" (2026-12-10, a
proposal to design).
10.x (decided 2026-12-14, user): it only adds a hook, and a backend score goes in with `setOutcomes`
today.

- [ ] Design, in `host-api.md`: the cancelable event (plain verb, for example
      `qc-item-response-process`) with `detail.respondWith(promise of outcomes)`, against a
      callback property; where it fires (every ended attempt, and `submit()` of a simultaneous
      part, likely in a batch form).
- [x] `qc-item-attempt-ended` (`{ item, numAttempts, completionStatus }`, host-api.md → Hooks) is
      sent after every ended attempt: `<test-end-attempt>`, a QTI end-attempt interaction,
      `endAttempt()`, linear Next and `submit()` of a simultaneous part. Additive, and it does not
      wait for the hook design; an `.api` story per path. Done 2026-12-11 (`qti-item.attempt-ended`,
      `test-end-attempt.announces`, `qti-end-attempt-interaction.announces`, `qti-test.attempt-ended`
      stories).
- [ ] Not caught: the item's own response processing runs as now. Caught: the library waits,
      applies the outcomes, ends the attempt and sends `qc-item-attempt-ended`.
- [ ] An `.api` story per path, and the Kennisnet host test scoring through it.
- [ ] The request events are hooks (host-api.md → Decided, 2026-12-10): every request is
      cancelable, and `qti-test` and `qti-item` skip their default when a host called
      `preventDefault()`; an `.api` story per request.

Done when: a host scores through its backend with the hook alone, and `qc-item-attempt-ended`
is sent after every ended attempt.

Found (2026-12-11), the CitoTestUit upgrade to `10.0.0-next.75` (`host-migration/citotestuit.md`):
its adaptive items need the end of an attempt and listen to the internal `qti-item-context-updated`
for it. Sending `qc-item-attempt-ended` became its own step, ahead of the hook.

Found (2026-12-11), writing that step: the submit of a simultaneous part does not run response
processing; it applies the held outcomes through `updateItemVariables` and `submitItems`. So the
event for it is sent by the test after it applies them (`reportAttemptEnded()` on each rendered
submitted item), not by `processResponse()`. Q-63: a run that does not count is not announced.

### 22. Hooks as events: transform and stimulus placement (10.x)

Plan: [host-api.md](host-api.md) → Decided "Hooks are events; the transform callbacks and stimulus
placement become events" (2026-12-12, user). Additive: the callbacks and the internal event keep
working through 10.x, so it is a minor; it is not on the list before 10.0.

- [ ] `qc-test-transform` and `qc-item-transform` (not cancelable) on `qti-test` (and `qc-item-transform`
      on `qti-item`), with `{ transformer, itemRef?, waitUntil }`: every listener changes the
      transformer in place, we wait for every `waitUntil` promise, then render. Where they run:
      `test-container.ts:148` and `test-navigation.mixin.ts:744`, where the callbacks are awaited now.
- [ ] `postLoadTestTransformCallback` and `postLoadTransformCallback` run after the listeners and warn
      once (deprecated, gone in 11); their rows in `host-api.md` and the site say so.
- [x] `qc-item-stimulus-place` (`{ identifier, href, element, item }`, cancelable) sent where
      `qti-assessment-stimulus-ref.ts` sends `qti-assessment-stimulus-ref-connected` now; not
      caught, the text loads into the item's slot as now. The old name stays an alias for one major.
      The delivery default (`test-navigation.mixin.ts` `_handleStimulusRefConnected`) moves onto the
      new event and still loads each `href` once. Built for 10.0 ahead of the rest (2026-12-14,
      user; #573): the internal event is sent after the public one and tells the test a host took
      the text, which then counts it as placed without waiting; `.api` stories
      `qti-test.stimulus-place` and `qti-item.stimulus-place`; hosts qti-player and CitoTestUit
      have their `recommended` entries.
- [ ] An `.api` story per event (caught and not caught, a listener with `waitUntil`, two listeners
      adding up), and the JSDoc `@fires` entries for the CEM.
- [ ] Host-migration entries (recommended, nothing breaks): Kennisnet and qti-player (`wikiwijs`
      sets both callbacks) move to the transform events; qti-player's `examen` and CitoTestUit move
      their stimulus placement to `qc-item-stimulus-place`.
- [ ] Design with phase 21: `respondWith` (replace our default) and `waitUntil` (change it) as one
      helper for every cancelable hook; whether the "prepare" hook is `qc-test-prepare`.

Done when: the qti-player `wikiwijs` and `examen` examples use only the events, and the callbacks
warn.

### 23. Design tokens update (done 2026-12-14)

Plan: [design-tokens-update.md](design-tokens-update.md); issue #571. Decided with the user
(host-api.md → Decided, "Tokens for the button box and for feedback"), in 10.0.

- [x] Five box slots on the buttons, new names only: `--button-padding-inline`,
      `--button-border-width`, `--button-min-inline-size` (the test controls and the theme's
      `@mixin button`), `--button-justify-content` and `--button-gap` (the test controls only);
      today's look by default, a story (`test-prev.api.stories.ts`).
- [x] Feedback: optional inputs `--qc-color-feedback`, `--qc-color-feedback-accent`,
      `--qc-shadow-feedback`, read on the feedback element so a host sets them per verdict class;
      today's bubble by default, a story (`qti-feedback-block.theming.stories.ts`). Instead of the
      shadow following `--qc-depth` and a `bubble | callout` keyword (rejected, see Decided).
- [x] Through `qc.tokens.json`; CONTRACT §8, §9, §11, host-api.md → Styling, the site's styling
      page; qti-player's entry in its host-migration file.
- [x] Dropped: `--qc-color-base-200`, `-300` and `--qc-color-border` as values hosts read.
- [x] Decided no: moving the seven drag-and-drop and select-point inputs to component tokens.
- [x] No `--qc-size-sheet` (user, 2026-12-14): the character sheet is `20em` wide, so `font-size`
      on `<test-character-sheet>` scales it.
- [ ] 10.x: a disabled look for the controls (`--button-disabled-*`), `--qc-color-bookmark` and
      the audit of CitoTestUit's and Kennisnet's overrides.

Done when: qti-player's examples get the looks they gave up with `::part()` back from the tokens
(its host-migration entry; qti-player bumps qti-components after this ships).

### 24. A refused submit shows why; validation messages through a hook

Plan: [host-api.md](host-api.md) → Decided "A refused submit shows why; validation messages through
a hook" (2026-12-14, user proposal, to design here). 10.x (decided 2026-12-14, user): the hook only
adds; keeping the controls enabled changes what hosts see, so it ships with host-migration entries.

Why: with `validate-responses="true"` (or `allow-skipping="false"`) End Attempt and Next are disabled
while the response may not be submitted (`rules.maySubmit`). The candidate then never submits, so a
too-few message, which shows only after a submit (Q-26), never appears: a disabled button with no
reason. And a host that shows validation messages its own way has only `validation-display-mode="none"`
and the deprecated `reportValidityAfterScoring`, neither of which hands it the messages.

- [ ] Check against QTI (info model §4.4.2.6–7, `validate-responses`, `allow-skipping`): an enabled
      control that refuses the submit and reports why still "does not allow" it. Record it in
      `qti-decisions.md` (QTI says the submit is refused, not how the candidate learns why).
- [ ] `<test-end-attempt>` and `<test-next>` stay enabled while the item is interacting with
      attempts left, whatever the responses; they are disabled only when nothing can be submitted
      (attempts used, not interacting, a simultaneous part). `rules.mayEndAttempt` and `maySubmit`
      stay, as information a stamp can show.
- [ ] A refused request ends no attempt: no response processing, `numAttempts` unchanged. It reports
      validity as a submit (`reportValidity({ trigger: 'submit' })`), so a too-few message shows,
      and sends why: Next as now (`qc-test-navigation-failed`, `reason`), End Attempt with a new
      `qc-item-attempt-refused` (`{ item, reason: 'allow-skipping' | 'validate-responses' }`); the
      same for `endAttempt()` and `navigateTo`.
- [ ] Decide the message for `allow-skipping="false"` with no response: an empty response with no
      minimum is valid, so no interaction has a message to show. Where its text comes from (the
      host through the refusal event, a default of ours, an author attribute).
- [ ] `qc-item-validity-show` (cancelable) is sent by an interaction before it shows a validation
      message, on a change and on a submit, with `item`, `responseIdentifier`, `element`, `kind`,
      `message` and `trigger`. Caught (`preventDefault()`), the interaction shows nothing and the
      host shows it; not caught, `validation-display-mode` decides as now. `qc-item-validity-hide` (cancelable too)
      when the message clears. Per interaction, as interactions report now; it works in a bare
      `qti-item`. Validity itself is set either way, so `validate-responses` still refuses.
- [ ] Accessibility: a host that catches the event takes on announcing it (behaviour spec A2, the
      `role="alert"` region); the event's JSDoc and the site page say so.
- [ ] `host-api.md` rows for both events and `qc-item-attempt-refused` (with their `.api` stories,
      `host-api-stories.spec.ts`), `@fires` on the interactions, `public-events.spec.ts`; the site's
      delivery-options page.
- [ ] `reportValidityAfterScoring` (deprecated, gone in 11): its row and the host files point to the
      event as the way to choose which messages show (Examenkompas keeps too-many while answering
      and hides too-few with `false` today; after 11 it catches the event).
- [ ] Host-migration entries: every host that relies on a disabled Nakijken or Next (qti-player
      `wikiwijs-formative` sets `validate-responses="true"`; CitoTestUit, Kennisnet to check),
      read from source.

Done when: a candidate who presses End Attempt or Next with too few answers sees why and keeps the
attempt, and a host can show every validation message itself by catching one event.

### 25. The docs site: versions, the API reference, LLMs, in sync

Added 2026-12-14 with the user. Plan: [docs-site.md](docs-site.md). In 10.0 (D1–D4): the live site
documents 9.x, the hosts testing `10.0.0-next.x` have no docs online, and 5·11 would lose the 9.x
docs. Scope: `apps/site`, `tools/`, `.github/workflows/deploy-site.yml`, `.claude/rules/docs.md`.

- [ ] D1 Starlight upgraded; `astro check && astro build` and a link check in CI (the site part of G4).
- [ ] D2 Versions: `main` → `/`, `next` → `/next/`, a switcher and a prerelease banner; 5·11 freezes
      `/9.x/` from the last 9 tag.
- [ ] D3 The API reference generated from `host-api.md` and the CEM, with `host-api.json`; CI fails
      when it differs from a fresh run; the sync checks of the plan; the docs rule updated.
- [ ] D4 `llms.txt`, `llms-full.txt` and a `.md` of every page, per version (issue #252).
- [ ] D5 Design: a look of our own (direction open, docs-site.md → Open); not needed for 10.0.

Done when: `/next/` documents the latest prerelease with a generated API reference an agent can
read from `llms.txt`, and CI fails when the reference, a code block or a link no longer matches the
code.
