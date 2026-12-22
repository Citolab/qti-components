# Feature modules: load only the QTI a test or item uses

Status: **to investigate** (proposed 2026-12-03, not decided). Slot: [roadmap 8](roadmap-basic-profile.md)
(since 2026-12-14); a decision was due with roadmap 1 T8 (it fixes the processing order that features
would hook into), building it after 10.0.

Widened 2026-12-04 with the user: a **basic profile** (below), a frontend-only `qti-test` without
the advanced test features. If basic ships in 10.0, part of this plan (the entry points and the
"prepare" step) is 10.0 work; whether it does is open ([host-api.md](host-api.md) → Open
decisions).

## The idea

Each optional QTI feature (`qti-time-limits`, `qti-selection`, branch rules and pre-conditions,
adaptive selection, PCI, the processing operators…) becomes a **feature module**: pure logic in
`@qti-components/delivery` (or `qti-processing`) with its own JSON vectors, registered with the
delivery core only when the test or item uses its tag. A test without `qti-time-limits` never loads
the time-limit code.

- **Browser:** the feature's element (`qti-time-limits`) imports its module when it registers, or
  the loader imports it when it sees the tag.
- **Server:** it parses the same XML, sees the same tags and registers the same modules. Same code,
  same answers, as `delivery` promises today.

## The rule that keeps it sound

**The XML decides which features load, not the custom element.**

- The server has no custom elements; logic that lives in an element cannot run there.
- `delivery` builds its model from the XML before any element upgrades (roadmap 1 T1). A feature
  that arrives with the element's upgrade comes too late: a stored state's `timing` is already read.
- So `buildTestModel` (or the loader) scans the document for feature tags and resolves their
  modules before the test starts. An element may still trigger the import in the browser, as a
  shortcut, but never holds the logic.

## Sketch

```ts
// delivery core: knows the hook, not the features
interface DeliveryFeature<M = unknown, A = unknown> {
  name: string;                       // 'timeLimits'
  tags: readonly string[];            // ['qti-time-limits']
  readModel(el: XmlElement): M;       // what buildTestModel reads for it
  follow?(state: DeliveryState, model: TestModel, now: number): DeliveryState; // at every update
  rules?(model: TestModel, state: DeliveryState, now: number): A;              // derived answers
  phase?: 'beforeResponseProcessing' | 'afterOutcomeProcessing' | …;            // where it hooks in
}
```

T5a already has this shape without the hook: `timeLimitsOf`, `followTiming`, `timeLimitRules`.

## What it would change

| Gain                                             | Cost                                                                                                                                          |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Smaller bundles for tests without the feature    | `DeliveryState` gets optional parts per feature (`timing?`); `parseDeliveryState` keeps an unknown part unread (like `plugins`) or refuses it |
| One module per QTI feature, with its own vectors | The order between features is a contract: the core defines phases (T8's processing order)                                                     |
| Server and browser share the modules             | Loading is async: a "features ready" moment before the test starts                                                                            |
| Fits roadmap 3 (processing operators per item)   | Gains are small for small features (time limits: a few KB); real for CAT, PCI, corrections, operators                                         |

## Questions to answer

1. Measure first: bundle size per feature today, with tree-shaking. Is a dynamic `import()` worth
   it, or are separate entry points (`@qti-components/delivery/time-limits`) enough?
2. Which phases does the core expose? Fixed with T8 (implementation guide §4.5.3).
3. A stored state with a part whose feature is not loaded: keep unread, or refuse?
4. Who resolves features on the server (roadmap 2): the host, or `delivery` from the XML alone?
5. Relation to `qti-extended` plugins: same registration, or kept apart (plugins are ours, features
   are QTI)?

## The basic profile

**Parked (user, 2026-12-09): not in 10.0.** After the 10.0 release, the basic profile and the test
features as modules are an experiment on a branch of their own, not on `next`; what comes of it is
decided then. Removing a feature from `qti-test` after 10.0 is a break, so a basic that ships
before 11 is an extra entry point (option (b)). Everything below is kept for that experiment.

Discussed with the user on 2026-12-04; what is in and out is the user's, the rest is proposed.

**Why.** Too much test logic runs in the browser. A time limit kept in the browser can be
manipulated, and selection, branching and pre-conditions decide which items a candidate gets. Basic
is the frontend; the advanced features run on a server with `@qti-components/delivery` (roadmap 2),
which sends basic a test it can render as is.

**The name and the shape** (user, 2026-12-07). It is called **basic**, not lite, after the QTI
basic conformance content. Basic is a **core package**: the basic conformance core, which runs a
test of that content. A host **enhances it by loading interactions as feature modules** (`order`,
`match`, `hotspot`…), the same module mechanism as the other features below. ~~Only interactions are
modules in this sense~~ (user, 2026-12-07; reversed by the user 2026-12-08): **test features become
modules too** (time limits, branching, test parts…), so a host enhances basic with the test features
a package uses, the same way. See "Test features as modules" below.

What basic holds, read 2026-12-07 from the QTI docs (qti-azure) and the conformance suite in
`public/assets/qti-conformance`:

- The suite's `Basic` folder (70 items) uses three interactions: `qti-choice-interaction`,
  `qti-text-entry-interaction` and `qti-extended-text-interaction`, and only
  `submission-mode="individual"`: no time limits, selection or branching. That is the cut chosen
  below, so basic is the suite's Basic content, not a cut of our own. Everything else (inline-choice,
  match, gap-match, graphic-gap-match, hotspot, hottext, order, associate) is in the suite's
  `Advanced` folder, so those interactions are the modules a host adds.
