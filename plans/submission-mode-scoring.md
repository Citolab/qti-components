# Scoring that follows `submission-mode`

Roadmap 1, phase T6 (#299; was phase 7). Decisions go into [host-api.md](host-api.md); this file is deleted when
the phase ships.

## What QTI says

- In a simultaneous part "response processing cannot take place until the test part is complete", so
  each item session passes between `interacting` and `suspended` only; "the candidate can take one and
  only one attempt at each item and feedback cannot be seen during the test" (info model §2.8.2, impl.
  guide §4.1).
- Response processing takes place only "in direct response to a user action or in response to some
  expected event, such as the end of a test" (info model §4.6).
- Test outcome processing runs after the item-level response processing of the submission: per item
  in an individual part, per part in a simultaneous one (info model §2.9). That is T8's.
- `show-feedback` governs feedback "after the end of the last attempt" (§7.19); whether the candidate
  reviews after the test "is outside the scope of this specification" (§2.8.2).
- Adaptive items in a simultaneous part: "adaptive items are not compatible with the simultaneous
  mode" (info model §5.159, `qti-test-part` `submission-mode`; §2.8.2 and impl. guide §4.1 have the same
  paragraph without that sentence). The XSD allows the combination, since it cannot see across files.
  §7.19 limits only `allow-skipping` and `validate-responses` to individual mode.

## Decided (user, 2026-12-01): a simultaneous part is a paper exam

Chosen over processing at part end on hidden processing skeletons (decided earlier the same day, then
dropped as too heavy: a spike showed it works, but it needs skeletons, caching, fetching and hidden
rendering) and over processing on leave (an item answered just before the browser closes would come
back unscored after a restore).

1. The candidate can change any answer until the part is submitted.
2. No feedback shows until the part is submitted (`rules.mayShowFeedback` false); after it,
   `show-feedback` decides.
3. Every item has one attempt, ended when the part is submitted (`submitTestPart`): `numAttempts` 1,
   a non-adaptive item `completed`, every session `closed`. An item never opened is closed with
   `numAttempts` 0 and `not_attempted`. Nothing is processed again at submission.
4. Scores are worked out in the background: every response change in a simultaneous part runs the
   item's response processing without ending the attempt. The stored `numAttempts` stays 0 (processing
   sees 1, the attempt begun), `completionStatus` is not set to `completed`, the run is not an ended
   attempt, and an adaptive item's outcomes are reset first. So the state always holds responses with
   their outcomes, also after a restore. `qc-test-part-submitted` tells the host; a server may score
   the part itself.

Not supported inside a simultaneous part, documented (the `qti-import` checks are roadmap work, not T6):

- adaptive items: invalid per info model §5.159 ("not compatible with the simultaneous mode"); the
  `qti-import` checks flag them; the player does not reject them at runtime: they run as a single
  attempt, no loop;
- `qti-end-attempt-interaction` and `<test-end-attempt>`: disabled;
- printed outcome values (`qti-printed-variable`) show the background score as it is.

Deviations from QTI, documented: processing runs before the part is complete (§2.8.2, §4.6), though
nothing the candidate sees changes; printed outcome values above.

`auto-score-items`: built in for simultaneous parts, so hosts drop it there and nothing breaks.
Elsewhere roadmap 5 phase 5 decides it (deprecated in 10.0, removed in 11).

## Slices

1. `@qti-components/delivery`: `submitTestPart`, with JSON vectors (PR 1, committed 9326476a).
2. `delivery` rules (one attempt, no feedback in a simultaneous part) and `qti-test`: background
   scoring on change, part submission on `submit()` / `qc-test-submit`, `qc-test-part-submitted`, the
   lock, end attempts disabled in a simultaneous part, `<test-scoring-feedback>` reading
   `rules.mayShowFeedback`; host-migration entries; the `spec/` story; the docs section; T6 ticked.

T5 (part `timeUp`) and T7 (leaving a part) call the same part submission.

## Done when

- In a simultaneous part no attempt ends, nothing locks and no feedback shows before the part is
  submitted; after it, every opened item has its outcomes, one attempt and a closed session. A
  `spec/` story asserts both, and one restores mid-part and finds the scores.
