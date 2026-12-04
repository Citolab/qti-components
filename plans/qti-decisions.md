# QTI decisions: where QTI is silent, ambiguous or not followed

Every behaviour we decided ourselves because QTI 3 does not settle it, and every known deviation
from QTI. It is the source for the public documentation of how this library reads QTI, so a reader
can see exactly where our behaviour is our own choice. `CLAUDE.md` → "Log every QTI behaviour
decision" makes adding an entry part of the change that makes the decision.

What belongs here:

- **Silent:** QTI says nothing (for example, what happens to a chip dropped on a full slot).
- **Ambiguous:** the XSD, the spec text and the conformance suite can be read more than one way,
  or disagree, and we picked a reading.
- **Deviation:** we knowingly do something other than QTI says, with the reason.

What does not: our own API that QTI does not cover at all (attributes, events, tokens, plugins).
That lives in `plans/host-api.md`. What a host must change lives in `plans/host-migration/*.md`.
A decision can appear there too; it is still logged here.

## Entry format

One section per decision, newest last, numbered `Q-<n>` and never renumbered.

```md
### Q-<n>: <short title>

- **Kind:** silent | ambiguous | deviation
- **Decided:** <yyyy-mm-dd>, <with whom, or the PR>
- **QTI:** <XSD fragment, spec section (info model, impl guide, vocabulary), suite criterion>
- **Open in QTI:** <what QTI leaves open or how the readings differ>
- **We do:** <the behaviour, precise enough to test>
- **Rejected:** <the alternatives, and why>
- **Recorded also in:** <host-api.md Decided, roadmap row, host file, test or story that proves it>
```

Status markers: an entry marked **Open** has no decision yet. A candidate marked **to confirm** was
registered by a side session and has not been confirmed by the user; the reading must be confirmed
before it is treated as settled. "to verify" in a QTI field means the reference has not been
checked against the spec yet.

## Decisions

### Q-1: Ordered response while a slot is empty