- The spec text names two levels, **Entry-level** and **Core-level** (implementation guide §3.4.4):
  both need response processing for `match_correct` and `map_response`; Core also needs enough of
  the processing language to run inline blocks of the same subset. The spec's level names and the
  suite's folder names (Basic, Advanced, Elective) do not match.

**The tiers** (user, 2026-12-07). We support loading basic, and work towards advanced. The
interaction modules make three shapes, and `qti-import` decides which a package gets:

1. **basic**: the core only.
2. **basic + some advanced interactions**: the core plus the interaction modules the package uses.
3. **advanced**: every interaction module.

**How a host knows which modules to load:** `qti-import` emits an import map of features
([qti-import.md](qti-import.md) → The import map; "Test features as modules" below).

Proposed, not yet decided: the package name and entry points; whether the three basic interactions
sit in the core package or are modules too; whether "basic" maps to the spec's Entry or Core level
or only to the suite's folder (the sources do not say which is normative); and whether
`qti-interactions` (which only re-registers them today) becomes the "load everything" convenience on
top.

~~**One profile, not features clicked in one by one.**~~ Replaced 2026-12-08 by test-feature
modules (below). What it guarded still holds: every combination we offer must behave as QTI says and
be tested, and time limits × submission mode × `allow-review` × branching makes that a matrix. The
rule for that is under "Combinations" below. (It also said the features hook in "at the fixed points
T8 defined": the 2026-12-08 sizing found no such points; T8 built the order into `qti-test`.)

**The basic bundle does not contain what it does not support**: separate entry points, static
imports; which features a page loads is `qti-import`'s ("Test features as modules" below).

| In basic                                                                                                                        | Out of basic                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| One test part; `navigation-mode` linear and nonlinear                                                                           | `submission-mode="simultaneous"` (user, 2026-12-04; below)                                                                    |
| `submission-mode="individual"`                                                                                                  | `qti-time-limits`, `allow-late-submission`, time-up, the built-in `duration`                                                  |
| Item session control: `max-attempts`, `show-feedback`, `validate-responses`, `allow-skipping`, `show-solution`, `allow-comment` | `allow-review` as an attribute: basic behaves as its default (true)                                                           |
| Interaction shuffle (`shuffle` on an interaction: the item's, not the test's)                                                   | `qti-selection` (with and without replacement) and `qti-ordering shuffle="true"` (user, 2026-12-04): the "prepare" step below |
| Correction mode (the corrections package, loaded by the host)                                                                   | `qti-assessment-section-ref`: resolved when the package is built or on the server                                             |
| Response and outcome processing in the browser                                                                                  | `qti-branch-rule`, `qti-pre-condition`                                                                                        |
| Rendering a resolved test, `with-replacement` clones (`item-3#2`) included                                                      | adaptive selection (roadmap 4)                                                                                                |

Open: adaptive items (matrix row 3, built) in basic or not.

**Basic refuses, never ignores.** A test that uses something out of basic is refused on load with the
list of what it uses (the import checker, [qti-import.md](qti-import.md); the support matrix, roadmap
5 phase 17). Treating a simultaneous part as individual, or skipping a `qti-selection`, would be a
silent deviation from QTI. `qti-ordering shuffle="false"` changes nothing and is accepted.

Two places, proposed 2026-12-04 ([qti-import.md](qti-import.md) → Profiles: basic and advanced):

- **Before delivery, the full report:** `qti-import` with `profile: 'basic'`, in QTI-Editor on save,
  in a host's upload step, and in CI over our fixtures. Every finding, with where and why.
- **At runtime, only a missing module:** `qti-test` checks the features the test uses against the
  ones registered and fails with one error when one is missing ("this test needs time-limits,
  selection"). It loads nothing; `qti-import` decided what loads (2026-12-08, "Test features as
  modules" below). Not a content check; the warn-only `qti-import` chain does not refuse
  (2026-12-07), so this check is the one refusal (qti-import.md, Q7).

For that, each module declares what it covers: its tags, and the attribute values it adds
(`submission-mode="simultaneous"`, `allow-review="false"`). The runtime check and the `qti-import`
profile read the same declarations, so they cannot disagree (qti-import.md, Q2).

### Test features as modules (2026-12-08)

Decided by the user on 2026-12-08:

- Test features become modules, like interactions.
- `qti-import` decides which modules a package needs. It can run on the server, which writes the
  import map into the HTML page.
- The import map reflects **features, not implementation**: no `lit`, no `base`, no chunks.
- `cdn/` stays the one-file import. The modules come from a new build output next to `dist/` and
  `cdn/` (name open: `feat/` or `features/`).

The rest of this section is proposed.

**What a page looks like.** `qti-import` writes both script blocks; the URLs are a deployment detail:

```html
<script type="importmap">
  {
    "imports": {
      "qti-test": "/features/10.0.0/test.js",
      "qti-order-interaction": "/features/10.0.0/order-interaction.js",
      "qti-match-interaction": "/features/10.0.0/match-interaction.js",
      "qti-time-limits": "/features/10.0.0/time-limits.js"
    }
  }
</script>
<script type="module">
  import 'qti-test';
  import 'qti-order-interaction';
  import 'qti-match-interaction';
  import 'qti-time-limits';
</script>
```

`qti-test` alone is basic: the suite's Basic content (one test part, individual submission, the
choice, text-entry and extended-text interactions). Each further key adds one feature. An import map
loads nothing by itself, hence the second block; a `features/` entry registers its elements when it
loads, as `cdn/` does.

**Why no `lit` in the map.** The features are built together, in one build with code splitting and
Lit bundled in (not external). Shared code (Lit, `base`, the interaction core) lands in shared
chunks, and each feature imports them by relative URL (`./chunks/chunk-….js`), which needs no map.
The browser keeps one module per URL, so every feature gets the same Lit and context lookups work.
Tested 2026-12-08 with a throwaway build of `choice`, `order` and `qti-test` (esbuild,
`--splitting`): one chunk holds Lit, all three entries import it relatively, no bare `lit` import is
left. Two conditions:

- **One build per page.** Chunk names change between builds, so features from two versions load two
  Lits. The version is in the path (`/features/10.0.0/`), and `qti-import` points every key at one
  folder.
- **`cdn/` and `features/` never on one page.** The `cdn/` bundle has its own Lit and defines the
  same tags.

**Where the decision is made.** `qti-import` reads the whole package (test and items) against each
feature's declarations: the tags and attribute values it covers (`qti-time-limits`; `qti-branch-rule`
and `qti-pre-condition`; `submission-mode="simultaneous"`). From that it writes the map, or for a
bundler host the list of entries to import.

