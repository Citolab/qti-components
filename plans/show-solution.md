# `show-solution`: the solution state as QTI defines it

Moved out of roadmap 5 phase 18 into 10.x on 2026-12-10, with the user. The decision is
[qti-decisions.md](qti-decisions.md) Q-56 and [host-api-decisions.md](host-api-decisions.md) → Decided, "The solution
state". This file holds what is left to build, and what was found while starting it. When it is
built, its decisions stay in those two files and this file is deleted.

## What QTI says

- Info model §7.19, `show-solution` on `qti-item-session-control`: "controls whether or not the
  system may provide the candidate with a way of entering the solution state", default false. It
  allows a way in; it shows nothing by itself.
- §2.2.1: in the solution state "the candidate's responses are temporarily replaced by the correct
  values supplied in the corresponding response declarations (or NULL if none was declared)".
- §2.3: the item body may be shown in the solution state, "in which case the correct values of the
  response variables must be visible and the associated interactions disabled".

## In 10.0

- `qti-test.showSolution(show, itemId?)` (#508): a closed item whose `show-solution` is true enters
  the solution state on request and leaves it with `showSolution(false)`; the state is the item
  session's, so it holds while the candidate goes to other items and back. Anything else is refused
  with a warning. `test-navigation` moves the session through `delivery`'s `showItemSolution`.
  Stories: `packages/qti-test/src/components/qti-test/stories/qti-test.solution.api.stories.ts`.
- **Nothing on screen changes yet** when an item enters the state: the interactions still show the
  candidate's response. The corrections package still shows its answer key by itself once a
  session with `show-solution` is closed, and still loses it when the candidate leaves the item and
  comes back (found in roadmap 5 phase 3). Both change in 10.x, below.

## Left, for 10.x

Each step starts with a story that fails. One PR per step, into `main` once 10.0 has shipped.
Changing what `show-solution` does towards QTI is a fix, not a break: a minor with host-migration
entries (ROADMAP.md → Releases, decided 2026-11-18).

- [ ] **The interactions show the solution.** Each interaction can display a value without
      changing its response or form value: in the solution state the declared correct response
      (none declared: empty), disabled; leaving the state shows the candidate's response again. One
      story per interaction, in its `.behavior` file; an interaction that cannot is a `Q-` entry and
      a "partial" row in the support matrix.
- [ ] **`<test-show-solution>`**: a control that enters and leaves the solution state, enabled only
      when the active item may enter it (`rules.mayBeginSolution` in the computed context), pressed
      while it is in it.
- [ ] **Corrections.** Nothing shows by itself on `show-solution` any more. Its `qti-test` and
      `qti-item` get `solution-display`: `replace` (the default, QTI's) or `overlay` (the answer key
      next to the candidate's response, today's look) for the solution state. Right/wrong marks come
      only from `showCandidateCorrection()`. The phase 3 bug goes with it; a story leaves the item
      and comes back in the solution state. The e2e conformance story "With show-solution, the
      correct response shows once my attempts are used"
      (`apps/e2e/src/stories/conformance/spec/session-control/session-control.stories.ts`) is
      rewritten for the state entered on request.
- [ ] **Host-migration entries** for CitoTestUit, Examenkompas, Kennisnet and Peilinglezen, whose
      "With `show-solution`, the correct response shows once the attempts are used" no longer
      holds: the solution shows on request; for the old look a host sets
      `solution-display="overlay"` and calls `showSolution(true)` when the item closes.
- [ ] **`<qti-item>.showSolution(show)`**, with roadmap 5 phase 8 (`<qti-item>` has the shape of
      `<qti-test>`): a standalone item has no item session control and no lifecycle to gate it
      today (decided 2026-12-10 with the user). Its story is a `todo` placeholder in
      `packages/qti-item/src/components/qti-item/stories/qti-item.solution.api.stories.ts`.
- [ ] **The state survives a restore**, or a `Q-` entry says it does not: a state restored or
      assigned from `QtiTestState` seeds every item session again, and seeding never gives
      `solution`, because a version 1 state cannot hold it. It comes with the lifecycle in
      `DeliveryState` (roadmap 1 T3d / T8d2).

## Found while starting the first step (2026-12-10)

Two ways for an interaction to show the correct response without touching the candidate's:

- **Show it in place.** The interactions already show a response set from outside without
  publishing it (the slider: "Only the candidate's input is published"; a host restoring state does
  the same). The base `Interaction` could keep the candidate's response, show the correct one while
  in the state, and put the candidate's back on leaving. Open: each interaction's setter must then
  leave the form value alone, or the base must reset it, and that is checked per interaction.
- **Show a copy.** The corrections package already builds an inert copy of an interaction holding
  the correct response (`toggleFullCorrectResponse` in
  `packages/qti-corrections/src/mixins/correct-response.mixin.ts`), placed after the original. A core
  copy shown in place of the hidden original would work for every interaction at once, but moves
  that code into the core and needs care for inline interactions, drag banks and PCIs.

Not chosen yet; decide with the user before the first step, with a recommendation (the
mixin-or-controller rule in `.claude/rules/lit.md` applies if it becomes shared behaviour). Also
open (Q-56, "Open in QTI"): how an interaction shows a correct response it could not hold as a
response, such as more values than `max-choices`.
