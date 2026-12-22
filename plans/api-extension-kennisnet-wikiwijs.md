# Extending the host API for Kennisnet: what qti-player's Wikiwijs examples keep themselves

Written 2026-12-17, from the comparison of qti-player's two Wikiwijs examples with the official
Wikiwijs Toetsen players. Slot: 10.x (additions; nothing breaks). Rows in
[ROADMAP.md](ROADMAP.md) → "Host requests and gaps judged 10.x".

## Why

The Wikiwijs examples (`examples/wikiwijs-formative`, `examples/wikiwijs-summative` in qti-player)
keep their own copy of facts the library already has, hand them back through `itemData` and save
them in sessionStorage next to `test.state`. Two stores can drift apart: a host that restores only
one shows a wrong screen. Every host that builds a formative or summative flow writes the same
bookkeeping again.

| Page flag (qti-player) | What it means                             | Who knows it                                     |
| ---------------------- | ----------------------------------------- | ------------------------------------------------ |
| `item.data.dirty`      | the answer changed since the last check   | the library (`#changed` in `test-navigation`)    |
| `item.data.graded`     | a hand-scored outcome was set             | the library (`setOutcomes`)                      |
| `item.data.human`      | `SCORE` is `external-scored="human"`      | the library (`externalScored`, not in the stamp) |
| `item.data.seen`       | the candidate reached the item            | mostly the library (session state)               |
| `finished`, started    | handed in and graded; past the Start page | only the host: QTI has no such moment            |
| result sum in template | the test's total score and percentage     | QTI outcome processing (`getOutcome()`)          |

## The four additions

1. **Changed since the last check** (`StampItem`): already a row (roadmap 5 phase 20); add that it
   is exposed on the stamp item, not only on the computed item.
2. **A hand-scored outcome was set** (`StampItem`): already a row. QTI starts a numeric outcome at
   0 without a default (info model §4.5), so `score` cannot tell "not graded" from 0.
3. **`externalScored` on `StampItem`**: on the computed item today
   (host-api-decisions.md, 2026-11-27), outside the stamp contract.
4. **Test outcomes in the stamp**: `test.outcomes.<identifier>`. Today only `qti-test.getOutcome()`
   reads them, so a template cannot draw a score donut or print a total. Needs the outcomes in the
   computed context, then in `stampContextOf` (`packages/qti-extended/src/test-stamp/stamp-context.ts`).
   Together with `<test-feedback>` and `qti-printed-variable` (from next.77) a host builds a result
   page from the package's own outcome processing, as qti-player's classroomready does; the
   Wikiwijs package has none, so its pages add it with `qc-test-transform`.

Done, for each: a test that fails without it, a story, a `host-api.md` row (and its
`host-api-stories.spec.ts` entry), a changeset, and the matching flag removed from the qti-player
examples.

## Later: host state inside `test.state`

A field saved and restored with `state` and never read by the library, as `session.plugins` is for
our plugins. Only for what QTI does not know (finished grading, past the Start page). Not for scores
or rights: it comes from the browser, so a server never trusts it. Hosts still write no plugins
(host-api-decisions.md, 2026-12-10): a plugin is reusable UI, a host that only remembers something
needs a place to keep it. Decide once 1–4 are built and it is clear what is left to keep.

## Open

- The public name of `dirty`: the examples' name, not decided.
- `graded` (2026-12-22): kept by `qti-test` under that name and saved in `state`; see its row in
  [ROADMAP.md](ROADMAP.md) → "Also in 10.x".
- Outcome processing after a grade: `setOutcomes` on an item does not rerun the test's outcome
  processing; `submit()` does (from the declared defaults, so nothing counts twice). Document that
  a host calls `submit()` again, or rerun it on `setOutcomes`. Wikiwijs's second "Toets inleveren",
  after grading, fits the first.