**What `qti-test` still does: check, not load.** A map can be stale, or a host can skip
`qti-import`; QTI then asks for a refusal, not half a test. The check costs no extra scan:
`buildTestModel` already reads every test-level tag (`qti-time-limits`, the rules, `submission-mode`)
and compares it with the features that registered. An item compares its interaction tags the same
way when it loads. A missing feature is one error naming it ("this test needs time limits"), the
refusal of open shape 4 below. Nothing is imported at runtime.

**Bundler hosts.** CitoTestUit and Examenkompas build with a bundler and use neither the map nor
`features/`. They import the same features from `dist/` (already one entry per source file, Lit
external) through the umbrella's subpaths (`@citolab/qti-components/order-interaction`,
`/time-limits`, one per feature), from the list `qti-import` prints. QTI-Editor uses no `qti-test`.
One package for every feature also means one version for all of them.

**Limit.** A page has one map, fixed before its first module loads. A single-page app that opens
another test needing other features reloads, or uses a map for all its packages.

**The "everything" entry.** Advanced is basic with every feature. It stays one ready-made entry (a
`features/` entry, the umbrella's `.` and `cdn/`), so a host that wants everything needs no list.

**Combinations.** Every combination a map can produce is one we promise works. To keep that
testable: each feature is tested on top of basic alone, and everything together; `qti-import`
refuses a package whose combination is neither, until a test covers it.

**Which features, and when.** Each needs its seam first (the sizing below, section 2):

| Feature                      | Seam                                                         | When                           |
| ---------------------------- | ------------------------------------------------------------ | ------------------------------ |
| Interactions, one each       | exists (one package each, registration without side effects) | 10.0                           |
| Branch rules, pre-conditions | small: an injected sequencer (half exists in `nextItem`)     | 10.x, first                    |
| Selection and ordering       | new: the prepare hook                                        | the hook in 10.0; feature 10.x |
| Time limits                  | new, the largest                                             | 10.x                           |
| Simultaneous submission      | half (`submitTestParts?.()`)                                 | 10.x                           |
| Test parts (more than one)   | none: multi-part tests are roadmap 1 T7, not built yet       | with T7, 10.x                  |

Until a feature is its own entry, it is in the "everything" entry only, and basic refuses it.
Adding an entry later only adds, so it fits a 10.x minor.

### Simultaneous submission is out

The user's reason: simultaneous submission comes from delivering the items once, as one paper
exam, and in our use case the candidate's screen need not differ. Individual submission with
`max-attempts="0"` (unlimited) and `show-feedback="false"` looks the same to the candidate:

| For the candidate              | Simultaneous (Q-3)             | Individual, defaults                 | Individual, `max-attempts="0"`, no feedback |
| ------------------------------ | ------------------------------ | ------------------------------------ | ------------------------------------------- |
| An item's attempt ends         | at hand-in, for the whole part | on Next or End attempt               | on Next or End attempt                      |
| Change an answer after leaving | yes, until hand-in             | no: `max-attempts` 1 closes the item | yes                                         |
| Feedback                       | none until hand-in             | per `show-feedback`                  | none                                        |
| `validate-responses`           | at hand-in                     | blocks Next                          | blocks Next                                 |

What still differs, unseen by the candidate: `numAttempts` counts every visit, outcome processing
runs after every submission (T8) instead of once, and there is no hand-in apart from ending the test.
Basic drops what only simultaneous parts need: Q-3, Q-4, Q-8, Q-15 and part of Q-25
([qti-decisions.md](qti-decisions.md)).

CitoTestUit's tests are simultaneous ([host-migration/citotestuit.md](host-migration/citotestuit.md)).
Basic refuses them; either the content becomes individual with `max-attempts="0"` (a transform the
host chooses to run) or CitoTestUit stays on the advanced profile or the server. Open.

### Selection and ordering: a "prepare" step, pluggable

Selection and ordering already run as one step before render: `test-container` calls
`applySelection(seed).shuffleOrdering(seed)` on the loaded test
(`packages/qti-test/src/components/test-container/test-container.ts`). The logic is pure
(`packages/qti-delivery/src/random/`, `packages/qti-transformers/src/test/select-sections.ts` and
`shuffle-sections.ts`); `delivery` only receives the resulting `order`. So:

- **The step:** authored test + seed → resolved test (no `qti-selection`, no shuffling
  `qti-ordering`; clones as their own item-refs).
- **Basic** never runs it and refuses a test that still needs it.
- **Frontend, opt-in:** the host plugs the step in from its own entry point, for example
  `prepare: [selectionAndOrdering()]` on `qti-test`. Not in the basic bundle.
- **Server:** the same functions under Node; the server sends the resolved test. To basic it looks
  like a test without selection: **the server resolves, basic renders.**

To change for it:

1. `qti-number-presented` imports the selection code itself (`selectItemRefs`): it reads the
   resolved test or the model instead.
2. The seed stays in the state: interaction shuffle and a resume with the plugin use it. With the
   server, the server keeps the resolved test or resolves again from the seed; that is the host's or
   the server's, not basic's.
3. `postLoadTestTransformCallback` gets no seed and runs after selection; the step needs a hook that
   gets the seed and runs first (host API, open).

The bundle gain is small (a few KB). The gain is the boundary: no test-level randomness in basic,
and the server can take the step over without basic changing.

Time limits, branch rules and pre-conditions act during the test, not before it, so they cannot be a
step like this. Outside basic they run in the advanced profile or on the server.

### Time: one module, and basic has no clock

Discussed with the user on 2026-12-04: everything about time leaves basic; a server plugs it in.

**One module for both halves of time:**

- **Enforcing limits:** `qti-time-limits` (`max-time`, `min-time`), `allow-late-submission`,
  time-up. On the server they are also beyond the candidate's reach, the main reason to put them
  there.
- **Measuring time:** the test's stopwatch and the built-in `duration` variables (roadmap 1 T9,
  10.x). QTI gives every item and test a `duration` also without `qti-time-limits`, so this is a
  separate choice; proposed: it goes too, so basic has no clock at all. A server measures more
  reliably anyway.

