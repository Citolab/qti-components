# Navigation mode, submission mode and adaptive items: decision matrix

Status: drafted 2026-12-04 for review. The rows restate decisions already in `host-api.md` and
`roadmap-qti-navigation.md` (T3, T6, T8); the one open point is marked. QTI's references are from the
info model (info) and implementation guide (impl). "to verify" means not yet checked against the spec.

## What the two modes mean

- **navigation-mode** (`linear` or `nonlinear`, on a test part): whether the candidate may move
  between items freely. It changes navigation only, not scoring.
- **submission-mode** (`individual` or `simultaneous`, on a test part): when an item's attempt ends
  and when responses are scored. The two are independent in QTI (to verify, info §2.8.2).
- **End attempt inline**: an individual part ends each item's attempt when the candidate presses Next
  or End attempt, and runs response processing then. A simultaneous part ends no attempt until the
  part is submitted; each opened item's one attempt counts then.
- **Adaptive item**: session control by `completionStatus` and attempt loops (impl §4.4.2.1). QTI
  forbids it in a simultaneous part (info §5.159).

## Matrix

| #   | navigation-mode | submission-mode | item                         | When an attempt ends                                                 | Response processing                                      | Feedback and lock                          | Status                                              | Source                        |
| --- | --------------- | --------------- | ---------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------ | --------------------------------------------------- | ----------------------------- |
| 1   | linear          | individual      | non-adaptive                 | Next or End attempt (Q-9)                                            | on attempt end                                           | per `show-feedback`; closed items locked   | built (T3)                                          | host-api-decisions.md → Decided; Q-9    |
| 2   | nonlinear       | individual      | non-adaptive                 | Next or End attempt, any order                                       | on attempt end                                           | as row 1                                   | built (T3, T8)                                      | roadmap-qti-navigation T3, T8 |
| 3   | linear          | individual      | adaptive                     | when `completionStatus` is reached or `max-attempts` runs out (Q-10) | on attempt end; the loop runs                            | as row 1                                   | built (T3b2b)                                       | Q-10; impl §4.4.2.1           |
| 4   | nonlinear       | individual      | adaptive                     | as row 3, any order                                                  | as row 3                                                 | as row 1                                   | to verify with a spec story                         | impl §4.4.2.1 (to verify)     |
| 5   | linear          | simultaneous    | non-adaptive                 | at part submission only                                              | in the background on each change; outcomes at submission | no feedback before submission (paper exam) | to verify whether QTI allows it; behaviour is row 6 | Q-3; info §2.8.2 (to verify)  |
| 6   | nonlinear       | simultaneous    | non-adaptive                 | at part submission (`submit()`)                                      | in the background on each change (Q-3)                   | none until submitted                       | built (T6)                                          | Q-3                           |
| 7   | any             | simultaneous    | adaptive                     | at part submission, as one attempt, no loop                          | once, in the background, as row 6                        | none until submitted                       | decided (Q-4); `qti-import` flags it                | Q-4; info §5.159              |
| 8   | any             | individual      | any, with `auto-score-items` | as row 1 or 2                                                        | as row 1 or 2; the option is not read                    | as row 1 or 2                              | deprecated (Q-25); removed in 11                    | Q-25, Q-39                    |

## Adaptive items

- In an individual part (rows 3, 4): the loop and `completionStatus` decide when an attempt stops.
  No other rule ends it (Q-10).
- In a simultaneous part (row 7): QTI forbids the combination (info §5.159). We run the item once, as
  one attempt, without the loop (Q-4). Deviation, documented. `qti-import` warns.
- An adaptive item in a nonlinear individual part (row 4) is not yet covered by a spec story. Add one
  before 10.0.

## Open

- **Row 5 (linear simultaneous):** does QTI allow it? If not, the engine should reject it on load as an
  invalid test (to verify, info §2.8.2 and the XSD).
- **Row 4:** spec story needed.

## `auto-score-items` (Q-39): is it still needed?

No. `auto-score-items` decided when processing happens: on submit for an individual part, at part end
for a simultaneous one (impl §4.1). Once an individual part ends attempts inline (row 1, built), the
attempt's end already runs response processing. A simultaneous part does not use it (row 6), since
processing is in the background. Nothing in the matrix needs it.

What still depends on it: CitoTestUit, EK and PL score in the browser through it (host-api.md, options
table). They must move to ending attempts (Next, End attempt) before it is removed in 11. Removing it
in 10.x would break those hosts, so it stays deprecated with a warning until 11. To confirm with the
user: the deprecation date, and whether the hosts' migration entries are written.

## Recorded also in

- [qti-decisions.md](qti-decisions.md) Q-3, Q-4, Q-9, Q-10, Q-25, Q-39.
- [host-api-decisions.md](host-api-decisions.md) → Decided (attempts, simultaneous part, options table).
- [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T3, T6, T8.
