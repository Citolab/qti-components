# The item session lifecycle

Roadmap phase T3. Needs phase T1 (done); ran next to phase T2 (done; its decisions are in
[host-api.md](host-api.md)). Phase T6 builds on its simultaneous-part
transitions. Decisions go into [host-api.md](host-api.md); this
file is deleted when the phase ships. Found by reading source on 2026-10-30, checked against the
QTI 3 info model.

## The problem

The rules are re-derived by five actors: `test-navigation` (done, lock, auto-score), `test-next`,
`test-prev`, `test-end-attempt` and `qti-feedback` each work out attempts left, skipping, linear
restrictions or feedback on their own. The lifecycle QTI gives every item session exists only as
scattered booleans (`done`, the item lock, `showFeedback`, the corrections overlay, the scorer
view).

## The lifecycle

QTI 3 info model §2.2.1 (Figure 2.1). Here it becomes one finite state machine per item-ref, so
every item goes through the same states, and every rule is a guard on one of its transitions. The
table and its diagram are `ITEM_LIFECYCLE` in `packages/qti-delivery/src/lifecycle/item-lifecycle.ts`
(T3a); a spec keeps the diagram and the table equal.

```mermaid
stateDiagram-v2
  [*] --> initial
  initial --> interacting: beginAttempt [attemptsLeft]
  initial --> closed: endItemSession
  interacting --> closed: endAttempt [individualSubmission, no attemptsLeft]
  interacting --> modalFeedback: endAttempt [individualSubmission, attemptsLeft, modalFeedback]
  interacting --> interacting: endAttempt [individualSubmission, attemptsLeft]
  interacting --> suspended: endCandidateSession
  interacting --> closed: endItemSession
  modalFeedback --> interacting: beginAttempt [attemptsLeft]
  modalFeedback --> suspended: endCandidateSession
  modalFeedback --> closed: endItemSession
  suspended --> interacting: beginCandidateSession [mayResume]
  suspended --> closed: endItemSession
  closed --> review: beginReview [allowReview]
  review --> closed: endReview
  closed --> solution: beginSolution [showSolution]
  solution --> closed: endSolution
```

What QTI ties to the states and transitions (§2.2.1–2.3):

- **begin attempt** adds 1 to `numAttempts`; the first one sets `completionStatus` from
  `not_attempted` to `unknown` and applies response defaults. An item that goes from `initial`
  straight to `closed` keeps NULL responses.
- **end attempt** runs response processing. A non-adaptive item resets its outcomes first; an
  adaptive one keeps them.
- **interacting** is the only state in which interactions are enabled. In `closed` and `review` the
  responses show but are disabled; in `solution` the correct responses show instead.
- **closed** fixes the response values. It is entered when no attempt is left: `max-attempts`
  reached (0 is unlimited, ignored for adaptive items), or an adaptive item set
  `completionStatus` to `completed`.
- **duration** counts `interacting` only, not `suspended`.

QTI says a delivery engine "may support only a limited number" of these transitions and maps them
to its own events. The guards and the mapping, checked against implementation guide §4.1 and
§4.4.2 on 2026-11-27:

| Transition        | Guard                                                             | Our event                                  |
| ----------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| begin attempt     | attempts left                                                     | item shown the first time; "try again"     |
| end attempt       | individual submission; with `validate-responses`, valid responses | submit / `test-end-attempt`; next (linear) |
| → modalFeedback   | attempts left and response processing set modal feedback          | after response processing                  |
| end cand. session | none                                                              | candidate leaves the item                  |
| begin cand. sess. | nonlinear part, or not yet left in a linear part                  | candidate returns to the item              |
| end item session  | no attempts left; leaving it in a linear part; or the part ends   | after processing; next (linear); part end  |
| begin review      | `allow-review`                                                    | review view after the part                 |
| begin solution    | `show-solution`                                                   | the corrections overlay                    |
| add a comment     | `allow-comment`; `interacting`                                    | a host's or plugin's comment field         |

In a simultaneous part every attempt ends together when the part is submitted (phase T6), so an
item goes `interacting ⇄ suspended` during the part and `closed` at its end.

## Target shape

- The machine and the rules module live in `@qti-components/delivery` (roadmap 1, T0), with no
  browser globals.
- The machine is a pure `transition(state, event, guards) → state`, with guards read from the test
  model, the item facts and the variables. Each item's state is in `computedContext` and in the
  persisted test state, so a resumed session comes back in the same state.
- The rules module is a pure function `(model, facts, state) → answers`: per item `done`,
  `attemptsLeft`, `attemptsUsed`, `interactive`, `mayEndAttempt`, `maySubmit`, `maySkip`,
  `mayShowFeedback`, `mayBeginReview`, `mayBeginSolution`, plus the navigation answers `mayGoNext`
  and `mayGoPrevious`. Whether review or the solution shows is the state itself. It sends the
  machine its events. It is a function `test-navigation` calls, not a controller
  (`.claude/rules/lit.md`).
  `test-navigation` keeps `afterAttemptEnded` and `activeAssessmentItem` as its protected
  extension point, which the corrections package's `TestNavigationCorrection` overrides.

