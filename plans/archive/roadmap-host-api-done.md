# Roadmap 5: the finished phases

The full text of roadmap 5's done and dropped phases, moved here from
[roadmap-host-api.md](../roadmap-host-api.md) on 2026-12-14 without changes, so the roadmap shows what is
left. Phase numbers and headings are kept: code comments and plans that name "roadmap 5 phase N"
find the phase here.

### 2. `src` on `qti-test` and start-up

Plan: [host-api.md](../host-api.md) → `<qti-test>` properties, Decided "Start-up is explicit" (#328).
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
`navigate="section"`, opens the item's section; it stays in the candidate's test part (host-api-decisions.md → Decided).

### 3. Corrections out of the core

Plan: [host-api-decisions.md](../host-api-decisions.md) → Decided "The core does not know the corrections package" (#245).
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

### 5. Options against QTI: research and docs page

Decisions: [host-api-decisions.md](../host-api-decisions.md) → Decided, "Options against QTI" (2026-12-01). Docs page:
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
  so no host changes it. `host-api-decisions.md` → Decided.

### 6. Options as attributes, `configContext` as a view

Plan: [host-api.md](../host-api.md) → Delivery options, Decided "Options are attributes", "One disable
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
  are a row in `ROADMAP.md` → Also in 10.x, with the pass-through to revisit then
  (`host-api-decisions.md` → Decided).
- `allowReorder` and `inlineChoiceAutosize` are `boolean | undefined` properties (user;
  `host-api-decisions.md` → Decided).
- `setOutcomes` on an item not on screen writes into the test state, and `qc-test-set-outcomes`
  ships with it, replacing `qc-test-update-outcome` (user; `host-api-decisions.md` → Decided).
  `<test-scoring-buttons>` sends it.

### 10. Enforcement

Plan: [host-api.md](../host-api.md) → How this is enforced (#240, #251).

- [x] Exports not in `host-api.md` are `@internal`, and CI fails on a public name it does not
      list (reworded 2026-12-10, user; host-api-decisions.md → Decided "As private as possible in 10.0; four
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
      whether `computedContext` is renamed decided ([delivery-state.md](../delivery-state.md)): both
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
      `--test-button-*` name for one major (decided 2026-12-08, host-api-decisions.md → Decided).
- [x] The four Kennisnet decisions (2026-12-09, host-api-decisions.md → Decided). `<test-navigation>` not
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
  Decided 2026-12-11 (issue #550, closed): the order stays and the event says so (host-api-decisions.md →
  Decided).
- Without `<test-navigation>` nothing ends an attempt: `qc-test-end-attempt` reaches `qti-test`
  but only `test-navigation` handles it, and used items are not closed (run); `computedContext`
  is provided there too (read). host-api.md's example and its Deprecated row still say to leave
  the wrapper out; the fold that would allow that was withdrawn (Decided, 2026-10-30, "not yet
  revisited"). The host tests place it, as Kennisnet does. Open in host-api-decisions.md → Open decisions.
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
- Four questions that need a decision, in host-api-decisions.md → Open decisions: whether `<test-navigation>`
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
properties keep their names ([host-api-decisions.md](../host-api-decisions.md) → Decided "Our names stay as they are").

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

- [x] F-10: order reads only `min-choices` and `max-choices`, no alias (host-api-decisions.md → Decided).
- [x] F-11: gaps are the order's interaction state (`interactionState`), and the response is QTI's,
      without gaps (qti-decisions.md Q-1, decided 2026-12-04 with the user).
- [x] Simultaneous part: the background processing before the part is complete, documented as a
      deviation in T6 (host-api-decisions.md → Decided, §2.8.2, §4.6), fixed or re-decided with the user:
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
      (ROADMAP.md → 10.0). The "partial" row is phase 17's, linked to Q-4.
- `show-solution` works as QTI says: **moved to 10.x** on 2026-12-10, with the user
  ([show-solution.md](../show-solution.md); qti-decisions.md Q-56, host-api-decisions.md → Decided, "The solution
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
required (info model §5.97); decided with the user to follow it (host-api-decisions.md → Decided, F-10). The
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

### 20. The Kennisnet flow, shown in the qti-player wikiwijs example

Plan: [host-api-decisions.md](../host-api-decisions.md) → Decided "Kennisnet's formative flow moves onto QTI"
(2026-12-10). Shrinks the members Kennisnet uses. Built as a qti-player cookbook page, not in this
repository (decided 2026-12-10, user): `examples/wikiwijs` in qti-player, on `10.0.0-next.75`, with
its browser test `tests/Wikiwijs.test.ts`. Scoring is the items' own response processing for now;
backend scoring waits for phase 21, and the page marks where it goes.

- [x] Check: do Kennisnet's items carry response processing? In its demonstration test 16 of 17 do;
      the open question (ITEM005) has none and is graded by the candidate with `setOutcomes`
      (Q-54). Their real packages not checked.
- [x] Check: does QTI's solution state match the review after Resultaat? Not yet: the answer key
      sits next to a wrong answer, which is the corrections overlay (`solution-display="overlay"`,
      10.x, [show-solution.md](../show-solution.md)). Until then the example uses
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
  a row under `ROADMAP.md` → "Also in 10.x" (judged 10.x 2026-12-12).
- ITEM005 declares SCORE with a default of 0, so the page cannot tell "not graded yet" from a 0
  and keeps that itself. Without the default it is 0 too, as QTI says (info model §4.5). Whether a
  hand-scored outcome was set yet: a row under `ROADMAP.md` → "Also in 10.x" (judged 10.x
  2026-12-12).

Done when: the example plays the flow on a released `10.0.0-next.N` and its browser test passes
(both true on 2026-12-11), and `kennisnet.md` has its entries.

### 23. Design tokens update (done 2026-12-14)

Plan: [design-tokens-update.md](design-tokens-update.md); issue #571. Decided with the user
(host-api-decisions.md → Decided, "Tokens for the button box and for feedback"), in 10.0.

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