Basic refuses an item or test whose processing reads `duration`: without a clock it cannot score it.

**Where time sits today (`next`, 2026-12-04), read from source:**

| Where                                                                               | What                                                                                             |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `packages/qti-delivery/src/timing/` (`time-limits.ts`, `timing.ts`)                 | the rules, pure: limits, remaining time, time-up                                                 |
| `packages/qti-test/src/components/test-navigation/test-navigation.ts`               | runs them, so a `qti-test` without `test-navigation` measures and ends nothing (ROADMAP → Found) |
| `packages/qti-test/src/mixins/test-state.mixin.ts`, `src/internal/test-timing.ts`   | the time saved in and restored from the state                                                    |
| `src/internal/derive-computed-context.ts`, `qti-base/.../computed.types.ts`         | the time-limit fields of `computedContext` (host-visible)                                        |
| `qti-extended`: `test-timer`, `test-time-up`                                        | display; they move with the module                                                               |
| `qti-delivery`: the test model, `DeliveryState.timing`, the lifecycle (a few lines) | `qti-time-limits` read into the model, the timing part of the state                              |

Moving it means hooks in `test-navigation` and the state mixin, not new logic. Two shape questions:

- `computedContext`: the time-limit fields are absent when the module is not loaded, as this plan
  already assumes for every feature.
- A stored `timing` part: basic keeps it unread and writes it back, so a state saved with time
  resumes elsewhere without loss. Refusing it would break those resumes.

**What basic needs instead, not about time:**

- **"End this now":** a command from the host (or the server through the host) that ends the
  test, the test part or an item. Basic closes what is open, submits what it has and says so. Time-up
  is one reason; a proctor stopping a candidate is another.