Decided 2026-10-30: a plain transition table. A typed
`Record<State, Partial<Record<Event, Target>>>` and one function, no dependency. A spec walks every
(state, event) pair, about 70, so a missing or extra transition fails, and a spec checks that the
mermaid above matches the table. XState v5 (visualiser, generated test paths) and robot3 were
weighed and rejected: a runtime dependency in a published package, and the persisted test state
would hold the library's snapshot format.

## Decided

Settled with the user on 2026-11-27, and recorded in [host-api.md](host-api.md) → Decided:

- **No "optimal" stop.** Attempts are limited by `max-attempts` (or `completionStatus` for an
  adaptive item) only (implementation guide §4.4.2.1). `test-end-attempt` stays enabled while
  attempts are left, also after an optimal attempt, and Next in a linear part closes the item
  whatever attempts are left (§4.1). `optimal` stays in `computedContext` as information. T3b, with
  host-migration entries.
- **Next in a linear individual part ends the attempt** of an item whose attempt was not ended,
  then closes it; skipping is Next with no response, blocked by `allow-skipping="false"` while the
  response is the default and by `validate-responses` while it is invalid. T3b and T3c.
- **`allow-comment`: carry only**: `sessionControl.allowComment`, a `comment` in the item state and
  a request to set it; the field is a host's or a plugin's. T3c.

From this plan (2026-10-30) or the QTI text, not asked again:

- **Not a controller or a mixin**: the table and the rules are pure functions in `delivery` that
  `test-navigation` calls (`.claude/rules/lit.md`).
- **`allow-skipping` and `validate-responses` are separate rules** (implementation guide
  §4.4.2.6–7): today `allow-skipping="false"` also refuses an invalid response; from T3c only
  `validate-responses` does. A behaviour change for hosts, with host-migration entries.

Chosen in T3a, for the user's review:

- **`modalFeedback` is a lifecycle state.** The text of §2.2.1 names six states (`initial`,
  `interacting`, `suspended`, `closed`, `review`, `solution`); modal feedback is shown "directly
  following response processing" (§2.6), and this plan's reading of Figure 2.1 (2026-10-30) has it as
  a state; the figure itself was not checked in T3a (the spec tools give its text only).
  Kept apart from `interacting` so a resumed session knows the candidate was reading feedback, and
  `delivery-state.md`'s `lifecycle` lists seven states.

Chosen in T3b1, for the user's review:

- **Until T3d, the lifecycle state lives in `test-navigation`**: a map per item instance, changed
  only through `transition`, and seeded on a restore by the version 1 rule below. A pure derivation
  cannot tell `modalFeedback`, `review` or `solution` apart from `closed`. T3d gives
  `DeliveryState` the fields and the version 1 derivation; the map moves into it when `qti-test`
  runs on a live `DeliveryState` (T8, which retires `testContext`), without changing its rules.
- **The answers come from the state, not from the counters**: `done` is `closed`, `review` or
  `solution`, and the item lock follows `done` (corrected in T3b2a: "not `interactive`" would lock
  the items of a section on screen that never began an attempt). So a completed adaptive item is
  locked like any other closed item, where today the lock skips adaptive items. A change for hosts,
  with entries in T3b2b.
- **Next in a linear individual part is refused only while the responses may not be submitted**
  (`maySubmit`: `allow-skipping` and, from T3c, `validate-responses`), not until the item is
  "done".
