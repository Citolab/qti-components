# @qti-components/transformers

## 2.0.0-next.9

### Patch Changes

- [#528](https://github.com/Citolab/qti-components/pull/528) [`31b5648`](https://github.com/Citolab/qti-components/commit/31b56489048c0087379ab6c01c4b8cbb2b75758b) Thanks [@herrKlein](https://github.com/herrKlein)! - Every exported name `plans/host-api.md` does not list is tagged `@internal` (roadmap 5, phase 10); nothing changes at runtime, and the published `.d.ts` keeps them: the tag says a host cannot rely on them.

  - `@internal`: the Lit context objects `computedContext`, `configContext`, `qtiContext`, `sessionContext` and `testContext` (a host sets the contexts through the properties of the same name); `getItemByUri`; `dispatchPublic`, `listenPublic`, `PUBLIC_EVENTS`, `pluginState` and `controlStyles` from the plugin API, and the item events' `dispatchPublic` / `listenPublic`.
  - `@qti-components/test` now also exports the details of its public events, `NavigationTarget`, `NavigationFailure` and `StateRefusal`, with `PublicEventMap` and `PublicEventName`. Until now only the plugin API did.
  - `ModuleResolutionConfig` stays public: CitoTestUit imports it for `configurePci`.
  - The mixins QTI-Editor builds on and each interaction's `/styles` entry stay public where they are.

  Host-migration entries: `plans/host-migration/qti-player.md` (`test-color-scheme` and the plugin API).

## 2.0.0-next.8

### Patch Changes

- [#477](https://github.com/Citolab/qti-components/pull/477) [`b192191`](https://github.com/Citolab/qti-components/commit/b1921916918755b3f203d0effd7edfd57ef6aad4) Thanks [@herrKlein](https://github.com/herrKlein)! - Selection and ordering at test load (`qtiTransformTest`) read only the QTI 3 element and attribute names. They no longer also match the QTI 2.x spellings `assessmentItemRef`, `assessmentSection`, `selection`, `ordering`, `itemSessionControl` and `keepTogether`. Only QTI 3 is supported; a test in 2.x names never rendered, so nothing that worked changes.

## 2.0.0-next.7

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

## 2.0.0-next.6

### Major Changes

- [#460](https://github.com/Citolab/qti-components/pull/460) [`8026cf3`](https://github.com/Citolab/qti-components/commit/8026cf3575e7eb63a475a706c102ea43c47ff2d2) Thanks [@herrKlein](https://github.com/herrKlein)! - Each package's root entry exports only its public API, the names `plans/host-api.md` lists, as `@qti-components/base` already does. **Breaking:** these internal names leave the roots, and with them the umbrella's:

  - `interactions-core`: `ActiveElementMixin`, `ChoicesMixin`, `dragDropContext` and their types. They are still reachable through their module paths, which the interactions use.
  - `corrections`: `CorrectResponseMixin`, `CandidateCorrectionMixin`, `ChoiceCorrectionMixin`, `correctionPart`, `CorrectionConfig`, `CorrectResponseMode`.
  - `elements`: `dispatchDeclared`, `listenDeclared`, `PUBLIC_ITEM_EVENTS` (`/public-events` keeps them), `QtiAssessmentStimulusRefConnectedEvent`.
  - `extended`: the registration lists, `lockState`, `ttsContext`, `zoomLevel`, `bookmarkedItems`, `formatVariableValue`.
  - `interactions`: `qtiInteractionElements` (`/elements` keeps it).
  - `item`: `ItemViewMixin`.
  - `processing`: `qtiAndMixin`, `qtiSubtractMixin`, `QtiSumExpression` and the `QtiSet*Rule` classes.
  - `test`: `pluginElements`, `QTI_TEST_STATE_VERSION`, `ItemRefTemplateModel`, `QtiOutcomeProcessingProcessor`, `QtiTestVariablesExpression`.
  - `transformers`: `qtiTransformManifest`.
  - `portable-custom-interaction`: `inlineScriptText`, `inlineStyleText`.

  Three of them other packages use, so they move to a new `./internal` entry, which carries no compatibility promise: `@qti-components/elements/internal`, `@qti-components/test/internal` and `@qti-components/transformers/internal`. `@qti-components/transformers` gets an `exports` map (`.`, `./internal`, `./*`). No day-one host imports any of these names (host survey, 2026-12-07).

  `getItemByUri` in `@qti-components/loader` is public now, as the site's packages page already presented it.

## 2.0.0-next.5

### Major Changes

- [#403](https://github.com/Citolab/qti-components/pull/403) [`2e1a163`](https://github.com/Citolab/qti-components/commit/2e1a163e16d049ecde28a1d53e30b3f33e2866c7) Thanks [@herrKlein](https://github.com/herrKlein)! - Sequencing between items follows QTI 3 implementation guide §4.5.3 and runs on the test model (roadmap 1, T8b). `@qti-components/delivery` gains `nextItem`, `firstItem` and `sequencingErrors` (with JSON vectors), and the test model gains each level's `preConditions`, `branchRules` and, on a section merged from a `qti-assessment-section-ref`, `fromSectionRef`; `qtiTransformTest` marks such a section `data-qc-section-ref`. Breaking: a test whose `qti-branch-rule` targets something QTI forbids (back, into another test part, a part rule to anything but a later part, or inside a referenced section from outside it; info model §2.8.3.2, §7.5; impl. guide §4.5.3) no longer loads. A test part's pre-conditions and branch rules now count when the candidate moves on to the next part, from the last item of a linear part or from anywhere in a nonlinear one, and on a fresh start. Host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md).

### Patch Changes

- Updated dependencies [[`2e1a163`](https://github.com/Citolab/qti-components/commit/2e1a163e16d049ecde28a1d53e30b3f33e2866c7)]:
  - @qti-components/delivery@0.1.0-next.12

## 1.8.0-next.4

### Minor Changes

- [#378](https://github.com/Citolab/qti-components/pull/378) [`f2b2a07`](https://github.com/Citolab/qti-components/commit/f2b2a074f32f3c6709089e0d9d8648c98b842f93) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-selection` takes effect: when a test loads, each section presents the item-refs and subsections its selection picks, required ones always, the same for the same `qtiContext` seed, before ordering shuffles them (implementation guide §4.5.1). `qtiTransformTest().applySelection(seed)` does it, and `test-container` calls it before `shuffleOrdering`. A `with-replacement` clone is a copy of the item-ref (or subsection) with the next instance id, `item-3#2`. A selection QTI calls an error stops the test loading; a `qti-selection` with attributes or children it does not know is ignored. Answers in a restored state for items the test does not present are dropped with a console warning. Conformance S3-L2-D1/D2 and S4-L2-D1 pass (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

### Patch Changes

- Updated dependencies [[`6613f9a`](https://github.com/Citolab/qti-components/commit/6613f9a89de9c89b0d42c4b03950a8b9e58f8d0f)]:
  - @qti-components/delivery@0.1.0-next.3

## 1.8.0-next.3

### Minor Changes

- [#376](https://github.com/Citolab/qti-components/pull/376) [`8719d6c`](https://github.com/Citolab/qti-components/commit/8719d6c8658c42b0649ca2a38f79386f074c4a9c) Thanks [@herrKlein](https://github.com/herrKlein)! - Section ordering follows QTI 3 (implementation guide §4.5.2): in a section with `<qti-ordering shuffle="true">`, a subsection moves as one block and stays a section, with its rubric blocks and session control, unless it is both `visible="false"` and `keep-together="false"`; only then do its item-refs and subsections merge into the parent, carrying its `qti-item-session-control`. A visible subsection with `keep-together="false"` is no longer split up. A `qti-ordering` with attributes or children other than `shuffle` is an extension for another algorithm and is ignored (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 1.8.0-next.2

### Minor Changes

- [#373](https://github.com/Citolab/qti-components/pull/373) [`ffd4e9a`](https://github.com/Citolab/qti-components/commit/ffd4e9a581f59bc790b442b4ab28876c8176a378) Thanks [@herrKlein](https://github.com/herrKlein)! - A test loaded by URL includes every `qti-assessment-section-ref`: the referenced section replaces the reference before ordering and the transform callback, under the reference's `identifier`, with its URLs still pointing at its own files (QTI 3 info model §7.5). A test given as a string keeps the reference, with a warning.

  Next and Previous follow the test's document order in nested sections; in a linear part where a section's item-refs and subsections interleave, Next could get stuck. Each `computedContext.testParts[]` carries `itemOrder`, and `itemsInOrder(testPart)` from `@qti-components/test` reads a part's items in that order (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).

## 1.8.0-next.1

### Patch Changes

- [#358](https://github.com/Citolab/qti-components/pull/358) [`8df1bea`](https://github.com/Citolab/qti-components/commit/8df1beaa8b9833661cb91f5daa067101eb5c8f99) Thanks [@herrKlein](https://github.com/herrKlein)! - The seeded shuffle of sections and interactions now comes from `@qti-components/delivery`, a new dependency. The order for a given seed is unchanged.
- Updated dependencies [[`8df1bea`](https://github.com/Citolab/qti-components/commit/8df1beaa8b9833661cb91f5daa067101eb5c8f99), [`f1718a8`](https://github.com/Citolab/qti-components/commit/f1718a843fafef1e339daa4ddac38d3338f1f34e)]:
  - @qti-components/delivery@0.1.0-next.0

## 1.8.0-next.0

### Minor Changes

- [#345](https://github.com/Citolab/qti-components/pull/345) [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8) Thanks [@herrKlein](https://github.com/herrKlein)! - `qtiTransformItem()` has a `validateBindings()` step: it throws a `QTI validation error` listing every interaction bound to a response it cannot hold, by the base-type, cardinality and max-choices / max-associations rules the information model states for each interaction (for example an inline choice interaction bound to multiple cardinality, §5.74). `load()` and `parse()` do not run it; a host calls it and shows the error. Conformance: Q12-L2-I21, Q12-L2-D21.

## 1.7.3

### Patch Changes

- [#212](https://github.com/Citolab/qti-components/pull/212) [`ef9793e`](https://github.com/Citolab/qti-components/commit/ef9793ef56ae950989e6d8e1e5b35d2ea3c64606) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Report a malformed item instead of rendering the browser's XML parse error as the item ([#211](https://github.com/Citolab/qti-components/issues/211)).

  `DOMParser.parseFromString(text, 'text/xml')` never throws: on a malformed document it returns a _document describing the failure_, an HTML page reading "This page contains the following errors…". `parseXML` and `loadXML` handed that straight back, `toHTML` copied it into the DOM node by node, and the player rendered the browser's error page as the item's content — silently, because `item-container` wraps both entry points in a `try`/`catch` that nothing ever reached.

  Both now detect the parser-error document and throw, carrying the parser's own message so the line and column of the real problem survive. The error document is matched by its namespace rather than by tag name, so an item that legitimately contains an element named `parsererror` is not mistaken for a failure.

  Leading whitespace and a BOM before the XML declaration are stripped before parsing. A blank line in front of `<?xml` is fatal to the letter of the XML spec, and it is also one of the most common artefacts of an item that has been through an editor or a copy and paste — the parser already tolerated the analogous BOM case. That is the input that surfaced this: it rendered as `error on line 2 at column 6: Invalid processing instruction: <?xml`.

## 1.7.2

### Patch Changes

- [#191](https://github.com/Citolab/qti-components/pull/191) [`3fab714`](https://github.com/Citolab/qti-components/commit/3fab714904293e58e53c0661792f564d84f76bed) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Reject `load()` when the XML fetch fails.

  `qtiTransformTest().load()` and `qtiTransformManifest().load()` wrapped `loadXML` in a `new
Promise` that only ever called `resolve`. When the fetch failed — offline, CORS, a 404 — the
  rejection had no handler, so it escaped as an unhandled rejection and the promise the caller was
  awaiting never settled. A player awaiting `load()` hung there with no error to render and no way
  to retry.

  Both now `await loadXML` directly, so the failure propagates to the caller and an abort still
  surfaces as `AbortError`. Successful loads resolve with the api as before.