- **Shown from outside:** `test-timer` shows the remaining time the host or server gives it,
  instead of counting itself. It moves to the time module.

The host members that are about time (`clock`, `timing-save-interval`, `pause-when-hidden`) move to
the module with it ([host-api-decisions.md](host-api-decisions.md) → Open decisions).

### Sizing option (a), 2026-12-08

Option (a), sized before the user decides. 10.0 would ship two entries:

- **basic:** a `qti-test` without simultaneous submission, time, selection and ordering,
  section-refs, branch rules and pre-conditions. It refuses a test that uses them.
- **advanced:** today's `qti-test`.

Read from source on `next` (f8e6b11b), not run. Line counts are approximate. The work is roadmap 5
phase 19 ([roadmap-basic-profile.md](roadmap-basic-profile.md), roadmap 8).

**What the counts say.** All of (a) is about **2½ phases**, so by the reading rule it is **(b)**.
A partial (a) is about **1¼ phases**, but the cheap features are not simultaneous submission and
time, as first guessed; they are the other way round:

- **Cheap** (mostly import cuts, one call site each): selection and ordering, section-refs, branch
  rules, pre-conditions. Their logic sits in modules of its own, called from `qti-transform-test.ts`
  and `test-navigation.mixin.ts`.
- **Expensive** (woven through shared code): time and simultaneous submission. About 290 lines of
  the two sit inside `test-navigation.ts`, which basic keeps, plus more in the state mixin, the
  lifecycle and the computed types.

So the partial (a) the code supports is:

- basic **refuses all five** from 10.0 (one scan, cheap);
- the cheap features **leave basic's code**;
- time and simultaneous **stay in basic's code**, unreachable behind the refusal, and leave its
  bundle later.

"Later" is 10.x only if their members (`clock`, `timingSaveInterval`, `pauseWhenHidden`,
`qc-test-time-up`, `qc-test-part-submitted`) are kept off basic's public type in 10.0. That is not
free: the properties are declared on the shared base (`test-state.mixin.ts`, `qti-test.ts`), so
their declarations move to an advanced subclass in 10.0 (phase 19 step 1a, about a quarter of a
phase, counted in the 1¼). Without it they stay on basic until 11.

Not counted, because they only add and can come in a 10.x minor: the "end this now" command and a
`test-timer` fed from outside (above, "What basic needs instead").

#### 1. The surface that moves

"Isolated" means only the feature imports the file. "Woven" means the lines sit in shared code that
basic keeps.

**Time** (~1000 lines: ~520 isolated, ~300 woven, the rest data in `delivery`):

- Host-visible: `clock`, `timingSaveInterval` / `timing-save-interval`, `pauseWhenHidden` /
  `pause-when-hidden` (`qti-test.ts:134-143`, `test-state.mixin.ts:54-69`); the same two keys in
  `ConfigContext` (`config.context.ts:120-132`); `qc-test-time-up` (`public-events.ts:98-105`); the
  `time` field on every level of `computedContext` (`computed.types.ts:82-103`, 151, 177, 194, 220);
  `QtiTestState.session.timing` (`qti-test-state.ts:82-108`); `syncedClock` (`delivery`, 0.x);
  `test-timer` and `test-time-up` (`qti-extended`).
- Isolated: `delivery/timing/timing.ts` (196) and `time-limits.ts` (189);
  `qti-test/internal/test-timing.ts` (25); `test-timer` (127) and `test-time-up` (99).
- Woven: in `test-navigation.ts` the ticker, save interval and visibility (63-74, 196-245) and
  following time and time-up (738-862), ~190 lines; save and resume in `test-state.mixin.ts`
  (100-108, 196-205, 278-308), ~75; the derive (~12); `DeliveryState.timing` and its validator
  (`delivery-state.ts:39-67`) and `qti-time-limits` in the model (`test-model.ts:121-137`).
- At runtime a test without limits pays almost nothing (`#followTiming` returns early,
  `test-navigation.ts:762`); the code is still bundled.

**Simultaneous submission** (~520 lines: ~180 isolated, ~340 woven):

- Host-visible: `submit()` submits each simultaneous part first (`test-processing.mixin.ts:105-113`);
  `qc-test-part-submitted` (`public-events.ts:83-87`); `<test-end-attempt>` disabled in such a part
  (`test-end-attempt.ts:122-127`); the simultaneous branch of `auto-score-items` (deprecated).
  `ComputedTestPart.submissionMode` stays, always `individual` in basic.
- Isolated: `delivery/lifecycle/part-submission.ts` (73); `submitTestParts` and
  `#submitSimultaneous` (`test-navigation.ts:247-304`); the last-submitted lookup
  (`live-values.ts:254-272`); `scoreResponse()` on the item (`qti-assessment-item.ts:403-422`).
- Woven: background scoring, locking and the end-attempt refusal in `test-navigation.ts` (609-661,
  951-1020); `submissionMode` branches in `item-lifecycle.ts`, `item-rules.ts`, `item-session.ts`.
