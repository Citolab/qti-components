# Interactions as plain form-associated custom elements

Planned for 10.x (decided 2026-12-12, user). Found while fixing a regression of #560 (PR #562): the
verdicts of an item shown again went at once, because a restore of its answer looked like a change.
This file holds the finding and the steps. When it is built, the decisions go to
[host-api.md](host-api.md) and this file is deleted.

## The gap

An answer has two owners. QTI gives the response variable to the item (`response-identifier` binds
an interaction to it); our interactions also own it, as `response` and as their form value. The two
are kept in sync in both directions:

- the candidate changes the answer, the interaction sends `qti-interaction-response`, the item
  writes its variable;
- the item publishes its variables in `itemContext`, and every interaction pulls its own value back
  (`#adoptResponse` in `packages/qti-base/src/abstract/interaction.ts`, since PR #228,
  2026-10-06, so the item would keep no list of its interactions).

Because the second step reads what the first wrote, the base class needs code that a form control
does not: `#lastResponse` (do not adopt your own answer back; read from the events, as `response`
has no common shape), `#seenResponse` (do not let a score or a timer rewrite the answer), a wait
for the first render (adoption is deferred until `hasUpdated`, which is the window a restored answer
arrives in) and `#seenDisabled` / `#seenReadonly`. The item still keeps `interactionElements` for
`validate()` and the deprecated `responses` setter, so "no list" holds only halfway.

Against the form-associated contract (WHATWG HTML, custom elements):

| Contract                                | Interactions today                                                                           |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| `formAssociated`, `attachInternals()`   | yes, on the base class                                                                       |
| `setFormValue(value, state)`            | 22 calls, never with `state`; the format differs (JSON, comma-joined, base64)                |
| `setValidity()`, `reportValidity()`     | yes, with our inline message                                                                 |
| `formResetCallback()`                   | yes                                                                                          |
| `formDisabledCallback()`                | no: `<fieldset disabled>` does not reach them; `disabled` comes through `itemContext`        |
| `formStateRestoreCallback(state, mode)` | no: a restore comes through `itemContext`                                                    |
| `input` / `change` events               | mostly not: a change is the custom `qti-interaction-response` (slider and PCI fire `change`) |
| one value                               | two: `value` (a string) and `response` (QTI-shaped, a getter shape per interaction)          |

What it costs: a write is a write. A native control tells a program's write (silent `value`) from
the candidate's (`input`, `change`), and a restore from both (`formStateRestoreCallback` with
`mode` `"restore"`). Ours cannot, so #560 watched `response` and cleared verdicts on a restore, and
PR #562 added one more flag (`adoptingFirstResponse`, `@internal`) to tell the first adopted answer
apart. Both depend on `response`, which `.claude/rules/interactions.md` says no new behaviour may.

## The target

One owner while rendered: the interaction, like a form control. The item behaves like a `<form>`:

- it writes its variable on the interaction's `change` (and `input` where a field types);
- it reads its interactions' values when it needs them (response processing, `state`), from the
  list it already keeps;
- it restores an answer once, synchronously, by setting the interaction's value: a silent write,
  so nothing downstream reads it as the candidate's change;
- `disabled` through `formDisabledCallback` as well as the item; `setFormValue(value, state)` with
  the interaction state (an order's gaps, a PCI's `getState()`), so `formStateRestoreCallback`
  restores it.

That removes the context loop, the echo bookkeeping and the first-render wait, and the verdict
clearing listens to `change` plus the host write paths instead of watching `response`.

## Steps

- [ ] Decide the form value per interaction family (choices, text, drag-drop, graphic, PCI, upload,
      slider): one serialisation each, written down here, with `response` derived from it.
- [ ] `input` / `change` from every interaction on the candidate's change; `qti-interaction-response`
      stays as internal plumbing until the item no longer needs it.
- [ ] The item restores by writing `value` on its registered interactions; `#adoptResponse` and its
      bookkeeping go. The timing stories of PR #228 (`qti-assessment-item.api.stories.ts`) keep
      passing.
- [ ] `formDisabledCallback`, `formStateRestoreCallback`, `setFormValue` with `state`.
- [ ] Verdict clearing (#560, PR #562) on `change` and the host write paths; `adoptingFirstResponse`
      goes; the regression stories "Regression/corrections #255" keep passing.
- [ ] A form story per family: inside a `<form>` and a `<fieldset disabled>`, `FormData` holds the
      value, reset and restore work.

## What stays for hosts

`response`, `disabled`, `readonly` and `name` on an interaction are host API ([host-api.md](host-api.md)
→ the CEM decision, 2026-12-08); `value`, `validate()`, `saveResponse()` and the events between our
elements are not. The steps keep those four as they are, so this is a 10.x change without a break.
A custom interaction that extends `Interaction` and overrides `response` is affected: it gets a
host-migration note when the steps land.
