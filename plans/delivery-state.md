# The delivery state

Where the state of a test delivery lives, and what every context becomes. Agreed 2026-11-02; built
phase by phase in [roadmap 1](roadmap-qti-navigation.md), with no refactor up front.

## The model

- **One source of truth: `DeliveryState`** (`@qti-components/delivery`). It is private to
  `qti-test`, or to a server, and written only through commands. It is versioned JSON, so a stored
  state is read back or refused, never guessed at.
- **Contexts are inputs or derived views, never state.**
  - Inputs, from the host: `configContext`, `qtiContext`, `initContext` (`itemData`) and `view`.
  - Derived: `computedContext = derive(DeliveryState, inputs)`, read-only.
- **No separate `deliveryContext`**: nothing to keep in sync.
- **`initContext` augments `computedContext`**: host data sits under `item.data` (and maybe a
  test-level `data`); it never overrides a computed field (T2b).
- **`testContext` and `sessionContext` stop holding state.** Both are deprecated in 10.0 and
  removed in 11 ([roadmap 5](roadmap-host-api.md) phase 10); `view` is an input, a property on
  `qti-test`.
- **`QtiTestState` stays the host's persistence format**, converted to and from `DeliveryState`
  (from T1). Whether the two formats merge later is open, for roadmap 2.
- **The XML is the only source; JSON is not a copy of it** (decided 2026-11-27, roadmap 1 T1). The
  content stays XML: the elements are the XML, and the fetched documents are kept
  (`itemRef.xmlDoc`). Persisted JSON (`QtiTestState`) holds only the candidate's state.
  `computedContext` holds only what the XML does not say directly (values resolved across levels,
  such as session control and item numbers) and the summary hosts and plugins read without knowing
  QTI XML; never mirrored content. It is rebuilt from the XML by pure functions (`buildTestModel`,
  `readItemFacts`), never edited, and not from the live DOM or connected events.
- **The rule: anything derivable is never stored**: `done`, the `can*` flags, scores, the resolved
  `sessionControl`, item facts.

## The seed