- Stays in basic: the submitted values (T8d3). Individual parts take them too
  (`test-processing.mixin.ts:53`).

**Selection and ordering** (~420 lines, isolated):

- Host-visible: nothing on `qti-test`; it happens on load (`test-container.ts:138, 192-193`). The
  elements `qti-number-selected` and `qti-number-presented`. The seed (`qtiContext.seed`,
  `state.session.seed`) stays: interaction shuffle uses it. `qtiTransformTest().applySelection` and
  `shuffleOrdering` stay public in `transformers`; basic only stops calling them.
- Isolated: `transformers/test/select-sections.ts` (99), `shuffle-sections.ts` (177);
  `delivery/random/selection.ts` (84). `internal/item-ref-selection.ts` (60) is also used by
  `qti-test-variables`, which would read the resolved test instead.

**Section-refs** (~130 lines, isolated): `transformers/test/section-refs.ts` (111) and
`section-elements.ts`. They run inside the public `qtiTransformTest().load()`
(`qti-transform-test.ts:70-79`), so moving them is a `transformers` change too.

**Branch rules and pre-conditions** (~550 lines, isolated, ~80 woven):

- Host-visible: the elements `qti-branch-rule` and `qti-pre-condition`; `qc-test-items-skipped`
  (`test-navigation.mixin.ts:290, 439, 461`) and its `cito-` alias; a test with a forbidden target
  stops loading.
- Isolated: `delivery/sequencing/sequencing.ts` (347); `internal/item-sequencing.ts` (60),
  `evaluate-condition.ts` (36); `transformers/test/branch-targets.ts` (20, run in `load()`).
- Woven: `_resolveNext` runs on every Next and `resolveFirstItem` on every start
  (`test-navigation.mixin.ts:285-299, 397-415`). Basic needs "the following item" there. The model
  reads the rules always (`test-model.ts:226-229`).

**`allow-review`** is not code to cut: the model reads it always (`test-model.ts:245`,
`item-rules.ts:46-52`). Basic refuses `allow-review="false"` and keeps the default.

**`duration`** is not measured today: `qti-duration-gte` and `qti-duration-lt` carry a TODO for it,
and `live-values.ts:37` only keeps the name. Taking it out of basic costs nothing in 10.0; it
decides where T9 builds it.

#### 2. Seams

There is **no feature registry** in `delivery`: "feature", "phase" and "register" occur only in
comments. T8 fixed the order of processing between items, but built it into `qti-test` and
`nextItem`, not as points a module plugs into.

| Feature                      | Seam today                                                                                                | What basic needs                                                                                                                                                                  |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Selection and ordering       | none: `postLoadTestTransformCallback` runs after selection and gets no seed (`test-container.ts:138-148`) | **new:** the prepare hook, before `postLoadTestTransformCallback`; advanced plugs in `selectionAndOrdering()`                                                                     |
| Section-refs                 | none: `load()` always resolves                                                                            | **new, small:** a loader option or a prepare step for the resolve; basic refuses on `hasSectionRefs`                                                                              |
| Branch rules, pre-conditions | **half:** T8b's `nextItem(model, order, current, evaluate)` takes the rule evaluation as a callback       | **new, small:** an injected sequencer in the navigation mixin; basic's is "the following item", so `sequencing.ts` and the rule elements stay out of its bundle                   |
| Simultaneous                 | **half:** `submit()` calls an optional `submitTestParts?.()` (`test-processing.mixin.ts:110`)             | the lock, background scoring and end-attempt refusal moved out of `test-navigation.ts` behind a part-submission hook                                                              |
| Time                         | none: `test-navigation.ts` imports the timing functions (`:8-18`) and owns the ticker                     | **new, the largest:** a follow-on-update hook in the derive, a stored-part hook in the state mixin (keep `timing` unread, write it back), a `computedContext` field a module adds |

#### 3. Bundle proof

A throwaway basic entry was built and deleted, not committed. To repeat it: esbuild 0.28,
`--bundle --format=esm --minify`, the root `tsconfig.json` paths (sources, not `dist`), `lit`,
`lit-html` and `@lit/*` external, gzip -9; stubbed modules export `undefined` under the same names.

| Build                                                                                                   | min      | gzip     | Change                    |
| ------------------------------------------------------------------------------------------------------- | -------- | -------- | ------------------------- |
| Today's entry, `import '@qti-components/test'`                                                          | 178.3 KB | 50.4 KB  |                           |
| Basic: every element except `qti-branch-rule`, `qti-pre-condition`, `qti-number-selected`, `-presented` | 176.7 KB | 50.2 KB  | −0.9% / −0.5%             |
| Basic, and the isolated modules stubbed (list below)                                                    | 161.4 KB | 45.0 KB  | −9.5% / −11%              |
| The umbrella `@citolab/qti-components`, for scale                                                       | 577.9 KB | 153.4 KB | (stubbed cut: −3.5% gzip) |