- **In `review`, an adaptive item with `allow-review` shows its feedback** whatever `show-feedback`
  says (§7.19, `allow-review`: "the setting of show-feedback should be ignored for adaptive items
  when allow-review is 'true'").

Chosen in T3b2a, for the user's review:

- **How the map moves** (`followItemSession`, `endItemAttempt` in `delivery`, with vectors): at
  every update an item on screen begins its attempt or resumes, one taken off screen is suspended,
  one a linear part has passed is closed; an ended attempt goes through `endAttempt`. "On screen"
  is an item rendered in its ref. Each session keeps the attempts it was last seen with, and a
  different count (a restored or assigned state) seeds it again, so a host that assigns
  `testContext` after load is followed.
- **An auto-scored change is not an ended attempt**: its count is taken, its state stays. (T3b2b:
  with `auto-score-items` no ended attempt moves a session, the button's included.)
- **`modalFeedback`, `review` and `solution` are not entered yet**: nothing reports modal feedback to
  the navigation, so its guard is false at runtime, and the corrections overlay shows the correct
  responses in `closed` without entering `solution` (T3b2b). T3d must not assume a stored state
  holds any of the three.
- **A session is seeded again when its item turns out adaptive** (T3b2b): the item facts can arrive
  after the first update, and a session seeded as non-adaptive would keep a wrong state.

## A version 1 state

A stored version 1 `QtiTestState` has no `lifecycle`. It is derived per item from what it has
(`seedItemLifecycle`, shipped in T3b2a and used for every session the map has not seen):

- no attempts left (`hasAttemptsLeft`: a non-adaptive item that reached `max-attempts` above 0, an
  adaptive one with `completionStatus` `completed`) → `closed`;
- an item before the current one in a linear part → `closed`, answered or not;
- an item on screen → `interacting`;
- `numAttempts` 0 → `initial`; any other → `suspended`.

`closed` follows the attempts, never optimality. `stored-states.spec.ts` keeps passing.

`numAttempts`: QTI counts an attempt when it begins (info model §2.2.1, "begin attempt"); our items
count it when response processing ends it (`processResponse`). The guards answer the same at every
decision point either way, but a state stored mid-attempt differs by one. T3d keeps the items' count
(ended attempts) in `DeliveryState.numAttempts`, as version 1 states hold it, and says so; moving to
QTI's count is a change of the items, outside T3.

## Steps

Each step is one PR into `next`.

- [x] **T3a** The item session machine: the transition table, its guards from session control, the
      item facts and submission mode, the exhaustive transition spec and JSON vectors, all in
      `@qti-components/delivery`. Runs alone, before anything reads it; each item's state reaches
      `computedContext` in T3b and the persisted state in T3d.
- [x] **T3b1** The rules module: `itemRules` (per item: `attemptsLeft`, `attemptsUsed`,
      `interactive`, `done`, `mayEndAttempt`, `maySubmit`, `maySkip`, `mayShowFeedback`,
      `mayBeginReview`, `mayBeginSolution`) and `navigationRules` (`mayGoNext`, `mayGoPrevious`), pure, in
      `@qti-components/delivery`, with JSON vectors written from the QTI text (info model §7.19), not
      from today's components. Nothing reads it yet. It already keeps `allow-skipping` and
      `validate-responses` apart; T3c makes that take effect.
- [x] **T3b2a** The machine runs: `test-navigation` keeps each item session's state through the
      table (`followItemSession`, `endItemAttempt`, seeded by `seedItemLifecycle`), and every
      computed item carries `lifecycle` and `rules`. No reader changes; `done` and the lock keep
      their old rules.
- [x] **T3b2b** The readers switch: `test-next`, `test-prev`, `test-end-attempt`, `qti-feedback`,
      the corrections overlay and the item lock read `rules` (and `navigationRules`) instead of
      deriving their own; Next in a linear individual part, from any caller, ends an attempt not
      ended (none yet, or the responses changed since) and closes the item. The navigation mixin's
      "linear: only the next item" check still reads the DOM; moving it onto `navigationRules` is
      left for T7, which owns the part boundaries.
      `qti-base` and `qti-corrections` do not depend on `delivery`, so they read `computedContext`.
      Changes for hosts, each with entries: `done` means closed (an item with `max-attempts="0"` is
      no longer done after one optimal attempt); a completed adaptive item is locked; the solution
      no longer shows after a correct first attempt with attempts left; `mayEndAttempt` is false in
      a simultaneous part, but `test-end-attempt` there keeps working until T6 (decided
      2026-11-28, `host-api.md`). With `auto-score-items` no ended attempt moves a session (the count
      is not the candidate's): the state stays `interacting`, `attemptsLeft` follows the count, and
      nothing is locked. `allow-skipping="false"` stops refusing an invalid answer here, since the
      readers read `maySubmit`.

- [x] **T3c** `allow-comment`, and `validate-responses` end to end: the rules and the readers have
      it since T3b2b (End Attempt and Next wait while a response is invalid, a refused Next says
      `reason: 'validate-responses'`); T3c adds a story per attribute and the comment as decided
      above: `qc-test-update-comment`, `QtiTestStateItem.comment`, the computed item's `comment` and
      `rules.mayComment` (names chosen 2026-11-30).

- [x] **T3d** `lifecycle`, `numAttempts` and `completionStatus` in `DeliveryState` (with
      `parseDeliveryState` and the state vectors); a version 1 state derives `lifecycle` as above;
      the `can*` flags derived, never stored. `createDeliveryState` starts every item `initial`,
      with no attempts and `not_attempted`; `deliveryStateFromQtiTestState` takes the test model to
      derive each item's state (`seedItemLifecycle`). The version stays 1: nothing stores a
      `DeliveryState` yet (0.x).

Order: T3a, T3b1, T3b2a, T3b2b, then T3c, then T3d.

## Done when

- Every item session is in exactly one lifecycle state, and only the table's transitions happen.
- Every reader of attempts, skipping, feedback or linear navigation reads the rules module.
- All seven session-control attributes have an effect, each asserted by a story or spec.
- The attempts-used and end-attempt specs and the linear, sequencing, adaptive and feedback stories
  pass.