`qtiContext.seed` is the input for a first start. `DeliveryState.seed` persists the seed actually
used, and on resume it wins. [host-api.md](host-api.md) says the same (#328: "the seed is in the
state").

## Target fields

| Field       | What it holds                                                 | Phase   |
| ----------- | ------------------------------------------------------------- | ------- |
| `version`   | the shape's version; another version is refused               | T0      |
| `seed`      | the seed actually used (a branded `Seed` string)              | T0      |
| `startedAt` | when the test started, from the injected clock                | T0      |
| `current`   | the item instance on screen                                   | T0      |
| `order`     | the item instances after selection and ordering, written once | T1e, T4 |
| `testParts` | the status of each test part                                  | T7      |
| `outcomes`  | the test outcomes                                             | T8      |
| `timing`    | a stopwatch for the test and each part and section entered    | T5      |
| `plugins`   | what plugins keep, by plugin name, stored and restored unread | T1e     |
| `items`     | per item instance, below                                      | T0      |

Per item instance (`ItemInstanceId` → item):

| Field               | What it holds                                                               | Phase |
| ------------------- | --------------------------------------------------------------------------- | ----- |
| `itemRefIdentifier` | the item-ref it was selected from                                           | T0    |
| `occurrence`        | 1 for the first selection, 2 for its first clone (`with-replacement`)       | T0    |
| `lifecycle`         | QTI's lifecycle state: one of `ITEM_LIFECYCLE_STATES` (seven)               | T3    |
| `numAttempts`       | attempts ended so far (QTI counts them as they begin)                       | T3    |
| `duration`          | a stopwatch: the time spent `interacting` (decided 2026-12-01)              | T5    |
| `completionStatus`  | QTI's `completionStatus`                                                    | T3    |
| `variables`         | the item variables now, `{ identifier, type?, value }` in the item's order  | T8d1  |
| `submitted`         | the variables at the last submission (§7.47), null before the first         | T8d1  |
| `interactionState`  | opaque per-interaction state (a PCI's `getState()`), by response identifier | T8d1  |
| `comment`           | the candidate's comment (`allow-comment`), not assessed                     | T8d1  |
| `pendingOutcomes`   | a simultaneous part: outcomes held from the background run, set at submit   | P18   |

An order keeps its open slots in `interactionState` (plans/qti-decisions.md Q-1): under its
response identifier, a JSON array with `''` per open slot (`'["","","A"]'`), or `null` when no slot
is open before a placed choice. Its response holds only the placed choices (`['A']`).

The variables are one list with each one's kind (`response`, `outcome`, `template`, or `context`
from a 9.x state), not a map per kind: a 9.x state holds variables without a kind, and the list
keeps the order, so a stored state's JSON stays the same through the conversions (T8d1, 2026-12-03).

T0 ships `version`, `seed`, `startedAt`, `current` and `items` with `itemRefIdentifier` and
`occurrence`; each phase adds its fields.

## Old states

9.x hosts store either `QtiTestState` (version 1) or the `testContext` and `sessionContext` it is
made from: `state` keeps each item's variables (identifier, type, value) and interaction state, the
test outcomes and the position, and leaves out what the XML gives on every load. Both keep
restoring on `next` (decided 2026-11-18):

- Version 1 is read for as long as hosts may hold it; a later version reads it too.
- A field version 1 lacks is derived or defaulted, and the phase that adds it says how: `order`
  from the seed the host passes (T1e), `lifecycle` from `numAttempts`, `completionStatus`, the
  session control and the position (T3d, `seedItemLifecycle`), `timing` from the stored `duration` (T5). Stored answers for items a selection leaves out
  are dropped, with a console warning (T4, decided 2026-11-27).
- Stored contexts convert to `QtiTestState` with a public function, `stateFromContexts` (T1e), so a
  host can convert what it stored before `testContext` and `sessionContext` are removed (roadmap 5).
- A state that cannot be read is not dropped silently: `qtiTest.state` reports it with
  `qc-test-state-refused` (T1e, decided 2026-11-27).
- `QtiTestState` converts to and from `DeliveryState` (T1e) with internal functions. Since T8d2
  `qti-test` keeps the values (each item's variables, interaction state and comment, and the test
  outcomes) in a live `DeliveryState`, derives `testContext` from it after every write, and reads
  `state.test` through the conversion; the position and plugins still come from `sessionContext`,
  and the lifecycle and time from their own places, until a later phase moves them. A version 1 state has no seed, order or start time, so the conversion takes them
  as inputs (the order from the rendered test, shuffled with the host's seed). The values go both
  ways (T8d1); a version 1 state has no submitted values, so an item with an ended attempt counts its
  stored values as submitted (decided 2026-12-03). A position of only a section or a part (`navigate="section"`)
  does not survive the conversion, since `current` is an item instance (decided 2026-11-27).
- A spec restores real saved states from each host, anonymised, and runs in every phase:
  `apps/e2e/src/tests/stored-states.spec.ts`, over CitoTestUit's, the only host that stores state
  today (2026-11-27). It restores them through `stateFromContexts`, assigned before or after the test
  loads; the 9.x way (assign `testContext`, then `navigateTo`) is ignored with a warning since T8d2,
  and the spec checks that it is. `qti-test-state-json.spec.ts` holds the JSON of `state` and
  `testContext` through a session to what it was before T8d2.

## The item session lifecycle

Roadmap 1 T3 (done 2026-11-30); the decisions that hosts see are in [host-api-decisions.md](host-api-decisions.md) →
Decided. What the delivery keeps:

- **The table** is `ITEM_LIFECYCLE` in `delivery` (`item-lifecycle.ts`, with its mermaid diagram and
  an exhaustive spec): the six states info model §2.2.1 names plus `modalFeedback`, after modal
  feedback (§2.6, and Figure 2.1 as the plan read it; the figure itself was not checked). Each rule
  of `qti-item-session-control` is a guard; `itemRules` answers what a session may do, and
  `navigationRules` whether the candidate may go on or back. Pure functions, with JSON vectors.
- **Until `qti-test` runs its lifecycle on a live `DeliveryState` (after T8: T8d moves only the values, decided 2026-12-03)** the state is a map per item in
  `test-navigation`, changed only through the table: `followItemSession` at every update (an item
  rendered in its ref begins its attempt or resumes, one taken off screen is suspended, one a linear
  part has passed is closed) and `endItemAttempt` when an attempt ends. A session remembers the
  attempts and the adaptivity it was last seen with; a different count (a restored or assigned
  state) or an item that turns out adaptive (its facts came later) seeds it again.
- **`numAttempts` counts ended attempts**, as version 1 states store it; QTI counts an attempt as it
  begins. The guards answer the same at every decision point; a state stored mid-attempt differs by
  one. Moving to QTI's count is a change of the items.
- **A version 1 state's lifecycle** is derived (`seedItemLifecycle`): closed when no attempt is
  left (`max-attempts` above 0 reached, or an adaptive item `completed`) or a linear part has passed
  it, answered or not; interacting on screen; else `initial` before its first ended attempt and
  `suspended` after. Never from the score.
- **Not entered yet**: `modalFeedback` (nothing reports modal feedback to the navigation), `review`
  (what a candidate sees of a closed item is T7's) and `solution` (the corrections overlay shows
  the correct responses of a `closed` item). A stored state holds none of the three yet.
- **With `auto-score-items`** no ended attempt moves a session: the count is taken, the state stays
  `interacting`, and nothing is locked.

## Phase by phase

- **T0**: `SessionState` renamed `DeliveryState`; this file.
- **T1**: `order`, the resolved `sessionControl` (derived, not stored), the `QtiTestState`
  conversions.
- **T2** (done 2026-11-30): `computedContext` as the derivation, one pure function
  (`deriveComputedContext`) whose inputs are the contexts until T3 and T8 move the candidate's state
  here; `initContext` into `item.data`; `stampContext` the stamp's flat view of the current part.
- **T3**: `lifecycle`, `numAttempts`, `completionStatus` (T3d); the `can*` flags derived from them
  (`itemRules`, never stored). Until `qti-test` runs its lifecycle on a live `DeliveryState` (after T8), the lifecycle
  state is a per-item map in `test-navigation`, changed only through `transition`.
- **T4**: `order` written once from the seed: the rendered test's instance ids, a
  `with-replacement` clone as `item-3#2` wherever ordering puts it.
- **T5**: `timing` and `duration` (T5a), as stopwatches: `spent` (ms) plus `since`, the start of
  the running stretch. Time is measured from the injected clock, never counted by a timer:
  `followTiming` starts and stops them at each update, `checkpointTiming` folds the running stretch
  in before storing, `resumeTiming` stops a stored state's stopwatches where it was stored, so the
  time a test was closed never counts. Limits are derived (`timeLimitRules`), never stored.
- **T8**: the variables move into `DeliveryState`; `testContext` retires.
- **Roadmap 5**: `sessionContext` and `testContext` deprecated in 10.0 (phase 10, 2026-12-08) and
  removed in 11, once the position and the plugin state have moved out of `sessionContext`; `view`
  a property on `qti-test`, an input that `sessionContext.view` only mirrors; `computedContext`
  keeps its name.