- **Kind:** ambiguous
- **Decided:** **Open** (moved to 10.0 on 2026-12-04, roadmap 5 phase 18). Until decided, the
  response stays as it is. Withdraws the 2026-11-12 decision (NULL while a gap is open, PR #359).
- **QTI:** impl. guide §3.2.10 (ordered response); info model §2.11.3.9 (the `ordered` operator
  never results in an empty container), §2.11.3.34 (empty containers and empty strings are NULL),
  §5.97 (order's `min-choices`, to verify).
- **Open in QTI:** an ordered response has no gaps, but a candidate can place a chip in slot 3 with
  slots 1 and 2 empty. QTI does not say how such a response is represented; `min-choices` decides
  validity, and only an empty container is NULL.
- **We do:** `getResponse` returns one string per slot, so an empty slot is `''`
  (`['', '', 'A']`), with free placement and gaps allowed. Story `Q15-L1-D6` asserts this.
- **Rejected (options under discussion):** (a) `[null, null, 'A']` as Amp-up does, a recorded
  deviation since an ordered container cannot hold NULL; (b) Amp-up's form stored, compacted only
  where the response leaves as QTI; (c) no gaps in the UI, as QTI.JS and TAO do, which reverses the
  2026-11-12 rejection. Compacting would lose positions in stored `['', '', 'A']` states.
- **Recorded also in:** [host-api.md](host-api.md) → Open decisions; [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) F-11
  (also touches the corrections package).

### Q-2: Order reads only `min-choices` and `max-choices`

- **Kind:** ambiguous
- **Decided:** 2026-11-18, user (roadmap 6 F-10); ships in 10.0 (roadmap 5 phase 18).
- **QTI:** info model §5.97 (order attributes `min-choices`, `max-choices`, to verify).
- **Open in QTI:** nothing; the non-QTI attributes are a local extension we used to read.
- **We do:** order reads `min-choices` and `max-choices` only, with no alias. With a subset, a chip
  left in the bank means "not part of the answer"; without one, every choice must be placed.
  Hand-authored items that put `min-associations` or `max-associations` on order need a
  host-migration entry.
- **Rejected:** keeping `min-associations` and `max-associations` as an alias (a non-QTI attribute
  reading kept alive).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) F-10;
  [host-api.md](host-api.md) → Decided ("Order reads only").

### Q-3: A simultaneous part is a paper exam; responses are processed in the background

- **Kind:** deviation
- **Decided:** 2026-12-01, user (roadmap 1 T6); first presentation 2026-12-03, user.
- **QTI:** info model §2.8.2 (simultaneous parts: response processing "cannot take place until the
  test part is complete", one attempt per item, no feedback during the test), §2.9 (outcome
  processing after the part's item-level processing), §4.6, impl. guide §4.1.
- **Open in QTI:** QTI describes the part's result only after submission; it does not say what a
  player may compute in between.
- **We do:** in a simultaneous part no attempt ends, nothing locks, and no feedback shows before
  the part is submitted (`rules.mayShowFeedback` false). Every response change runs the item's
  response processing in the background, and so does each item's first presentation, so an item
  left blank has the outcomes its processing gives with no answer, not only its defaults.
  Submitting the part (`submitTestPart`) sets each opened item's `numAttempts` to 1, closes its
  sessions, and then runs outcome processing. Deviation, documented: the background runs happen
  before the part is complete, which the candidate cannot see.
- **Rejected:** processing only at part end (CitoTestUit's items then show nothing until submit,
  and an opened item that is never changed keeps its default outcomes); processing on each change
  that ends an attempt (no attempts end in this model).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("A simultaneous part is a paper
  exam"); [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T6; PR #405.

### Q-4: An adaptive item in a simultaneous part runs once, without its loop

- **Kind:** deviation
- **Decided:** 2026-12-01 (roadmap 1 T6, user); in the 10.0 narrowing (PR #413, 2026-12-04, roadmap
  5 phase 18 "new step").
- **QTI:** info model §5.159 (adaptive items are not compatible with simultaneous parts; confirmed
  by the TestPart class text).
- **Open in QTI:** the spec forbids the combination; it does not say what a player does with an
  item that is there anyway.
- **We do:** the item runs as one attempt, without its adaptive loop. `qti-import` flags such
  items (its Q1 check). Deviation, documented.
- **Rejected:** refusing to load the test (stricter than the 10.0 scope, which is "what the
  day-one hosts need"); running the adaptive loop (no attempt-per-loop model exists in a paper exam).
- **Recorded also in:** PR #415 (candidate list, "a deviation"); [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T6
  "Found in T6"; `plans/qti-import.md` Q1.

### Q-5: An item's `duration` counts only while its session is interacting

- **Kind:** deviation
- **Decided:** 2026-12-01, user (roadmap 1 T5). Registered as a candidate in PR #415.
- **QTI:** info model §2.8.5 (time limits; test time "includes time spent in states where no item is
  being interacted", to verify for item time). Impl. guide §4.3 (time limits, same point).
- **Open in QTI:** what counts as time spent on an item versus on the test.
- **We do:** an item's `duration` counts only in state `interacting`: not in modal feedback,
  suspended, closed, review or solution. Test, part and section time stop while the test is
  closed. Deviation, documented: test-level time does not follow the impl. guide's wording on
  non-interacting states; the item's `duration` follows the interacting rule above. The built-in
  `duration` variables (response and outcome processing) are measured but read nowhere yet (T8).
- **Rejected:** counting all time while the item is on screen (feedback and suspension would count).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("What a time limit measures and
  ends"); PR #415 candidate list. A `spec/` story for the rule to be confirmed (to verify).

### Q-6: `min-time` is reported, never enforced

- **Kind:** ambiguous
- **Decided:** 2026-12-01, user (roadmap 1 T5). Registered as a candidate in PR #415.
- **QTI:** info model §2.8.5 and `qti-time-limits` `min-time` (to verify); impl. guide §4.3.
- **Open in QTI:** whether a minimum blocks the candidate or only describes the item.
- **We do:** `minTimeMet` is reported in `computedContext`; no button is refused. It applies to the
  test and to a part always, and to a section or item-ref in a linear part only.
- **Rejected:** blocking Next or Submit until `min-time` is met (no QTI text asks for it, and a
  candidate who has finished could be stuck).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("What a time limit measures and
  ends"); PR #415 candidate list.

### Q-7: `allow-late-submission` ends nothing; the time is marked late

- **Kind:** ambiguous
- **Decided:** 2026-12-01, user (roadmap 1 T5). Registered as a candidate in PR #415.
- **QTI:** `qti-time-limits` `allow-late-submission` (info model §2.8.5, to verify).
- **Open in QTI:** what happens to answers given after `max-time`.
- **We do:** with `allow-late-submission="true"` nothing ends at `max-time`; the scope is reported
  `expired` and `late`, for the host to decide.
- **Rejected:** ending the attempt at `max-time` even when late submission is allowed.
- **Recorded also in:** [host-api.md](host-api.md) → Decided; PR #415 candidate list.

### Q-8: Time-up in a simultaneous part submits the items under the limit

- **Kind:** ambiguous
- **Decided:** 2026-12-04, roadmap 1 T5 follow-up (us; PR #415 "decided by us").
- **QTI:** info model §2.8.2 (simultaneous part), §2.8.5 (time limits), §2.8.5 for what ends at
  time-up (to verify).
- **Open in QTI:** QTI does not say whether time-up in a simultaneous part submits, or what counts.
- **We do:** when a test or part limit runs out (or an item's limit in such a part), the items
  under it are submitted before they close, each opened item's one attempt counts
  (`submitTestPart`), and `qc-test-part-submitted` is sent. Time-up in a simultaneous part scores
  nothing on its own, since answers were scored as they changed. Outside simultaneous parts, time-up
  scores the item on screen as it stands and closes the sessions in scope; it does not submit the
  test, which is the host's call (`qc-test-time-up`).
- **Rejected:** scoring at time-up (answers are already scored); leaving the items open after the
  limit.
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("Time-up is an event");
  PR #415 candidate list.

### Q-9: Next in a linear individual part ends the attempt

- **Kind:** ambiguous
- **Decided:** 2026-11-27, roadmap 1 T3 (shipped in T3b2b).
- **QTI:** impl. guide §4.1 (Next closes the item), §4.4.2.6–7 (allow-skipping, validate-responses), both to verify.
- **Open in QTI:** whether Next ends an attempt the candidate has not ended, or just leaves the item.
- **We do:** on an item whose attempt the candidate has not ended, Next runs response processing,
  then closes the item. Skipping is Next with no response. A refused Next sends
  `qc-test-navigation-failed`.
- **Rejected:** leaving the item open after Next (the item would be reachable again with no
  attempt ended).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("Next in a linear individual part ends the attempt").

### Q-10: No "optimal" stop; attempts end by `max-attempts` or `completionStatus`

- **Kind:** ambiguous
- **Decided:** 2026-11-27, roadmap 1 T3 (shipped in T3b2b).
- **QTI:** impl. guide §4.4.2.1 (attempt limits for adaptive items, to verify); info model §2.8
  (session control).
- **Open in QTI:** whether an item that is optimal may stop accepting attempts.
- **We do:** attempts are limited by `max-attempts` (0 unlimited), or for an adaptive item by
  `completionStatus`, and nothing else. `test-end-attempt` stays enabled while attempts are left,
  even after an optimal attempt. `optimal` stays in `computedContext` as information only.
- **Rejected:** stopping at an optimal response (not in QTI's session control).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("Item session control follows QTI only").

### Q-11: Session control inherits per attribute

- **Kind:** ambiguous
- **Decided:** 2026-11-02, roadmap 1 T1a.
- **QTI:** impl. guide §4.4.2 (session control inheritance, to verify).
- **Open in QTI:** the inheritance is described per level; it does not say how a value set at one
  level combines with a value at another.
- **We do:** each attribute is taken from the nearest level that sets it, one attribute at a time;
  the resolved values are in `item.sessionControl`.
- **Rejected:** taking the whole session-control element from one level.
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("Session control inherits per attribute").

### Q-12: A subsection of a shuffled section stays a section

- **Kind:** ambiguous
- **Decided:** 2026-11-27, roadmap 1 T4 (PR #376).
- **QTI:** impl. guide §4.5.2 (ordering of sections; subsections and `keep-together`, to verify);
  info model `qti-assessment-section` `visible`, `keep-together`.
- **Open in QTI:** what happens to a subsection that is hidden and not kept together when its
  section is shuffled.
- **We do:** a subsection moves as one block and stays in the test, with its rubric blocks and
  session control. Only when it is both `visible="false"` and `keep-together="false"` do its
  children merge into the parent, carrying its `qti-item-session-control`. Shuffle on a
  subsection is ignored, as §4.5.2 asks of an extension the engine does not know.
- **Rejected:** lifting every subsection out of a shuffled section (the earlier behaviour).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("Section ordering follows QTI").

### Q-13: A section-ref is merged on load; a repeated item-ref identifier is rejected

- **Kind:** ambiguous
- **Decided:** 2026-11-27, roadmap 1 T1 (S9-L2-D1).
- **QTI:** info model §7.5 (section references: the facade treats a referenced section as a leaf
  for branching, to verify); §5.6 (item-ref identifiers are unique, to verify).
- **Open in QTI:** §7.5 allows one file to be referenced more than once, but §5.6 requires unique
  item-ref identifiers; the two do not say how to combine them.
- **We do:** `qtiTransformTest().load()` replaces each reference with the section it names, before
  ordering and the host transform. The merged section takes the reference's `identifier`. A merged
  test that repeats an item-ref identifier is rejected. A test given as a string keeps the reference,
  with a warning.
- **Rejected:** inventing identifiers for repeated item-refs.
- **Gap:** branch rules should treat a referenced section as a leaf (§7.5); nothing marks a merged
  section yet (T8b added `fromSectionRef`, to be checked).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("A `qti-assessment-section-ref` is included").

### Q-14: A `with-replacement` clone is its own item instance

- **Kind:** silent
- **Decided:** 2026-11-27, roadmap 1 T4 (PR #379).
- **QTI:** info model §7.47 (`Q01.2.SCORE` addresses the second instance of a multiply instantiated
  item); QTI does not name an instance in the rendered test.
- **Open in QTI:** how instances are identified in the rendered test.
- **We do:** the rendered test gets a copy of the item-ref with identifier `item-3#2` (the first
  selection keeps `item-3`). Navigation, state and `navItemRefId` use that id. `#` cannot occur in a
  QTI identifier, so no clone collides with an authored one. Lookups of `Q01.2.SCORE` map onto it
  (Q-15).
- **Rejected:** a new `qti-assessment-item-ref` element or a suffix that could be an authored
  identifier.
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("A `with-replacement` clone is its own
  item-ref"); `apps/e2e/src/tests/with-replacement-resume.spec.ts`.

### Q-15: A plain `Q01.SCORE` on a repeated item is NULL, with a warning

- **Kind:** ambiguous
- **Decided:** 2026-12-03, user (roadmap 1 T8 decision 4; host-api Decided).
- **QTI:** info model §7.47 (plain `Q01.SCORE` on a multiply instantiated item is the last submitted
  instance in a simultaneous part, "otherwise it is undefined"); `Q01.2.SCORE` reads the second
  instance (to verify the exact wording).
- **Open in QTI:** what an individual part returns for a plain lookup on a repeated item: §7.47
  says "undefined".
- **We do:** in every part, plain `Q01.SCORE` on an item with several instances resolves to NULL
  with a console warning, until T8d3 tracks submitted values. `Q01.2.SCORE` reads that instance; an
  instance is addressed as `ITEMREF#n`.
- **Rejected:** the first instance (guesses which one the author meant); an error (would stop
  processing).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("`Q01.2.SCORE` reads one instance");
  [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8 decision 4.

### Q-16: Unsubmitted responses are not visible to expressions; submitted values are

- **Kind:** ambiguous
- **Decided:** 2026-12-03, user (roadmap 1 T8 decision 6). Step T8d.
- **QTI:** info model §7.47 ("unsubmitted responses are not available during expression evaluation").
- **Open in QTI:** what "submitted" means in an individual part, where an attempt ends rather than
  the part being submitted.
- **We do:** `testContext`, `state` and navigation keep the current answers, so a resumed test keeps
  unsubmitted answers. Expressions see the submitted values, taken at each submission. A version 1
  state has none: an item with `numAttempts` above 0 gets its stored values as submitted.
- **Rejected:** expressions seeing the current answers (QTI says they are not available).
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8 decisions 6–8;
  [delivery-state.md](delivery-state.md) (the `submitted` key).

### Q-17: Test outcome processing runs after each ended attempt, before Next resolves

- **Kind:** ambiguous
- **Decided:** 2026-12-01, roadmap 1 T8 (T8a, answered by the user).
- **QTI:** info model §2.9 (test outcome processing "each time the candidate submits", per item or per
  group); impl. guide §4.5.3 (order after an attempt ends).
- **Open in QTI:** the two texts do not say how individual parts and submission interact; §4.5.3
  gives an order (response and outcome processing, then branch rules, pre-conditions, template
  processing).
- **We do:** in an individual part, test outcome processing runs after each ended attempt, before the
  next item resolves. In a simultaneous part, one call per part submission (Q-3).
- **Rejected:** running outcome processing once at the end of the test (branch rules and
  pre-conditions would read stale outcomes, impl. guide §4.5.3).
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8 (table row "Order on
  leaving an item").

### Q-18: A branch target made invalid only by selection or ordering is warned about and ignored

- **Kind:** ambiguous
- **Decided:** 2026-12-03, user (roadmap 1 T8b decision 3). Registered as a candidate in T8.
- **QTI:** info model §2.8.3.2 (an item or section target must be "in the same test-part that has not
  yet been presented"); impl. guide §4.5.3 (what happens when a target is not in the sequence: "not
  defined").
- **Open in QTI:** the impl. guide says nothing about a target that selection or ordering removed.
- **We do:** the rule is warned about on the console and ignored; navigation goes on as if the rule
  were absent.
- **Rejected:** stopping the test (see Q-19, which is for XML that breaks a "must").
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8 decision 3.

### Q-19: A test with a branch target that breaks a "must" stops loading

- **Kind:** ambiguous
- **Decided:** 2026-12-03, user (roadmap 1 T8b decision 3; `major`, shipped on `next`).
- **QTI:** info model §2.8.3.2 (backward targets, item or section targets in another part, no cycles;
  the "must" wording, to verify).
- **Open in QTI:** what a player does with a test that breaks the rule; QTI is silent on loading.
- **We do:** `qtiTransformTest` throws on a forbidden branch target (`sequencingErrors`), in `load`
  and `parse`. A spec asserts it.
- **Rejected:** loading the test and ignoring the rule (would hide an authoring error).
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8b (`major`).

### Q-20: A stored answer for an item the selection leaves out is dropped, with a warning

- **Kind:** silent
- **Decided:** 2026-11-27, roadmap 1 T4.
- **QTI:** info model §7.5 / selection (no text on restoring a stored state for an item a selection
  leaves out, to verify).
- **Open in QTI:** QTI does not say what happens to saved answers when a selection changes.
- **We do:** 9.x ignored `qti-selection` and showed every item, so a resumed 9.x state can hold
  answers for items the seeded selection now leaves out. They are not restored, the next state
  written leaves them out, and a console warning names them.
- **Rejected:** restoring them (the item is not in the candidate's test).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("Stored answers for items a selection
  leaves out are dropped").

### Q-21: Start-at stays in the candidate's current test part

- **Kind:** silent
- **Decided:** **to confirm**, registered 2026-12-04 by roadmap 5 phase 2 (side session).
- **QTI:** QTI does not define a `start-at` option; it is an option of the delivery. Info model §2.8.3
  (test-part boundaries, to verify).
- **Open in QTI:** what a delivery should do when a start point lies in a part the candidate is not in.
- **We do:** `start-at` stays in the candidate's current test part. In a linear part it is ignored
  unless it names the item the candidate may be on. With `navigate="section"` it opens the item's
  section.
- **Rejected:** moving the candidate to the named part (a part's boundary is a QTI rule, §2.8.3).
- **Recorded also in:** roadmap 5 phase 2 notes (`r5-p2-host-startup-survey.md` in the side-session
  notes folder); [host-api.md](host-api.md) (`navigate` and `start-at`, #328).

### Q-22: The scorer view shows the answer key

- **Kind:** silent
- **Decided:** **to confirm**, registered 2026-12-04 by roadmap 5 phase 3 (side session).
- **QTI:** QTI leaves the scorer's view open; no section describes it.
- **Open in QTI:** who sees the correct response, and when.
- **We do:** the scorer view shows the answer key (the correct responses).
- **Rejected:** hiding the answer key from the scorer (no QTI basis; not decided).
- **Recorded also in:** roadmap 5 phase 3 (corrections out of the core).

### Q-23: Time counts while the candidate session runs; a hidden page is the delivery's call

- **Kind:** silent
- **Decided:** 2026-12-03, user (roadmap 1 T5b). Delivery options `timing-save-interval` (default
  10 s) and `pause-when-hidden` (default off).
- **QTI:** info model §2.8.5 (time counts while the candidate session runs, to verify); QTI does not
  say whether a hidden page or the save rhythm counts.
- **Open in QTI:** the save interval and what a hidden tab means.
- **We do:** the clock keeps real time by default, so a switched tab keeps counting; `pause-when-hidden`
  stops it. The save rhythm is `timing-save-interval`; the clock is the browser's unless a host sets
  `clock`.
- **Rejected:** an attribute on `qti-time-limits` for these (that element is the author's and QTI's).
- **Recorded also in:** [host-api.md](host-api.md) → Decided ("The host decides how time is saved").

### Q-24: Items in the info-item category come from the author's `category`

- **Kind:** ambiguous
- **Decided:** 2026-11-30, roadmap 1 T2d; `info-item-category` kept, `qti-test` only.
- **QTI:** info model `qti-assessment-item-ref` `category` (the author's field); QTI does not say what
  an informational item is.
- **Open in QTI:** whether an item with no interactions is informational.
- **We do:** `<test-scoring-feedback>` shows `data-informational` for an item in the configured
  info-item category. No derivation from "no interactions".
- **Rejected:** a hard-coded `dep-informational` category, and deriving it from the lack of
  interactions.
- **Recorded also in:** [host-api.md](host-api.md) → Decided (options table, `info-item-category`).

### Q-25: Auto-scoring is deprecated, not kept for simultaneous parts

- **Kind:** deviation
- **Decided:** 2026-12-01, user (roadmap 1 T6); deprecated in 10.0, removed in 11.
- **QTI:** impl. guide §4.1 (individual part: process on submit; simultaneous part: once at part end).
- **Open in QTI:** nothing; QTI gives this rule.
- **We do:** `auto-score-items` still works on `test-navigation` with a warning, and in a simultaneous
  part it adds nothing: every response change is processed in the background (Q-3), and submitting
  the part ends the one attempt. Deviation, documented.
- **Rejected:** removing it in 10.0 (a break for hosts that use it, CTU, EK, PL).
- **Recorded also in:** [host-api.md](host-api.md) → Decided (options table, `auto-score-items`);
  roadmap 5 phase 6.

### Q-26: Validity is reported when an attempt ends or a part is submitted

- **Kind:** deviation
- **Decided:** 2026-12-01, roadmap 5 phase 5 (options table).
- **QTI:** impl. guide / info model: too few responses matters only on submit or end attempt; `validate-responses` blocks an invalid submit.
- **Open in QTI:** nothing.
- **We do:** `report-validity-after-scoring` is deprecated; on `qti-test` validity reports when an
  attempt ends or a part is submitted. The default flips from reporting nothing. Removed in 11.
- **Rejected:** keeping reporting on every change (not what QTI says).
- **Recorded also in:** [host-api.md](host-api.md) → Decided (options table).

### Q-27: `disable-at-max-choices` is off by default

- **Kind:** deviation
- **Decided:** 2026-12-01 (options table, roadmap 5 phase 5).
- **QTI:** the candidate may go over `max-choices` and gets `data-max-selections-message` (vocab §1.2,
  to verify section).
- **Open in QTI:** nothing; QTI describes the default behaviour.
- **We do:** the option is kept and off by default, so the candidate may go over `max-choices`, as
  QTI says. Setting it on disables the extra choices.
- **Recorded also in:** [host-api.md](host-api.md) → Decided (options table, `disable-at-max-choices`).

### Q-28: Inline choice prompt: `data-prompt` wins over the platform default

- **Kind:** ambiguous
- **Decided:** 2026-12-01 (options table, roadmap 5 phase 5).
- **QTI:** shared vocabulary §1.2.7.2 (the default prompt is "platform defaults", to verify).
- **Open in QTI:** what the platform default is.
- **We do:** `inline-choice-prompt` is the default prompt; the item's `data-prompt` wins over it.
- **Recorded also in:** [host-api.md](host-api.md) → Decided (options table).

### Q-29: Accessibility: a choice is activated on one named key phase

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (K6, amended the same day).
- **QTI:** none; QTI impl. guide §5.2.3 asks for keyboard operation but not the phase.
- **Open in QTI:** which key event activates a choice.
- **We do:** Enter on keydown and Space on keyup for buttons and for picking up chips. Choices follow
  the native radio and checkbox: Space toggles, arrows pick in a radio group, Enter does nothing.
- **Rejected:** keyup for both (today's behaviour; the drag starts on keydown).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) K6, D9.

### Q-30: Keyboard drag is a pick-up, move, place or cancel sequence; Tab cancels

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (K7).
- **QTI:** none (WCAG 2.5.7 names the alternative; QTI silent on keyboard drag).
- **Open in QTI:** the keyboard model for drag.
- **We do:** Space or Enter picks up, arrows cycle the targets, Space or Enter places, Escape cancels.
  Tab cancels the pick-up as Escape does; Tab does not place.
- **Rejected:** Tab placing (today's behaviour; it moves focus, so a placement by accident).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) K7, K4, D10.

### Q-31: Select-then-place, and a full single-capacity slot sends its occupant back

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (K8).
- **QTI:** none; QTI is silent on a full slot.
- **Open in QTI:** what happens to a chip dropped on a full single-capacity slot.
- **We do:** tap to pick and tap to place are added beside dragging. A chip placed on a full
  single-capacity slot sends the occupant back to the bank; a chip already in another slot still
  swaps. Drag and tap behave alike.
- **Rejected:** refusing a bank chip on a full slot, with a "slot full" message.
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) K8.

### Q-32: A text control keeps the platform's keys; only printable keys are stopped

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (K9).
- **QTI:** none (WCAG 2.1.1 only).
- **Open in QTI:** nothing.
- **We do:** a text control stops printable keys (letters, digits and punctuation without Ctrl, Alt or
  Meta) from propagating. Tab, Escape, Enter, arrows and modifier combinations propagate.
- **Rejected:** stopping no keys (hosts' single-key shortcuts fail) and keeping all keys stopped.
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) K9.

### Q-33: No native-control alternative for drag; a just-in-time message only

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (A3, "end of this cell").
- **QTI:** impl. guide §5.2.7.4 ("best practice", keyboard directions, to verify).
- **Open in QTI:** nothing binding; QTI recommends the directions support.
- **We do:** no native-control alternative (no menus, no up/down buttons) and no upfront
  instructions. A chip is picked up with a tap, Space or Enter; a tap on a slot, or arrows and
  Enter, puts it down; Escape or Tab cancels. The only instruction is a polite message on pick-up,
  from the message catalogue.
- **Rejected:** per-chip menus and buttons (a control on every chip; reordering becomes a form task).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) A3.

### Q-34: Accessible name: authored ARIA, else the prompt, else a generated name

- **Kind:** ambiguous
- **Decided:** 2026-11-12, roadmap 6 (R4, amended the same day).
- **QTI:** info model `ARIABase` (ARIA attributes); the `label` attribute is data for authoring
  systems (info model, to verify section).
- **Open in QTI:** how a block interaction without ARIA is named; QTI gives `qti-prompt` but no rule
  for the name.
- **We do:** a block interaction is named by authored ARIA (`aria-label`, `aria-labelledby`), else its
  `qti-prompt` (`aria-labelledby`), else a generated name from the message catalogue. The QTI `label`
  attribute is never used as a name.
- **Rejected:** `label` as the name (QTI says it is for authoring data).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) R4.

### Q-35: An inline interaction is named by its QTI hint, else a generated name

- **Kind:** ambiguous
- **Decided:** 2026-11-12, roadmap 6 (R6).
- **QTI:** info model §5.162 (text entry, `placeholder-text`, to verify); vocab §1.2 (inline choice
  `data-prompt`, to verify); impl. guide §5.2 (speech environments).
- **Open in QTI:** an inline interaction has no `qti-prompt`; the hints are the author's and differ by
  interaction type.
- **We do:** authored ARIA, else the QTI hint (`placeholder-text` on text entry, `data-prompt` on
  inline choice), else a generated name ("Answer 2 of 3"). The sentence around it is its description.
- **Rejected:** the sentence as name (too long for a name).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) R6.

### Q-36: Authored ARIA always wins over our own

- **Kind:** ambiguous
- **Decided:** 2026-11-12, roadmap 6 (R3).
- **QTI:** info model `ARIABase` (all 47 ARIA attributes allowed on every interaction).
- **Open in QTI:** what wins when the author and the player both set ARIA.
- **We do:** authored ARIA is passed through, not overwritten. Known cost, accepted: an authored
  `aria-checked` or `aria-valuenow` can hide the real answer from a screen reader.
- **Rejected:** overwriting authored ARIA with our own state.
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) R3.
