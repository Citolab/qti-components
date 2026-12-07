# Feature modules: load only the QTI a test or item uses

Status: **to investigate** (proposed 2026-12-03, not decided). Slot: `ROADMAP.md` → "Not yet in a
sub-roadmap"; a decision is due with roadmap 1 T8 (it fixes the processing order that features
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

Discussed with the user on 2026-12-04; what is in and out is the user's, the rest is proposed.

**Why.** Too much test logic runs in the browser. A time limit kept in the browser can be
manipulated, and selection, branching and pre-conditions decide which items a candidate gets. Basic
is the frontend; the advanced features run on a server with `@qti-components/delivery` (roadmap 2),
which sends basic a test it can render as is.

**The name and the shape** (user, 2026-12-07). It is called **basic**, not lite, after the QTI
basic conformance content. Basic is a **core package**: the basic conformance core, which runs a
test of that content. A host **enhances it by loading interactions as feature modules** (`order`,
`match`, `hotspot`…), the same module mechanism as the other features below. **Only interactions
are modules in this sense** (user, 2026-12-07): time, selection, branching and the other test
features are not loaded per test; they stay out of basic (table below) and run on a server or in the
advanced profile.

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

**How a host knows which interaction modules to load:** `qti-import` emits an import map
([qti-import.md](qti-import.md) → The import map).

Proposed, not yet decided: the package name and entry points; whether the three basic interactions
sit in the core package or are modules too; whether "basic" maps to the spec's Entry or Core level
or only to the suite's folder (the sources do not say which is normative); and whether
`qti-interactions` (which only re-registers them today) becomes the "load everything" convenience on
top.

**One profile, not features clicked in one by one.** Every combination we offer must behave as QTI
says and be tested; time limits × submission mode × `allow-review` × branching makes that a matrix.
Inside `delivery` the features are still modules (above), hooked in at the fixed points T8
defined; hosts do not configure them one by one.

**The basic bundle does not contain what it does not support**: separate entry points, static
imports. A dynamic `import()` can come in 10.x.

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
- **At runtime, only a missing module:** the scan that decides which modules load (above) fails
  with one error when the test needs a module that is not plugged in ("this test needs
  time-limits, selection"). Not a content check; the warn-only `qti-import` chain does not refuse
  (2026-12-07), so this scan is the one refusal (qti-import.md, Q7).

For that, each module declares what it covers: its tags, and the attribute values it adds
(`submission-mode="simultaneous"`, `allow-review="false"`). The runtime scan and the `qti-import`
profile read the same declarations, so they cannot disagree (qti-import.md, Q2).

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
the module with it ([host-api.md](host-api.md) → Open decisions).

## The 10.0 API is not touched

Written before the basic profile: basic in 10.0 does touch it (an entry point, a hook, selection no
longer automatic), and those questions are in [host-api.md](host-api.md) → Open decisions. The
rest of this section holds for feature modules after 10.0.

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