Stubbed: `timing/*`, `random/selection.ts`, `part-submission.ts`, `sequencing.ts`,
`test-timing.ts`, `item-sequencing.ts`, `item-ref-selection.ts`, `evaluate-condition.ts`,
`select-sections.ts`, `shuffle-sections.ts`, `section-refs.ts`, `branch-targets.ts`.

That build is a floor: the woven code is still in it. Estimated ceiling once that is cut as well:
about −25 KB min / −8 KB gzip, roughly −15% of the entry and −5% of the umbrella (an estimate from
the ~460 woven lines; `test-navigation.ts` alone is 14.2 KB of today's output). `item-ref-selection.ts`
was over-cut (`qti-test-variables` still needs its 0.7 KB). As this plan already said: the gain is
the boundary, not the size.

Still pulled in by the stubbed basic entry (from the metafile):

- `delivery/model/test-model.ts` (2.3 KB): reads time limits, rules and `allow-review` always.
- `item-lifecycle.ts`, `item-rules.ts`, `item-session.ts`: their `submissionMode` and `timeUp`
  branches.
- `seeded-random.ts` and `shuffle.ts`: interaction shuffle needs them; they stay.
- `test-navigation.ts` (14.2 KB) and `test-state.mixin.ts` (3.9 KB): the woven time and
  simultaneous code.
- The `timing` validator in `delivery-state.ts`, the last-submitted lookup in `live-values.ts`,
  `scoreResponse()` on the item.

#### 4. Tests

Counted as `it(` / `test(` lines and story exports, not run.

| Feature                | Moves whole to advanced                                                                                                                                                                                                  | Mixed: some cases move                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Time                   | `timing.spec.ts` (9), `test-timing.spec.ts` (16), `test-timer` and `test-time-up` (8 specs, 4 story files), `conformance/spec/time-limits` (6 stories)                                                                   | the `qti-test` events, host and config API stories, `qti-assessment-item.api.stories.ts`, site page `qti-test/time-limits`     |
| Simultaneous           | `part-submission.spec.ts` (1), `conformance/spec/submission/simultaneous.stories.ts` (5)                                                                                                                                 | `test-end-attempt.spec.ts` (17), the events, outcomes and requests API stories, `with-replacement.stories.ts` (1 of 3)         |
| Selection and ordering | `selection.spec.ts` (14), `select-sections.spec.ts` (15), `qti-shuffle-sections.spec.ts` (33), the `qti-number-*` specs (15), `with-replacement.stories.ts`, `advanced/S3-S4` (5), `with-replacement-resume.spec.ts` (2) | `item-sequencing.spec.ts`, `derive-computed-context.spec.ts`, `qti-test-state-json.spec.ts`                                    |
| Branch, pre-conditions | `branch-targets.spec.ts` (3), `spec/sequencing/branch-rules-pre-conditions.stories.ts` (7), `test-navigation.rules.spec.ts` (10)                                                                                         | `processing-order.stories.ts` (2), `test-navigation/sequencing.stories.ts` (7), `sequencing`, `item-rules`, `test-model` specs |
| Section-refs           | `section-refs.spec.ts` (11)                                                                                                                                                                                              | `advanced/T12-Sections` (5, also a time limit)                                                                                 |

About 30 specs, 25 story files and 15 fixtures move whole; 15 to 20 files are mixed. Pure specs in
`delivery` and `transformers` stay with their modules: only what runs a `qti-test` moves.

Fixtures: in the conformance suite only `Advanced/T12` (time limits, section-refs) and
`Advanced/S3-S4` (simultaneous, selection, ordering) use these features; `Basic` uses none. Of our
24 packages in `public/assets/qti-test-package/`, 6 have branch rules, 3 pre-conditions, 2
simultaneous parts, 4 selection or ordering, 1 `allow-review`.

The risky ones use a feature only because their fixture has it, and need a basic fixture:

- `test-startup.fixtures.ts:8` loads `assessment-shuffled-sections.xml`.
- `qti-test.events.api.stories.ts:24-25` loads a pre-condition and the simultaneous fixture;
  `.requests.api` and `.outcomes.api` load simultaneous and `session-control-rules`.
- `qti-test-state-json.spec.ts` (3) loads a demo package with a simultaneous part and clones.
- `processing-order.stories.ts` proves outcome processing after each submission (T8a) with a branch
  rule; basic needs its own proof, without one.

Basic's own set: `Basic/T4-T7` (already used by about 10 stories and specs), and a story per feature
in which basic refuses the test and lists what it uses. The pattern exists:
`branch-targets.spec.ts:25-34` (a load that rejects with its reason) and `qc-test-state-refused`.

#### 5. Hosts

| Host         | Entry it needs                                                                                                                                                                               | Members it uses that move                                                                                                                                                                                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CitoTestUit  | **advanced**: its tests are simultaneous (citotestuit.md → "A simultaneous part is a paper exam"). It vendors the umbrella tgz                                                               | `auto-score-items`, `submit()` / `qc-test-submit` with part submission, `<test-end-attempt>` in a simultaneous part, `qc-test-part-submitted`, `numAttempts` and `completionStatus` at hand-in; `qtiContext.seed` if its content has selection (not searched). No `qti-time-limits` |
| Examenkompas | **advanced** until a `qti-import` run over its packages says basic. It imports `@citolab/qti-components` and its `/qti-test` (examenkompas.md → Imports)                                     | `auto-score-items` (its only scoring, `assessment.tsx:450`), `postLoadTestTransformCallback`. Branch rules, selection and simultaneous parts not searched. No `qti-time-limits`                                                                                                     |
| QTI-Editor   | **none**: item level only. It imports `theme`, `interactions-core`, the interaction packages, `transformers`, `base` and `utilities`, never `qti-test` (its source read 2026-12-08, not run) | none. Its example app calls `qtiTransformTest().load()` (`apps/qti-example-editor/src/prosemirror-qti.ts:135`), which resolves section-refs and checks branch targets: unaffected while `load()` keeps doing that                                                                   |

**If the umbrella stays full, (a) changes nothing for any of the three.** CitoTestUit and
Examenkompas get advanced through the umbrella; QTI-Editor uses no `qti-test`. For the day-one
hosts, (a) with a full umbrella is (b) in effect. The difference is for hosts that import
`@qti-components/test` themselves, and for what the docs show first.

#### 6. Open shapes

Each is a question for the user, with a recommendation.

1. **Package and entry names.** Recommended: `@qti-components/test` is basic;
   `@qti-components/test/advanced`, a subpath of the same package, registers the advanced
   `qti-test`; the umbrella's `/qti-test` re-exports advanced and gains one subpath per feature;
   the `features/` build has one entry per feature. A separate package doubles the release work for
   one subclass.
2. **One tag, two classes.** Both profiles define `qti-test`, and `register.ts` skips a tag that is
   already defined. A page that loads both gets whichever came first: a silent profile choice,
   against "refuses, never ignores". Recommended: when the other profile's class holds the tag,
   throw in development and warn once in production, naming both.
3. **The prepare hook.** Recommended: `prepare: PrepareStep[]` on `qti-test`, with
   `(test: XMLDocument, context: { seed: string | number }) => void | Promise<void>`, run in order
   on the authored test before `postLoadTestTransformCallback`. Advanced sets
   `[selectionAndOrdering()]` by default. The seed stays in `state`.
4. **The refusal event and its detail.** Recommended: `qc-test-refused`, not cancelable,
   `{ message, uses: { feature, element, identifier? }[] }`, sent once after `qc-test-loaded`; the
   test does not start. That covers what the test XML shows. Items load lazily, so an item-level
   feature (processing that reads `duration`, an adaptive item) shows only when the item loads,
   mid-test: for those, `qc-test-navigation-failed` with the same `uses` in `details`. The full
   report before delivery is `qti-import` with `profile: 'basic'`. A feature missing from the page
   is the same refusal (above, "Test features as modules").
5. **Whether `duration` measuring goes too.** Recommended: yes. Nothing measures it today, so it
   costs nothing in 10.0, and T9 builds it in the time module.
6. **Whether the umbrella stays full.** Recommended: yes, the umbrella is advanced. A host that
   installs one package keeps every feature, and none of the day-one hosts changes. Basic is what a
   host chooses by importing `@qti-components/test`.
7. **Which profile keeps `auto-score-items`.** It is deprecated (honoured until 11) and
   Examenkompas' only scoring; on the individual path it is woven into code basic keeps.
   Recommended: both keep it until 11; basic drops only its simultaneous branch.
8. **(a), partial (a) or (b).** Recommended: partial (a), as above. Basic refuses all five in 10.0
   and the cheap features leave its code; time and simultaneous follow in 10.x, with their members
   kept off basic's public type in 10.0 so removing their code is not a break. With test features as
   modules (decided 2026-12-08), "follow in 10.x" means each becomes a module as its seam lands, in
   the order of the table above.

## The 10.0 API is not touched

Holds again since 2026-12-09: the basic profile is not in 10.0 (parked, above), so 10.0's API is
not touched by it. Its questions (an entry point, a hook, selection no longer automatic) are kept
in [host-api-decisions.md](host-api-decisions.md) → Decided, the basic profile, for the experiment after 10.0.

This must only extend what 10.0 defines in [host-api.md](host-api.md), never change it:

- **Hosts see no difference.** `qti-test`, `qti-item`, their properties, events, `computedContext`
  and `QtiTestState` keep their 10.0 shape. A feature loaded on demand fills the same fields a
  static import fills; a field for a feature the test does not use is absent, as it is today.
- **`@qti-components/delivery` is experimental (0.x)**, outside host-api.md's promises
  (→ Experimental packages). The feature hook lands there first; nothing in the public surface
  depends on it.
- **No new required import for a host.** Feature resolution is automatic from the XML; a host that
  imports the umbrella package keeps working. Opting in to smaller bundles (a lighter entry point)
  is additive, a minor.
- If the investigation finds that something public must change, it goes to roadmap 5's API or to
  11, not into 10.x.
