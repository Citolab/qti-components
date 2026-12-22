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
That lives in `plans/host-api.md`, and its decisions in `plans/host-api-decisions.md`. What a host must change lives in `plans/host-migration/*.md`.
A decision can appear there too; it is still logged here.

## Entry format

One section per decision, newest last, numbered `Q-<n>` and never renumbered. A withdrawn entry
keeps its number and heading as `Q-<n>: (withdrawn: QTI decides, <ref>)`.

```md
### Q-<n>: <short title>

- **Kind:** silent | ambiguous | deviation
- **Decided:** <yyyy-mm-dd>, <with whom, or the PR>
- **QTI:** <XSD fragment, spec section (info model, impl guide, vocabulary), suite criterion>
- **Open in QTI:** <what QTI leaves open or how the readings differ>
- **We do:** <the behaviour, precise enough to test>
- **Rejected:** <the alternatives, and why>
- **Recorded also in:** <host-api-decisions.md Decided, roadmap row, host file, test or story that proves it>
- **Rows:** <deviation only: the support-matrix rows it makes partial, `qti-x` or `qti-x@attr`, comma-separated>
```

`Rows:` is read by the QTI support matrix generator (roadmap 5 phase 17,
[qti-support-matrix.md](archive/qti-support-matrix.md) decision 4): every row it names shows as `partial`
with a link to the entry. A `deviation` entry without it fails the matrix's drift spec once that
exists; the entries written before 2026-12-08 get the field in the generator's PR.

Status markers: an entry marked **Open** has no decision yet. A candidate marked **to confirm** was
registered by a side session, or is a reading the user has not yet confirmed; it must be confirmed
before it is treated as settled. "to verify" in a QTI field means the reference has not been
checked against the spec yet. Abbreviations: info = info model, impl = implementation guide,
vocab = shared vocabulary.

## Decisions

### Q-1: Ordered response: gaps are interaction state, the response is QTI's

- **Kind:** silent
- **Decided:** 2026-12-04, user (roadmap 5 phase 18; [host-api-decisions.md](host-api-decisions.md) → Open decisions). Withdraws
  the 2026-11-12 decision (NULL while a gap is open, PR #359).
- **QTI:** impl §3.2.10 (ordered response); info §2.11.3.9 (the `ordered` operator never results in
  an empty container); info §2.11.3.34 (an empty container and an empty string are both NULL); info
  §5.97 (order's `min-choices`).
- **Open in QTI:** nothing that decides this. QTI has no interaction state; the response form is QTI's
  (no gaps, `min-choices` decides validity).
- **We do:** the response, which `getResponse` returns and response processing sees, holds the placed
  identifiers in slot order with no gaps, as QTI says. The order keeps its slot positions, gaps
  included, as its interaction state (`interactionState` in `DeliveryState`, as a PCI keeps its own
  `getState()`). A restore reads the positions from that state. A 9.x state has no interaction state,
  so its positions are read from its stored response (`['', '', 'A']`), and 9.x states keep restoring
  with their gaps. Free placement stays.
- **Rejected:** `[null, null, 'A']` (an ordered container cannot hold NULL, so it is not QTI); no gaps
  in the UI (drops what the user wants); compacting the stored state (loses the positions a candidate
  left).
- **Change for hosts:** `getResponse` returns compacted arrays, so a host reading `['', '', 'A']` now
  reads `['A']`. That moves toward QTI, so it is a fix in 10.0 with host-migration entries (written
  2026-12-08 for all five hosts, read from source: the hosts' code was not surveyed). Story
  `Q15-L1-D6` changes with it.
- **Built:** 2026-12-08, roadmap 5 phase 18. The positions are a JSON array with `''` per open slot
  (`'["","","A"]'`), `null` when no slot is open before a placed choice; positions that do not hold
  the response's choices are ignored.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Open decisions (F-11); [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md)
  F-11; roadmap 5 phase 18 (F-11 step); the corrections package is affected (to check).

### Q-2: Order reads only `min-choices` and `max-choices`

- **Kind:** deviation
- **Decided:** 2026-11-18, user (roadmap 6 F-10); ships in 10.0 (roadmap 5 phase 18).
- **QTI:** info §5.97 names `min-choices` and `max-choices` for order.
- **Open in QTI:** impl §3.2.10's vocabulary uses `min-associations` and `max-associations`
  messages for order (to confirm with the user, since the vocabulary is the same spec).
- **We do:** until 10.0 order read the non-QTI names `min-associations` and `max-associations`
  (a deviation from info §5.97). From 10.0 it reads only `min-choices` and `max-choices`, with no
  alias. With a subset, a chip left in the bank means "not part of the answer"; without one, every
  choice must be placed. Hand-authored items that put the association attributes on order need a
  host-migration entry.
- **Rejected:** keeping `min-associations` and `max-associations` as an alias (a non-QTI attribute
  reading kept alive).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) F-10;
  [host-api-decisions.md](host-api-decisions.md) → Decided ("Order reads only").
- **Rows:** `qti-order-interaction@min-choices`, `qti-order-interaction@max-choices`

### Q-3: A simultaneous part is a paper exam; responses are processed in the background, results held

- **Kind:** deviation
- **Decided:** 2026-12-01, user (roadmap 1 T6); first presentation 2026-12-03, user; results held
  until the part is submitted 2026-12-08, user (roadmap 5 phase 18).
- **QTI:** info §2.8.2 (in a simultaneous part response processing "cannot take place until the
  qti-test-part is complete"; one attempt per item; no feedback during the test); impl §4.1; info §2.9
  (outcome processing after the part's item-level processing).
- **Open in QTI:** nothing on the candidate's view of the background runs; QTI puts response
  processing after completion.
- **We do:** in a simultaneous part no attempt ends, nothing locks, and no feedback shows before
  the part is submitted (`rules.mayShowFeedback` false). Every response change runs the item's
  response processing in the background, and so does each item's first presentation, so an item
  left blank has the outcomes its processing gives with no answer, not only its defaults. The
  outcomes of a background run are held, not published: the item's outcome variables, a
  `qti-printed-variable` and the test's outcomes keep their values until the part is submitted,
  and no `qc-item-outcomes-changed` is sent. The held outcomes are kept per item in the state
  (`pendingOutcomes`), so a resumed part still scores the items the candidate does not open
  again. Submitting the part (`submitTestPart`, or time-up) sets the held outcomes, each opened
  item's `numAttempts` to 1, closes its sessions, and then runs outcome processing. Deviation,
  documented, narrowed on 2026-12-08: response processing runs at the response change, not at
  part end, so an expression that reads the moment it runs (a `duration`) can differ from a run
  at submission. Nothing of a background run is visible before submission.
- **Rejected:** processing only at part end (an item's response processing runs on its rendered
  element, and at part end only the item on screen is rendered, so the others would need loading
  again; an opened item that is never changed would keep its default outcomes); processing on each change
  that ends an attempt (no attempts end in this model); publishing the background results as they
  come (the 2026-12-01 to 2026-12-08 behaviour: printed variables and test outcomes showed scores
  mid-part).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("A simultaneous part is a paper
  exam"); [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T6; PR #405;
  [delivery-state.md](delivery-state.md) (`pendingOutcomes`); story
  `conformance/spec/submission/simultaneous.stories.ts`.
- **Rows:** `qti-test-part@submission-mode`

### Q-4: An adaptive item in a simultaneous part runs once, without its loop

- **Kind:** deviation
- **Decided:** 2026-12-01 (roadmap 1 T6, user); in the 10.0 narrowing (PR #413, 2026-12-04, roadmap
  5 phase 18 "new step"); kept 2026-12-10, user (roadmap 5 phase 18), with `qti-import` warning
  about it (its I3, next to 10.0, not holding it up).
- **QTI:** info §5.159 (adaptive items are not compatible with simultaneous parts; confirmed by the
  TestPart class text).
- **Open in QTI:** the spec forbids the combination; it does not say what a player does with an
  item that is there anyway.
- **We do:** the item runs as one attempt, without its adaptive loop. `qti-import` flags such
  items (`behaviour.adaptive-in-simultaneous`, its I3). Deviation, documented.
- **Rejected:** refusing to load the test (stricter than the 10.0 scope, which is "what the
  day-one hosts need"; on 2026-12-10 a warning before delivery was chosen instead, which needs no
  new host API); showing an error in place of the item (also a new host-facing signal); running the adaptive loop (no attempt-per-loop model exists in a paper exam).
- **Recorded also in:** PR #415 (candidate list, "a deviation"); [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T6
  "Found in T6"; `plans/qti-import.md` Q1.
- **Rows:** `qti-assessment-item@adaptive`

### Q-5: An item's `duration` counts only while its session is interacting

- **Kind:** deviation
- **Decided:** 2026-12-01, user (roadmap 1 T5). Registered as a candidate in PR #415.
- **QTI:** info §2.2.2.2 defines an item's `duration` as session time minus suspended time, so
  modal feedback, closed, review and solution time all count in QTI. At test, part and section
  level, info §2.8.5 and impl §4.3 count time in states where no item is interacted.
- **Open in QTI:** nothing at item level; the test-level wording is clear. Deviation, with reasons
  below.
- **We do:** an item's `duration` counts only in state `interacting`: not in modal feedback,
  suspended, closed, review or solution. Test, part and section time stop while the test is closed.
  The built-in `duration` variables (response and outcome processing) are measured but read nowhere
  yet (T8).
- **Rejected:** counting all time while the item is on screen (feedback and suspension would count).
- **Confirmed 2026-12-04, user:** kept as a deviation, as written above.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("What a time limit measures and
  ends"); PR #415 candidate list. A `spec/` story for the rule to be confirmed (to verify).
- **Rows:** `qti-outcome-declaration`

### Q-6: `min-time` is reported, never enforced

- **Kind:** ambiguous
- **Decided:** 2026-12-01, user (roadmap 1 T5). Registered as a candidate in PR #415.
- **QTI:** info §2.8.5 and `qti-time-limits` `min-time` (to verify); impl §4.3 (silent on blocking).
- **Open in QTI:** whether a minimum blocks the candidate or only describes the item.
- **We do:** `minTimeMet` is reported in `computedContext`; no button is refused. It applies to the
  test and to a part always, and to a section or item-ref in a linear part only.
- **Rejected:** blocking Next or Submit until `min-time` is met (no QTI text asks for it, and a
  candidate who has finished could be stuck).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("What a time limit measures and
  ends"); PR #415 candidate list.

### Q-7: `allow-late-submission` ends nothing; the late time is reported

- **Kind:** silent
- **Decided:** 2026-12-01, user (roadmap 1 T5). Registered as a candidate in PR #415.
- **QTI:** info §7.40 and impl §4.3 say a late response "should still be accepted" when late
  submission is allowed, so QTI decides acceptance.
- **Open in QTI:** how a late response is reported to the host.
- **We do:** with `allow-late-submission="true"` nothing ends at `max-time` and late responses are
  accepted (QTI). Only the reporting is ours: the scope is reported `expired` and `late`, for the
  host to decide.
- **Rejected:** ending the attempt at `max-time` even when late submission is allowed.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided; PR #415 candidate list.

### Q-8: Time-up in a simultaneous part submits the items under the limit

- **Kind:** ambiguous
- **Decided:** 2026-12-04, roadmap 1 T5 follow-up (us; PR #415 "decided by us").
- **QTI:** info §2.8.2 (simultaneous part), §2.8.5 (time limits) and §7.40 are silent on what ends
  at time-up.
- **Open in QTI:** whether time-up in a simultaneous part submits, and what counts.
- **We do:** when a test or part limit runs out (or an item's limit in such a part), the items
  under it are submitted before they close, each opened item's one attempt counts
  (`submitTestPart`), and `qc-test-part-submitted` is sent. Time-up in a simultaneous part scores
  nothing on its own, since answers were scored as they changed. Outside simultaneous parts, time-up
  scores the item on screen as it stands and closes the sessions in scope; it does not submit the
  test, which is the host's call (`qc-test-time-up`). After a time-up submits items of a
  simultaneous part, the test's outcome processing runs (info §2.9, "each time the candidate
  submits"; roadmap 1 T8d3).
- **Rejected:** scoring at time-up (answers are already scored); leaving the items open after the
  limit.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("Time-up is an event");
  PR #415 candidate list; story `QTI behaviour/Simultaneous submission` → "When the part's time runs
  out, my answers count and the test is scored".

### Q-9: Next in a linear individual part ends the attempt

- **Kind:** ambiguous
- **Decided:** 2026-11-27, roadmap 1 T3 (shipped in T3b2b).
- **QTI:** info §2.8.2 and impl §4.1 (what Next does varies by nonlinear or linear part); impl
  §4.4.2.6–7 cover skipping and validation only.
- **Open in QTI:** whether Next ends an attempt the candidate has not ended, or just leaves the item.
- **We do:** on an item whose attempt the candidate has not ended, Next runs response processing,
  then closes the item. Skipping is Next with no response. A refused Next sends
  `qc-test-navigation-failed`.
- **Rejected:** leaving the item open after Next (the item would be reachable again with no
  attempt ended).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("Next in a linear individual part ends the attempt").

### Q-10: (withdrawn: QTI decides, impl §4.4.2.1)

- **Note:** attempts end by `max-attempts` (0 unlimited), or by `completionStatus` for adaptive
  items, as impl §4.4.2.1 says. No optimal stop; `optimal` stays in `computedContext` as
  information. Nothing to log.

### Q-11: Session control inherits per attribute

- **Kind:** ambiguous
- **Decided:** 2026-11-02, roadmap 1 T1a.
- **QTI:** impl §4.4.2 (a lower level's setting overrides a higher one, to verify).
- **Open in QTI:** impl §4.4.2 says the lower level overrides; it does not say whether inheritance
  is per attribute or for the whole element.
- **We do:** each attribute is taken from the nearest level that sets it, one attribute at a time;
  the resolved values are in `item.sessionControl`.
- **Rejected:** taking the whole session-control element from one level.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("Session control inherits per attribute").

### Q-12: A subsection of a shuffled section stays a section

- **Kind:** ambiguous
- **Decided:** 2026-11-27, roadmap 1 T4 (PR #376).
- **QTI:** impl §4.5.2 (ordering of sections; subsections and `keep-together`); info
  `qti-assessment-section` `visible`, `keep-together`.
- **Open in QTI:** what happens to a subsection that is hidden and not kept together when its
  section is shuffled. Whether a subsection's own `shuffle` applies: impl §4.5.2 says subsections
  "should be shuffled". Confirmed 2026-12-04, user: a subsection's own `shuffle` applies.
- **We do:** a subsection moves as one block and stays in the test, with its rubric blocks and
  session control. Only when it is both `visible="false"` and `keep-together="false"` do its
  children merge into the parent, carrying its `qti-item-session-control`. A `qti-ordering` with
  attributes or children other than `shuffle` is ignored, as §4.5.2 asks of an extension the engine
  does not know.
- **Rejected:** lifting every subsection out of a shuffled section (the earlier behaviour).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("Section ordering follows QTI").

### Q-13: A section-ref is merged on load; a repeated item-ref identifier is rejected

- **Kind:** ambiguous
- **Decided:** 2026-11-27, roadmap 1 T1 (S9-L2-D1).
- **QTI:** info §7.5 (section references; a referenced section is a leaf for branching, to verify);
  info §5.6 (item-ref identifiers are unique, to verify).
- **Open in QTI:** §7.5 allows one file to be referenced more than once, but §5.6 requires unique
  item-ref identifiers; the two do not say how to combine them.
- **We do:** `qtiTransformTest().load()` replaces each reference with the section it names, before
  ordering and the host transform. The merged section takes the reference's `identifier`. A merged
  test that repeats an item-ref identifier is rejected. A test given as a string keeps the reference,
  with a warning.
- **Rejected:** inventing identifiers for repeated item-refs.
- **Gap (open on `next`):** branch rules should treat a referenced section as a leaf (§7.5), and
  nothing marks a merged section yet. T8b adds `fromSectionRef`, built on a feature branch on
  2026-12-03 and not yet merged; check whether it has landed before the PR.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("A `qti-assessment-section-ref` is included").

### Q-14: A `with-replacement` clone is its own item instance

- **Kind:** silent
- **Decided:** 2026-11-27, roadmap 1 T4 (PR #379).
- **QTI:** info §7.47 (`Q01.2.SCORE` addresses the second instance of a multiply instantiated
  item); QTI does not name an instance in the rendered test.
- **Open in QTI:** how instances are identified in the rendered test.
- **We do:** the rendered test gets a copy of the item-ref with identifier `item-3#2` (the first
  selection keeps `item-3`). Navigation, state and `navItemRefId` use that id. `#` cannot occur in a
  QTI identifier, so no clone collides with an authored one. Lookups of `Q01.2.SCORE` map onto it
  (Q-15).
- **Rejected:** a new `qti-assessment-item-ref` element or a suffix that could be an authored
  identifier.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("A `with-replacement` clone is its own
  item-ref"); `apps/e2e/src/tests/with-replacement-resume.spec.ts`.

### Q-15: A plain `Q01.SCORE` on a repeated item in a simultaneous part is the last submitted instance

- **Kind:** ambiguous (a deviation until T8d3)
- **Decided:** 2026-12-03, user (roadmap 1 T8 decision 4; host-api Decided); resolved 2026-12-04
  in T8d3.
- **QTI:** info §7.47: plain `Q01.SCORE` on a multiply instantiated item in a simultaneous part is
  the last submitted instance.
- **Open in QTI:** which instance is "last" when the instances are submitted together, as a
  simultaneous part submits them.
- **We do:** in a simultaneous part, plain `Q01.SCORE` on an item with several instances reads the
  instance submitted last; instances submitted together (the part's submission, a time-up) go by
  the test's order, so the later one. NULL, without a warning, before any instance is submitted.
  `Q01.2.SCORE` reads the second instance; an instance is addressed as `ITEMREF#n`. Until T8d3 it
  was NULL with a warning, a deviation.
- **Rejected:** the first instance (guesses which one the author meant); an error (would stop
  processing); NULL for instances submitted together (QTI names a value).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("`Q01.2.SCORE` reads one instance",
  "Expressions read submitted responses"); [roadmap-qti-navigation.md](roadmap-qti-navigation.md)
  T8 decision 4; story `QTI behaviour/Selection with replacement` → "Simultaneous plain lookup
  reads the last instance".

### Q-16: Unsubmitted responses are not visible to expressions; submitted values are

- **Kind:** ambiguous
- **Decided:** 2026-12-03, user (roadmap 1 T8 decision 6); 2026-12-04, user (responses only;
  built in T8d3).
- **QTI:** info §7.47 ("unsubmitted responses are not available during expression evaluation").
- **Open in QTI:** what "submitted" means in an individual part, where an attempt ends rather than
  the part being submitted; whether outcomes and template values are held back too; what a resumed
  session counts as submitted.
- **We do:** `testContext`, `state` and navigation keep the current answers, so a resumed test keeps
  unsubmitted answers. Expressions in the test read each item's response variables as last
  submitted, NULL before the first submission. Submitted: an ended attempt in an individual part
  (end attempt, Next in a linear part), the part's submission in a
  simultaneous one (`submit()`, a time-up). Responses only: outcome and template values, the test
  outcomes and the built-in `numAttempts` and `duration` are read as they are (a simultaneous
  part's background scores included). A version 1 state has none: an item with `numAttempts` above
  0 gets its stored values as submitted. Known gap: a stored variable without `type` is known as a
  response only once its item reports its values, so until that item is shown, expressions read
  such a variable of an unsubmitted item as it is stored.
- **Rejected:** expressions seeing the current answers (QTI says they are not available); holding
  back outcomes and template values too (§7.47 names responses; outcomes change only through
  processing).
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8 decisions 6–8;
  [delivery-state.md](delivery-state.md) (the `submitted` key); story `QTI behaviour/Selection with
replacement` → "Outcome processing reads each instance"; `apps/e2e/src/tests/submitted-values.spec.ts`.

### Q-17: (withdrawn: QTI decides, info §2.9 and impl §4.5.3)

- **Note:** test outcome processing runs "each time the candidate submits" (info §2.9), and impl
  §4.5.3 gives the order after an attempt ends. Nothing to log.

### Q-18: A branch target made invalid only by selection or ordering is warned about and ignored

- **Kind:** silent
- **Decided:** 2026-12-03, user (roadmap 1 T8b decision 3). Registered as a candidate in T8.
- **QTI:** info §2.8.3.2 (an item or section target must be "in the same test-part that has not
  yet been presented"); impl §4.5.3 says "not defined" when a target is removed by selection or
  ordering.
- **Open in QTI:** nothing; QTI leaves the case undefined.
- **We do:** the rule is warned about on the console and ignored; navigation goes on as if the rule
  were absent.
- **Rejected:** stopping the test (see Q-19, which is for XML that breaks a "must").
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8 decision 3.

### Q-19: A test with a branch target that breaks a "must" stops loading

- **Kind:** ambiguous
- **Decided:** 2026-12-03, user (roadmap 1 T8b decision 3; `major`, shipped on `next`).
- **QTI:** info §2.8.3.2 (backward targets, item or section targets in another part, no cycles;
  the "must" wording, to verify).
- **Open in QTI:** what a player does with a test that breaks the rule; QTI is silent on loading.
- **We do:** `qtiTransformTest` throws on a forbidden branch target (`sequencingErrors`), in `load`
  and `parse`. A spec asserts it.
- **Rejected:** loading the test and ignoring the rule (would hide an authoring error).
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8b (`major`).

### Q-20: A stored answer for an item the selection leaves out is dropped, with a warning

- **Kind:** silent
- **Decided:** 2026-11-27, roadmap 1 T4.
- **QTI:** impl §4.5.1 (selection) and info §5.129 (`qti-selection`) do not say what happens to
  saved answers when a selection changes.
- **Open in QTI:** what happens to saved answers when a selection changes.
- **We do:** 9.x ignored `qti-selection` and showed every item, so a resumed 9.x state can hold
  answers for items the seeded selection now leaves out. They are not restored, the next state
  written leaves them out, and a console warning names them.
- **Rejected:** restoring them (the item is not in the candidate's test).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("Stored answers for items a selection
  leaves out are dropped").

### Q-21: Start-at stays in the candidate's current test part

- **Kind:** ambiguous
- **Decided:** 2026-12-04, roadmap 5 phase 2 (side session); confirmed 2026-12-04, user.
- **QTI:** `start-at` is not a QTI option; it is the delivery's. Impl §4.5.3 says test-part branch
  targets go to "later" parts, while info §2.8.3.2 says "another" test part. The sources disagree;
  the user confirmed the reading in "We do".
- **Open in QTI:** what a delivery should do when a start point lies in a part the candidate is not in.
- **We do:** `start-at` stays in the candidate's current test part. In a linear part it is ignored
  unless it names the item the candidate may be on. With `navigate="section"` it opens the item's
  section.
- **Rejected:** moving the candidate to the named part (the part boundary is a QTI rule, info §2.8.3).
- **Recorded also in:** roadmap 5 phase 2 notes (`r5-p2-host-startup-survey.md` in the side-session
  notes folder); [host-api.md](host-api.md) (`navigate` and `start-at`, #328).

### Q-22: The scorer view shows the answer key

- **Kind:** silent
- **Decided:** 2026-12-04, roadmap 5 phase 3 (side session); confirmed 2026-12-04, user.
- **QTI:** info §5.159 (the test-part child list) gives a rubric view with actor scorer. Answer-key
  visibility is not described anywhere in QTI.
- **Open in QTI:** who sees the correct response, and when.
- **We do:** the scorer view shows the answer key (the correct responses).
- **Rejected:** hiding the answer key from the scorer (no QTI basis; not decided).
- **Recorded also in:** roadmap 5 phase 3 (corrections out of the core).

### Q-23: A hidden page's time is the delivery's call

- **Kind:** silent
- **Decided:** 2026-12-03, user (roadmap 1 T5b). Delivery options `timing-save-interval` (default
  10 s) and `pause-when-hidden` (default off).
- **QTI:** info §2.8.5 and impl §4.3 describe time limits. Neither says whether a hidden page or the
  save rhythm counts.
- **Open in QTI:** the save interval and what a hidden tab means.
- **We do:** the clock keeps real time by default, so a switched tab keeps counting; `pause-when-hidden`
  stops it. The save rhythm is `timing-save-interval`; the clock is the browser's unless a host sets
  `clock`.
- **Rejected:** an attribute on `qti-time-limits` for these (that element is the author's and QTI's).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("The host decides how time is saved").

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
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided (options table, `info-item-category`).

### Q-25: Auto-scoring is removed, not kept for simultaneous parts

- **Kind:** decision (a deviation until 10.0)
- **Decided:** 2026-12-01, user (roadmap 1 T6); deprecated in the 10.0 prereleases, removed in 10.0
  (2026-12-18, roadmap 5 phase 26).
- **QTI:** impl §4.1 (individual part: process on submit; simultaneous part: processing "cannot take
  place until" the part is complete).
- **Open in QTI:** nothing; QTI gives this rule.
- **We do:** what QTI gives. `auto-score-items` is gone: an individual part processes on submit; in
  a simultaneous part every response change is processed in the background (Q-3) and submitting the
  part ends the one attempt. No deviation left.
- **Rejected:** keeping it until 11 with a warning (decided 2026-12-01, reversed 2026-12-18: 10.0
  ships without the 9.x names; CTU, EK and PL have migration entries).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided (options table, `auto-score-items`);
  roadmap 5 phase 6.

### Q-26: Validity is reported when an attempt ends, unless it closes the item

- **Kind:** silent
- **Decided:** 2026-12-01, roadmap 5 phase 5 (options table); changed 2026-12-22: an attempt that
  closes the item does not report.
- **QTI:** No QTI text says when validity is reported. Info §4.4.2.7 only blocks submit
  (`validate-responses`).
- **Open in QTI:** when validity is reported to the candidate.
- **We do:** `report-validity-after-scoring` is deprecated; on `qti-test` validity reports when an
  attempt ends or a part is submitted. The default flips from reporting nothing. Removed in 11.
  Built 2026-12-14: an attempt the candidate ends (End Attempt, Next in a linear individual part)
  reports; the deprecated key's `false` is honoured until 11 and keeps it back. A response change
  scored in the background and a time-up (the item closes, nothing is left to correct) report only
  with `true`, as before. A part handed in does not report yet: its items close at once, so a
  message would ask for a change nobody can make; open whether it should.
  Changed 2026-12-22: the item reports after the attempt is processed, and only when it is still
  open. An attempt that closes it (the last of `max-attempts`, or an adaptive item completed) shows
  no message, for the same reason, and a message from an earlier attempt goes away: a disabled
  interaction shows none, like a disabled form control. The attempt counts as before (QTI allows an
  invalid response when `validate-responses` is false).
- **Rejected:** keeping reporting on every change; ignoring `false` before 11 (the key is honoured
  until it is removed); not counting the last attempt when the response is invalid (that is
  `validate-responses="true"`, the author's choice).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided (options table);
  `test-navigation.validity-report.spec.ts`.

### Q-27: (withdrawn: QTI decides, vocab §1.2.1.8)

- **Note:** the candidate may go over `max-choices`, and the violation message is vocab §1.2.1.8, so
  the default matches QTI. The non-QTI option (`disable-at-max-choices`) stays in
  [host-api.md](host-api.md) only. Confirmed 2026-12-04, user, despite the vocabulary's "violation" wording.

### Q-28: Inline choice default prompt text when an item has no `data-prompt`

- **Kind:** silent
- **Decided:** 2026-12-01 (options table, roadmap 5 phase 5); changed 2026-12-18 (user, #611): the option is removed in 10.0.
- **QTI:** vocab §1.2.7.2 decides precedence: `data-prompt` first, else platform defaults.
- **Open in QTI:** the platform default text.
- **We do:** when an item has no `data-prompt`, the prompt is `select`. A host that wants another
  default sets `data-prompt` in `qc-item-transform`, where the item has none. Precedence is QTI's.
- **Rejected:** a host-wide option for the default (`inline-choice-prompt`, 2026-12-01 to
  2026-12-18): it was the one text with such an option, and an item attribute set as the item loads
  does the same through QTI's own route.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided (2026-12-18, and the options table); `qti-item.load.api.stories.ts` (TransformSetsTheInlineChoicePrompt), `qti-inline-choice-interaction.configcontext.stories.ts` (PromptIsNoDeliveryOption).

### Q-29: Accessibility: a choice is activated on one named key phase

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (K6, amended the same day).
- **QTI:** impl §5.2.3 asks for keyboard operation but not the key phase.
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
- **QTI:** impl §5.2.7.4 ("best practice", keyboard directions, to verify).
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
- **QTI:** ARIA attributes: info §2.13.3 (ARIABase). The `label` attribute is data for authoring
  systems (info, BasePromptInteraction; no section number found).
- **Open in QTI:** how a block interaction without ARIA is named; QTI gives `qti-prompt` but no rule
  for the name.
- **We do:** a block interaction is named by authored ARIA (`aria-label`, `aria-labelledby`), else its
  `qti-prompt` (`aria-labelledby`), else a generated name from the message catalogue. The QTI `label`
  attribute is never used as a name.
- **Rejected:** `label` as the name (QTI says it is for authoring data).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) R4.

### Q-35: An inline interaction's generated name when no QTI hint is set

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (R6).
- **QTI:** info §5.162 (text entry, `placeholder-text`, to verify); vocab §1.2 (inline choice
  `data-prompt`, to verify). For `placeholder-text`, engines "should use" it, so QTI decides the hint
  itself.
- **Open in QTI:** nothing on a generated name; the hint is QTI's.
- **We do:** authored ARIA, else the QTI hint (`placeholder-text` on text entry, `data-prompt` on
  inline choice), else a generated name ("Answer 2 of 3"). The sentence around it is its description.
- **Rejected:** the sentence as name (too long for a name).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) R6.

### Q-36: Authored ARIA always wins over our own

- **Kind:** ambiguous
- **Decided:** 2026-11-12, roadmap 6 (R3).
- **QTI:** info §2.13.3 (ARIABase: all 47 ARIA attributes allowed on every interaction).
- **Open in QTI:** what wins when the author and the player both set ARIA.
- **We do:** authored ARIA is passed through, not overwritten. Known cost, accepted: an authored
  `aria-checked` or `aria-valuenow` can hide the real answer from a screen reader.
- **Rejected:** overwriting authored ARIA with our own state.
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) R3.

### Q-37: A plain `Q01.SCORE` on a repeated item in an individual part is NULL (ambiguous)

- **Kind:** ambiguous
- **Decided:** 2026-12-03, user (roadmap 1 T8 decision 4; split from Q-15).
- **QTI:** info §7.47: plain `Q01.SCORE` on a multiply instantiated item is "undefined" in an
  individual part.
- **Open in QTI:** what an individual part returns for a plain lookup on a repeated item.
- **We do:** in an individual part, plain `Q01.SCORE` resolves to NULL with a console warning. A
  simultaneous part reads the last submitted instance (Q-15).
- **Rejected:** the first instance (guesses which one the author meant); an error (would stop
  processing).
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T8 decision 4.

### Q-38: `allow-review` is reported, not enforced (deviation until T7)

- **Kind:** deviation
- **Decided:** 2026-11-30, user (roadmap 1 T3).
- **QTI:** info §2.2.1 and impl §4.4.2.5 say "can not review" when `allow-review` is false.
- **Open in QTI:** nothing; QTI gives this rule.
- **We do:** `rules.mayBeginReview` says whether a closed item may be reviewed. What the candidate
  sees of a closed item with `allow-review="false"` is not enforced yet; a deviation until T7.
- **Rejected:** enforcing it now (T7 owns it).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("`allow-review` is reported");
  roadmap 5 phase 6.
- **Rows:** `qti-item-session-control@allow-review`

### Q-39: `auto-score-items` lifted the `max-attempts` limit (resolved)

- **Kind:** decision (a deviation until 10.0)
- **Decided:** undated in [host-api.md](host-api.md) (its attempts section). Recommended 2026-12-04
  (question from the user, **to confirm**): not needed once an individual part ends attempts inline,
  which it already does; see [navigation-submission-matrix.md](navigation-submission-matrix.md).
- **QTI:** impl §4.4.2.1 (`max-attempts` limits the attempts).
- **Open in QTI:** nothing; QTI gives the limit.
- **We do:** what QTI gives: `max-attempts` limits the attempts. `auto-score-items`, which lifted
  it, is removed in 10.0 (2026-12-18, roadmap 5 phase 26). No deviation left.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided (attempts, "A closed item is disabled").

### Q-40: Keyboard sequences for place, order and pair

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (D10 and D11).
- **QTI:** none; QTI is silent on keyboard sequences.
- **Open in QTI:** the keyboard model for place, order and pair interactions.
- **We do:** `place` and `order` share one keyboard sequence (K7 and K8; order's slots are targets
  like gaps). `associate` uses the place sequence; `graphic-associate` keeps pick-then-pick (first
  hotspot, second hotspot, Delete removes a line); `match` keeps its grid (arrows, Space toggles).
- **Rejected:** order's own arrows-move-one-position model (a second model to learn, specify and test).
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) D10, D11.

### Q-41: Focus follows the chip

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (F2).
- **QTI:** none (WCAG 2.4.3 only).
- **Open in QTI:** where focus goes after a placement, return or removal.
- **We do:** after a place, focus stays on the chip in its target; after a return or removal, it goes to
  the chip in the bank or the control.
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) F2.

### Q-42: Announcement politeness

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (A1 and A2).
- **QTI:** none (WCAG 4.1.3 only).
- **Open in QTI:** how announcements are politely or assertively announced.
- **We do:** routine events are polite (`role="status"`); validation errors and refused actions are
  assertive (`role="alert"`). Each interaction has a per-interaction `role="alert"` region that stays in
  the tree and is empty when there is no message.
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) A1, A2.

### Q-43: Tap or drag threshold (to be decided in S3)

- **Kind:** silent
- **Decided:** **Open** (roadmap 6 S3).
- **QTI:** none.
- **Open in QTI:** how a tap is told apart from the start of a drag.
- **We do:** no decision yet; the drag code's pointer path decides in S3.
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) K8.

### Q-44: PCI frame name and role

- **Kind:** silent
- **Decided:** 2026-11-12, roadmap 6 (C1 and C2).
- **QTI:** none (WCAG 4.1.2, 2.4.1 only).
- **Open in QTI:** how the PCI frame is named and what role it has.
- **We do:** the PCI frame is named uniquely from the item (authored ARIA, else its prompt, else a
  generated "Interactive question N") by one attribute (`title`); the inner document `<title>` and
  `lang` match. The frame drops `role="application"`, so the native frame role remains.
- **Recorded also in:** [roadmap-behaviour-spec.md](roadmap-behaviour-spec.md) C1, C2.

### Q-45: Inline choice auto-sizing is on by default

- **Kind:** silent
- **Decided:** 2026-12-01 (options table, roadmap 5 phase 5).
- **QTI:** vocab §1.2.7.1 (`qti-input-width-*` sets the width and wins over the default).
- **Open in QTI:** the default width when no width class is set.
- **We do:** `inline-choice-autosize` is on by default; a `qti-input-width-*` class wins over it.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided (options table).

### Q-46: Choice reordering is on by default

- **Kind:** silent
- **Decided:** 2026-12-01 (options table, roadmap 5 phase 5).
- **QTI:** none.
- **Open in QTI:** whether a candidate may reorder choices.
- **We do:** `allow-reorder` is on by default.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided (options table, `allow-reorder`).

### Q-47: The shuffle seed is kept in the state

- **Kind:** silent
- **Decided:** 2026-12-01, roadmap 1 (host-api Decided).
- **QTI:** none; QTI does not say how a resumed state reproduces a shuffle.
- **Open in QTI:** how a state assigned after load keeps its order.
- **We do:** `session.seed` is the seed the test was shuffled with, also when the host gave none and
  the test fell back to one from its URL. A state assigned after the test has loaded does not
  reshuffle it.
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("The seed used is in the state").

### Q-48: A position of only a section or part does not survive `stateFromContexts`

- **Kind:** silent
- **Decided:** 2026-11-27, roadmap 1 T1e.
- **QTI:** none; QTI does not describe a saved position in a section or part.
- **Open in QTI:** what a saved position names.
- **We do:** `current` is an item instance, so a position of only a section or a part (`navigate="section"`)
  does not survive the conversion from contexts to `DeliveryState`.
- **Recorded also in:** [delivery-state.md](delivery-state.md).

### Q-49: The player core does not check content; an optional step before the transform warns

- **Kind:** silent
- **Decided:** 2026-12-01 (runtime), 2026-12-03 (validity is not this package), 2026-12-07 (the step runs at runtime, before the transform, warn-only), roadmap 1 and `plans/qti-import.md`.
- **QTI:** none; QTI does not say where validity or support is checked.
- **Open in QTI:** where the XSD and rule checks run.
- **We do:** the player core does not check content. `qti-import`, a chainable step a host puts
  before `qti-transform`, warns about what our player does not support (from the CEM) and about
  combinations that behave differently, and always passes the document through unchanged. A host that
  knows its content complies leaves the step out. Whether a package is valid QTI 3 (the XSD, rules
  from the spec) is qti-convert's.
- **Rejected:** a check inside the player that refuses or alters content.
- **Also decided:** 2026-12-10, user (roadmap 5 phase 17, the Q2 stories): `qti-transformers` are
  plain XML-to-HTML converters and get no new validity rule; the binding check they already have
  (`validateBindings()`, cardinality against `max-choices`) stays. A rule we find missing goes to
  qti-convert as an issue. An Invalid Example of the suite that nothing of ours rejects is a `todo`
  story pointing at that issue: so far Q2-L2-D52 (`min-choices` above `max-choices`, info model
  §5.30: it "must be less than or equal to the limit imposed by max-choices"),
  [Citolab/qti-convert#1](https://github.com/Citolab/qti-convert/issues/1). Until then our player
  renders such an item, where the suite says it MUST show a validation error.
- **Recorded also in:** [qti-import.md](qti-import.md) ("Who checks what", Q5);
  `.claude/rules/tests.md` (Conformance).

### Q-50: The built-in `duration` variables read NULL until 10.x (deviation)

- **Kind:** deviation
- **Decided:** 2026-12-04, user (roadmap 1 T9, moved out of T8 and 10.0).
- **QTI:** info §2.2.2.2: every item session has the built-in response variable `duration`, the
  time spent in it; §2.8.5: `PART.duration` and `SECTION.duration` (and the test's) are available
  to outcome processing.
- **Open in QTI:** nothing; QTI names the values.
- **We do:** an item's response processing that reads `duration`, and the test's outcome processing
  that reads `PART.duration`, `SECTION.duration` or the test's, get NULL: the variables are not
  declared. The time is measured and saved (`session.timing`, roadmap 1 T5) but not given to
  expressions. Roadmap 1 T9 (10.x) gives it to them without changing the stored state.
- **Rejected:** shipping it in 10.0 (no day-one host reads it, and it is a change towards QTI that
  10.x may make as a minor); writing `duration` into each item's variables in `state` (changes what
  is stored, a break).
- **Recorded also in:** [roadmap-found.md](roadmap-found.md) and [ROADMAP.md](ROADMAP.md) → Releases;
  [roadmap-qti-navigation.md](roadmap-qti-navigation.md) T9;
  [roadmap-host-api.md](roadmap-host-api.md) phase 17.
- **Rows:** `qti-outcome-declaration`

### Q-51: An end-attempt interaction without `count-attempt` counts the attempt

- **Kind:** silent
- **Decided:** 2026-10-23, user (issue #341); built in #344.
- **QTI:** info model §5.45 (`qti-end-attempt-interaction`): `count-attempt` has no default in QTI 3.
  QTI 2.x defined `countAttempt` with the default `true`.
- **Open in QTI:** whether an absent `count-attempt` counts. amp-up's `qti3-item-player` and QTI.JS
  always count; TAO ignores the attribute.
- **We do:** an absent `count-attempt` counts the attempt (`numAttempts` goes up and it uses one of
  `max-attempts`); only `count-attempt="false"` does not. A hint button that should not use up an
  attempt says `count-attempt="false"`.
- **Rejected:** "absent = not counted" (our 9.x reading, `countAttempt === 'true'`), the odd one out
  next to QTI 2.x and the other engines.
- **Recorded also in:** `packages/interactions/end-attempt-interaction/CHANGELOG.md` (major, with
  the host note); the property's JSDoc in `qti-end-attempt-interaction.ts`; the story
  `CountAttemptAbsent` in `qti-end-attempt-interaction.stories.ts`.

### Q-52: Outcomes set from outside the item (`setOutcomes`)

- **Kind:** silent
- **Decided:** 2026-12-07, user (roadmap 5 phase 6).
- **QTI:** info model §4.5 (`qti-outcome-declaration`): an outcome takes its default or a value
  set by response processing; `external-scored` (`human`, `externalMachine`) says a value is
  produced outside the item, and `variable-identifier-ref` names the external variable.
- **Open in QTI:** how a delivery system receives an external score, whether only outcomes marked
  `external-scored` may take one, what a value of the wrong cardinality does, and when an item
  that is not on screen gets it.
- **We do:** `setOutcomes([{ identifier, value }])` sets any declared outcome; `external-scored`
  is not required, because hosts score with a backend or a human scorer on items that do not mark
  it. A scalar for a `multiple` test outcome is wrapped in a list. An undeclared test outcome is
  skipped with a warning. With `itemId`, an item on screen takes the values as its own
  `setOutcomes` does; an item that is not on screen gets them in the test state, without running
  its response processing, and shows them when it opens.
- **Rejected:** only `external-scored` outcomes are settable (breaks every host's scoring today);
  refusing an item that is not on screen (hosts score items in any order).
- **Recorded also in:** `plans/host-api-decisions.md` → Decided; the JSDoc of `setOutcomes` in
  `test-processing.mixin.ts`; the stories in `qti-test.outcomes.api.stories.ts`.

### Q-53: A standard response processing template replaces the item's own rules (deviation)

- **Kind:** deviation
- **Decided:** 2026-12-08, user (roadmap 5 phase 17, found while documenting `template`).
- **QTI:** info model §4.6 (`qti-response-processing`), `template`: the rules of an external
  template "may be used instead of the rules defined within the item itself, though if both are
  given the internal rules are still preferred". `template-location`: a delivery system that knows
  a standard template from its identifier alone should ignore it.
- **Open in QTI:** nothing for the case of both; QTI prefers the item's own rules.
- **We do:** a `template` whose last path segment is `match_correct`, `map_response` or
  `map_response_point` (with or without `.xml`) replaces the element's children with our built-in
  copy of that template's rules, also when the item has rules of its own. The URL is never
  fetched and `template-location` is not read. Any other `template` is ignored and the item's own
  rules run. No item in the repo or the 1EdTech conformance suite has both (137 items with a
  `template`, all with an empty element), so this only differs from QTI for an item whose own
  rules differ from the template it names.
- **Rejected:** fixing it now, keeping the own rules when the element has child rules (the user
  chose to record it; no known item is affected); fetching a template that is not built in
  (`template` is often a URN or an unreachable URL).
- **Recorded also in:** the `@attr template` JSDoc in `qti-response-processing.ts`;
  [roadmap-host-api.md](roadmap-host-api.md) phase 17, Found.
- **Rows:** `qti-response-processing@template`

### Q-54: A hand-scored interaction takes its verdict from the item's score

- **Kind:** silent
- **Decided:** 2026-12-09, user (found by the Kennisnet host-shaped tests, roadmap 5 phase 10).
- **QTI:** info model §4.5 (`qti-outcome-declaration`, `external-scored="human"`): a human scorer
  sets an outcome from outside the item. `qti-extended-text-interaction` has no correct response
  to compare with (info model, ExtendedTextInteraction). Marking the candidate's answer right or
  wrong on screen (candidate correction) is not QTI's.
- **Open in QTI:** how a delivery system shows a verdict for an answer that only a person can
  score.
- **We do:** with candidate correction shown, an interaction without a correct response takes its
  verdict from the item's `SCORE` against `MAXSCORE`, as set with `setOutcomes` (Q-52): `SCORE`
  equal to `MAXSCORE` is correct, `0` is incorrect, a value in between is partially correct. One
  verdict per item, not per interaction. Built for the extended text, the one correction element
  with no correct response (roadmap 5 phase 10): a `SCORE` above `MAXSCORE` is correct too, below
  `0` incorrect. A score set with `setOutcomes` while the verdict shows updates it; a changed
  response takes it away.
- **Missing score** (2026-12-10, user): no verdict when `SCORE` or `MAXSCORE` is not declared or
  has no number, or `MAXSCORE` is not above `0`. QTI makes both a "should" (info model §2.2.2.3),
  so an item may leave them out: `qti-import` warns about it (qti-import.md, Combinations).
  Not decided: a numeric `SCORE` with no default starts at `0` (info model §2.2.2.3), so an item
  shown with its verdict before a person scores it reads as incorrect.
- **Rejected:** a verdict attribute on the interaction (`candidate-correction`, or
  `data-qc-candidate-correction`): a second place to set what the score already says.
- **Recorded also in:** `plans/host-api-decisions.md` → Decided; `plans/host-migration/kennisnet.md`.

### Q-55: A pattern-mask is checked as a JavaScript regex, not the input's `pattern` attribute (deviation)

- **Kind:** deviation
- **Decided:** 2026-12-09, user (chose the JavaScript check over converting the pattern).
- **QTI:** info model §5.162 and §5.48, `pattern-mask` on `qti-text-entry-interaction` and
  `qti-extended-text-interaction`: a regular expression in
  the language of XML Schema Part 2 Appendix F. Appendix F implicitly anchors a pattern at both ends,
  so `^` and `$` are literals, and a hyphen at the end of a character class is a literal
  (`XmlCharIncDash` excludes only `[` and `]`). Read from the Recommendation
  (https://www.w3.org/TR/xmlschema-2/#regexs) and checked again against the page text on 2026-12-10:
  the anchoring is stated in Appendix F's note; `^` and `$` are literals by the grammar (not in the
  metacharacter list, not excluded by `Char` [10]), not by one sentence; the trailing hyphen follows
  from `XmlCharIncDash` [22] and the rule that `-` is a range only at the start or end of a group.
  Both readings were made by an agent; a person has not checked the page.
- **Open in QTI:** nothing about the mask's meaning. XML Schema regex has constructs JavaScript does
  not (`\i`, `\c`, character-class subtraction, Unicode block escapes), and `.` differs.
- **We do:** the mask is tested in code as `^(?:mask)$` with no flags. The input has no `pattern`
  attribute, because the browser compiles that with the `v` flag, which rejects valid XML Schema
  regex (the email pattern `[a-zA-Z0-9._%+-]`). A mask JavaScript cannot compile matches nothing,
  so the item is invalid. An empty answer is left to the empty-response check (`min-strings` for
  extended text). The mask is checked whether or not the item has a `data-patternmask-message`;
  the message is that attribute, else `Invalid value.`. Extended text did the same from 2026-12-10;
  before, it checked the mask only with a message and anchored it as `^mask$`, which left an
  alternation (`cat|dog`) half open.
- **Rejected:** converting the mask to the `v` dialect (a full translator, each mapping a QTI
  decision); keeping the `pattern` attribute (drops a valid mask silently); stripping the `^`/`$`
  that amp-up strips (Appendix F makes them literals).
- **Recorded also in:** `packages/interactions/core/src/internal/pattern-mask/pattern-mask.ts`
  (`matchesPatternMask`, with its spec), used by both interactions; the email story in
  `qti-text-entry-interaction.validation.stories.ts`; the pattern-mask stories in
  `qti-extended-text-interaction.forms.stories.ts`.
- **Rows:** `qti-text-entry-interaction@pattern-mask`, `qti-extended-text-interaction@pattern-mask`

### Q-56: The solution state is entered on request, and corrections may overlay it

- **Kind:** decision
- **Decided:** 2026-12-10, user (roadmap 5 phase 18).
- **QTI:** info model §7.19 `show-solution`: "controls whether or not the system may provide the
  candidate with a way of entering the solution state", default false. §2.2.1: in the solution state
  "the candidate's responses are temporarily replaced by the correct values supplied in the
  corresponding response declarations (or NULL if none was declared)". §2.3: the body may be shown
  in the solution state, "in which case the correct values of the response variables must be visible
  and the associated interactions disabled".
- **Open in QTI:** how the candidate enters and leaves the state; how an interaction shows a correct
  value it cannot hold as a response (a `qti-correct-response` with more values than `max-choices`);
  whether the state survives leaving the item.
- **We do:** the delivery engine owns the state. A closed item whose `show-solution` is true enters
  it only on request (`showSolution(true)`, `<test-show-solution>`), never by itself. Each
  interaction shows the declared correct response, disabled, without changing the response or the
  form value, and shows the candidate's again on leaving. The state is the item session's, so it
  holds when the candidate leaves the item and comes back. The corrections package can draw the
  state as its answer-key overlay instead (`solution-display="overlay"`), its own option, not QTI's.
- **Rejected:** showing the correct response automatically when the attempts are used (what the
  corrections package did, and what four hosts' migration entries describe); a core attribute
  choosing between QTI and the corrections look (a non-QTI switch); tying right/wrong marks to
  `show-solution` (they are the host's `showCandidateCorrection()`).
- **Built:** in two parts (2026-12-10, user): 10.0 enters and leaves the state
  (`qti-test.showSolution()`, #508); what the interactions show in it comes in 10.x
  ([show-solution.md](show-solution.md)). Until then the corrections package's old look stays.
- **Recorded also in:** `plans/host-api-decisions.md` → Decided, "The solution state"; `plans/show-solution.md`.
- **Rows:** `qti-item-session-control@show-solution`

### Q-57: A completed adaptive item is read-only

- **Kind:** decision
- **Decided:** 2026-12-09, user (roadmap 5 phase 18).
- **QTI:** info model §2.2.2.3: an adaptive item ends itself by setting `completionStatus` to
  `completed`, which closes its session. §2.3: in the closed and review states the item body may be
  shown, with its interactions disabled. §7.19: `allow-review` says whether a closed item may be
  reviewed, not whether its responses may change.
- **Open in QTI:** nothing about the interactions once the session is closed; what reads as open is
  only whether the end-attempt controls of a completed adaptive item still act.
- **We do:** once its response processing sets `completionStatus` to `completed`, the item session is
  closed (`hasAttemptsLeft` in `delivery`) and `test-navigation` disables the item, as it does an item
  whose `max-attempts` are used; its End Attempt closes too (issue #342). Before that, an adaptive
  item stays open whatever `max-attempts` says.
- **Rejected:** keeping a completed adaptive item answerable until the candidate leaves it (the
  session is closed, so a change would never be processed).
- **Recorded also in:** roadmap 5 phase 18; the story `Completed Item Is Read Only` in
  `packages/qti-test/src/components/test-navigation/adaptive-item.stories.ts`.
- **Rows:** `qti-assessment-item@adaptive`

### Q-58: `format="xhtml"` on extended text renders as plain text (deviation)

- **Kind:** deviation
- **Decided:** 2026-12-10, user (keep it for 10.0, fix in 10.x; roadmap 5 phase 17, the Q5 stories).
- **QTI:** info model §5.48 `qti-extended-text-interaction@format` (`plain`, `preformatted`,
  `xhtml`; default `plain`): it "controls the way it should be captured in the delivery engine" and
  how response processing reads the value. Implementation guide §3.2.4 lists "Plain or Rich Text
  options". Suite criteria Q5-L2-D104 to D106, D109 and D110 (`extended-text-sv-3.xml`) require
  "xhtml text entry".
- **Open in QTI:** which formatting a rich text field offers, and how the XHTML is stored in the
  string response.
- **We do:** `format="xhtml"` is accepted and reflected, logs one console warning, and renders the
  same `<textarea>` as `plain`: the candidate cannot format, and the response is the plain text.
- **Rejected:** a rich text editor for 10.0 (no day-one host uses `xhtml`; it is planned for 10.x,
  `plans/ROADMAP.md` → "Also in 10.x"); rejecting the item (it is valid QTI).
- **Recorded also in:** the JSDoc of `format` in `qti-extended-text-interaction.ts`; the todo stories
  Q5-L2-D104 to D106, D109 and D110 in
  `apps/e2e/src/stories/conformance/advanced/Q5-ExtendedTextEntryInteraction/basetype-string.stories.ts`.
- **Rows:** `qti-extended-text-interaction@format`

### Q-59: Vertical stacking with choices that do not fill the columns

- **Kind:** silent
- **Decided:** 2026-12-10 (roadmap 5 phase 17, the Q2 stories; the fix to `qti-choice-interaction`).
- **QTI:** shared vocabulary `qti-choices-stacking-N`: N columns "when the horizontal window space
  allows"; with `qti-orientation-vertical` the choices run in "reverse N" order, top to bottom, then
  the next column. Suite criteria Q2-L2-D112, D113 and D213 to D216 (`*-cardinality-sv-4c.xml`).
- **Open in QTI:** how the choices are spread when their count is not a multiple of N (4 choices,
  stacking-3).
- **We do:** at most N columns, each as tall as N columns need (the rows are the count divided by N,
  rounded up), filled top to bottom: 4 choices in stacking-3 are 2 columns of 2, and the third
  column stays empty. Before, the rows were rounded down, so 4 choices took 4 columns.
- **Rejected:** spreading the choices over all N columns (2, 1, 1): the reading order is no longer
  one fixed column height, and CSS grid cannot do it without per-choice placement.
- **Recorded also in:** the changeset `choice-stacking-vertical-rows.md`; the stories Q2-L2-D113 and
  D214 in `apps/e2e/src/stories/conformance/advanced/Q2-ChoiceInteraction/choice-interaction.stories.ts`.

### Q-60: Test parts have no boundaries until 10.x (deviation)

- **Kind:** deviation
- **Decided:** 2026-12-10, user (roadmap 5 phase 17 closes with this row; roadmap 1 T7, 10.x, removes
  it).
- **QTI:** info model §5.159 `qti-test-part`: "a major division of the test", whose
  `submission-mode="simultaneous"` submits all responses "together at the end of the testPart", and
  where, with nonlinear navigation and individual submission, "Test delivery systems need to make it
  clear to candidates that there are unsubmitted responses … at the end of the test part"; its
  `qti-test-feedback` children are "Test-level feedback specific to this part of the test". §2.8.2
  carries the same text.
- **Open in QTI:** whether a candidate may go back to an earlier part once it has ended; QTI does not
  say so in words, and T7 reads the end of a part as final.
- **We do:** the item-refs of all parts are one flat list. Navigation is not held inside the current
  part, leaving a part does not end it, a simultaneous part is submitted only by `submit()` or a
  time-up, an individual part is handed in by `submit()`, which closes its item sessions without
  ending an attempt (2026-12-22, `plans/show-solution.md` step 2), unsubmitted responses at the end of a nonlinear individual part are not signalled, and
  `getTestFeedback()` knows the whole test only, not a part. A single-part test, the common case, is
  not affected.
- **Rejected:** building the boundaries into 10.0 (moved to 10.x on 2026-12-04; a change towards
  QTI, so a minor).
- **Recorded also in:** [roadmap-qti-navigation.md](roadmap-qti-navigation.md) → QTI test support
  ("Test parts in order", "Unsubmitted responses", "`qti-test-feedback` on a test part") and T7;
  [roadmap-host-api.md](roadmap-host-api.md) → 17.
- **Rows:** `qti-test-part`

### Q-61: A printed variable in test-level content prints the test's outcome

- **Kind:** silent
- **Decided:** 2026-12-10, user (Citolab/qti-components#529 into `main`; found with #197)
- **QTI:** info model §7.30 `qti-printed-variable`: "The outcome variable or template variable must
  have been defined"; it is allowed in `qti-test-feedback` content (TestFeedbackFlowContentBody) and
  in a test's rubric blocks. Impl. guide §4.6.2: for `qti-test-feedback` "the outcome variable would
  normally be defined at test level".
- **Open in QTI:** which variables an `identifier` names in content that sits outside every item.
- **We do:** inside an item, the item's variable (as before). Outside every item, in test-level
  content such as `qti-test-feedback` or what `<test-feedback>` shows of it, the test's outcome of
  that identifier. An identifier the test does not declare prints nothing.
- **Rejected:** printing nothing outside an item (what we did): a test feedback that says
  "You got <TEST_SCORE> right" is the common case.
- **Recorded also in:** the changeset `printed-variable-test-outcomes.md` on `main`;
  `qti-printed-variable.spec.ts` ("qti-printed-variable in test-level content").

### Q-65: A declaration is never shown, whatever its view

- **Kind:** silent
- **Decided:** 2026-12-11, user (fix brief for #541)
- **QTI:** section 4.5 (`qti-outcome-declaration`) says `view` is the intended audience for the
  outcome's value. The implementation guide and the information model do not say that a declaration
  is rendered as content.
- **Open in QTI:** whether a declaration with `view="scorer"` is shown to that audience at all.
- **We do:** a declaration is never shown. The view mixins do not mark it `show` (test and item), and
  the item shell's `[view]` rule leaves declarations out. `view` on a declaration decides who may
  read its value, not that it is content.
- **Rejected:** showing a scorer-only declaration as content: it is data, and how a host presents
  an outcome's value is the host's own business.
- **Recorded also in:** `qti-item.declaration-view.regression.stories.ts`; `item-structure.css`.

### Q-66: An empty rubric block takes no space

- **Kind:** silent
- **Decided:** 2026-12-11, user (fix brief for #542)
- **QTI:** section 3.7.5 (rubric blocks): `view` selects the audience. QTI does not say how a rubric
  block with no content is presented.
- **Open in QTI:** whether an empty block is shown as an empty box.
- **We do:** a rubric block whose `qti-content-body` is empty takes no space: the theme zeroes its
  padding, border, gap and background. The block stays in the DOM.
- **Rejected:** hiding it with `display: none` in the theme: display is layout, which the theme does
  not do (CONTRACT §7), and the view rule would override a hide in the element.
- **Recorded also in:** `qti-item.empty-rubric.regression.stories.ts`; `qti-rubric-block.css`;
  [qti-player.md](host-migration/qti-player.md).

### Q-63: An attempt that does not count is not announced as ended

- **Kind:** silent
- **Decided:** 2026-12-11, user (the brief for `qc-item-attempt-ended`; roadmap 5 phase 21)
- **QTI:** info model §5.45 (`qti-end-attempt-interaction@count-attempt`, Q-51) says whether the
  button counts; QTI does not say whether a run that does not count is an ended attempt, or whether
  an event for "the attempt ended" should follow it.
- **Open in QTI:** whether an end that does not count is an ended attempt for the host.
- **We do:** `qc-item-attempt-ended` is sent for a counted attempt only: a run that counts
  (`<test-end-attempt>`, an end-attempt interaction with `count-attempt` not `"false"`,
  `processResponse()`, Next in a linear part, `submit()` of a simultaneous part). It is not sent for
  `processResponse(false)`, for `count-attempt="false"`, nor for `setOutcomes()`. A host that wants
  the hint's outcomes listens to `qc-item-outcomes-changed`.
- **Rejected:** announcing every end, counted or not: a host that switches view on the event would
  switch on a hint, and `numAttempts` would be the same before and after it.
- **Recorded also in:** [host-api.md](host-api.md) → `<qti-item>` events; the story
  `qti-end-attempt-interaction.announces.api.stories.ts`; `qti-item.attempt-ended.api.stories.ts`.

### Q-62: Where and when test feedback shows

- **Kind:** silent
- **Decided:** 2026-12-10, user (the `<test-feedback>` element; #197, issue #322)
- **QTI:** impl. guide §4.6.2: `during` feedback is shown or hidden "after each iteration of outcome
  processing", `atEnd` "after the final outcome processing of the associated test or test part –
  when the test or test part is complete". Info model §5.157 `qti-test-feedback@title`: a delivery
  engine may present the title "as the title of a modal pop-up window or sub-heading in a combined
  report"; test feedback is "very similar to modal feedback", whose display "is left to the
  delivery platform".
- **Open in QTI:** where test feedback appears, and what marks the end of the test.
- **We do:** `qti-test-feedback` renders nothing where it is declared. `<test-feedback>` shows the
  content of the feedback that applies where the host places it: with `access="atEnd"` once the test
  is submitted (`submit()`, `qc-test-submitted`) and again when the test's outcomes change after
  that; with `access="during"` after each change of the test's outcomes, which follows each run of
  outcome processing. The title is not shown. A feedback on a test part counts for the whole test
  until roadmap 1 T7 (Q-60).
- **Not yet (found 2026-12-11, qti-player cookbook audit):** a test restored from `state` that was
  already submitted shows no `atEnd` feedback until `submit()` runs again, because `<test-feedback>`
  reacts to `qc-test-submitted` and to later outcome changes only. QTI's "when the test or test part
  is complete" holds for that test too, so this is a deviation until it is fixed; how the restored
  test is known to be submitted (a flag in `state`, or read from the outcomes) is open. A row under
  `ROADMAP.md` → "Also in 10.x" (judged 10.x 2026-12-12).
- **Rejected:** feedback as a navigation target that replaces the item on screen, with a
  `<test-show-feedback>` button (#197): feedback is not an item or a section, and the host decides
  where it shows. Showing `qti-test-feedback` in place, inside the test's own rendering: the host
  could not choose where.
- **Recorded also in:** [host-api.md](host-api.md) → Test plugins and [host-api-decisions.md](host-api-decisions.md) → Decided;
  [roadmap-qti-navigation.md](roadmap-qti-navigation.md) → T7; `test-feedback.api.stories.ts`.

### Q-64: A simultaneous part handed in is recorded as submitted, also when no item was opened

- **Kind:** ambiguous
- **Decided:** 2026-12-11, user (issue #558: the three open questions answered with the
  recommendations: a part or test limit sets it; an individual part is `false`; no test-level flag yet).
- **QTI:** info §2.8.2 ("in simultaneous mode the candidate's responses are all submitted together at
  the end of the qti-test-part"; "one and only one attempt at each item"); info §5.159
  (`submission-mode`: "In simultaneous mode the candidate's responses are all submitted together at
  the end of the testPart"); impl §4.3 (time limits).
- **Open in QTI:** whether a part whose time limit ran out is submitted (QTI names the end of the
  part, not what ends it); whether an individual part has a submitted state at all (§2.8.2 submits
  item by item; no part-level hand-in is named); whether the test as a whole is submitted, and how a
  resumed test knows it (no QTI state for `submit()`).
- **We do:** a simultaneous part is submitted by its whole-part hand-in (`submit()`, a `<test-submit>`)
  and by a time limit on the test or on that part (Q-8), even when no item was opened: the state keeps
  `session.submittedParts` (absent when none), `qc-test-part-submitted` is sent once per part with
  `items: []` when no item was opened, a second hand-in of the part changes nothing, and
  `activeTestpart.submitted` and `computedContext`'s `testParts[].submitted` say so. A time limit on a
  section or an item submits its items but not the part. An individual part is never submitted: its
  flag is `false`, not absent (a template needs no third case).
- **Rejected:** deriving "submitted" from `numAttempts` (wrong when no item was opened: the hosts' guess
  in qti-player `examen` and `facet`); a `submitted` flag on the individual part (QTI has no part-level
  hand-in there); a time-up on a section or an item submitting the whole part.
- **Left open:** `test.submitted` in the stamp context and the state. `qc-test-submitted` is an event,
  so a reload after `submit()` loses it; a test-level flag would be additive later, once a host needs it
  (every simultaneous part's flag says the same per part).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("A handed-in part is recorded"), the
  `<test-stamp>` table and the `qc-test-part-submitted` row; issue #558; host
  [qti-player](host-migration/qti-player.md) ("A handed-in part is recorded").

### Q-67: Where a stimulus goes: the item's slot, else the host's, else the host's own code

- **Kind:** silent
- **Decided:** 2026-12-14, user (issue #573; the default placement predates it)
- **QTI:** impl §3.7.7 (Shared Stimulus): without a `data-stimulus-idref` element "it is left to the
  delivery platform to determine the stimulus rendering location within the qti-item-body"; with
  one, the author is "more prescriptive about the placement", as a best practice "to improve
  interoperability". Info §7.6 (`AssessmentStimulusRef`): "Several items may refer to the same
  stimulus."
- **Open in QTI:** where the text goes when the item names no place; whether a delivery may put it
  outside the item body even when the item names a place (a column beside several questions); how
  often a text that several items share is loaded and shown.
- **We do:** before loading, each `qti-assessment-stimulus-ref` sends the cancelable
  `qc-item-stimulus-place` (`{ identifier, href, element, item }`). Cancelled, nothing of ours loads
  or places the text: the host does, anywhere, also over an item's own slot, and a test does not wait
  for it. Not cancelled, the text goes into the item's `data-stimulus-idref` element; inside a test,
  the test loads each `href` once per navigation, fills the slot of the first item that refers to it,
  and when that item has no slot, every element with that `data-stimulus-idref` the host put in the
  test (or, with none, every `data-stimulus-idref` element there). The whole `qti-assessment-stimulus`
  is placed, so the text keeps its `xml:lang`.
- **Rejected:** refusing to place outside an item that names a slot (the author's place is a best
  practice, not a must, and a reading-test layout needs one text beside all its questions); a
  non-cancelable notification after placing (the host would have to move our copy, as qti-player's
  examen did by deleting the item's slot); waiting for the host's text before the navigation counts
  as done (a `waitUntil` can be added later without a break).
- **Recorded also in:** [host-api-decisions.md](host-api-decisions.md) → Decided ("Hooks are events…") and the
  `qc-item-stimulus-place` rows; `qti-test.stimulus-place.api.stories.ts`,
  `qti-item.stimulus-place.api.stories.ts`; hosts [qti-player](host-migration/qti-player.md) and
  [citotestuit](host-migration/citotestuit.md).

### Q-68: A closed modal feedback shows again after the next attempt, not before

- **Kind:** silent
- **Decided:** 2026-12-16, user (found while building issue #603)
- **QTI:** info §5.93 (`ModalFeedback`): it "is shown to the candidate directly following response
  processing", and its visibility "is controlled by assigning a value (or values) to this outcome
  variable during responseProcessing"; §2.2.1: "each invocation of response processing" is "at the end
  of each attempt". So a changed answer alone never shows it. Impl §3.7.3: it "must be dismissed by
  the candidate after it is read", and how it is displayed "is left to the delivery platform"; the
  delivery engine decides what shows "after each attempt, following a round of response and outcome
  processing".
- **Open in QTI:** whether feedback the candidate dismissed shows again while its outcome still has the
  same value.
- **We do:** once closed, it stays closed while the candidate changes their answer. It shows again
  after another counted attempt, also when the outcome is the same, or when its outcome gets another
  value that calls for it. An attempt that does not count and leaves the outcome as it was does not
  show it again.
- **Rejected:** showing it again on any change of the item (what we did: the dialog came back over the
  question as soon as the candidate chose another answer); keeping it closed until its condition has
  turned false (a second attempt with the same mistake would get no feedback).
- **Recorded also in:** `packages/qti-elements/src/components/qti-feedback/qti-feedback-events.spec.ts`

### Q-69: A standalone item keeps its shuffled order when it is resumed

- **Kind:** silent
- **Decided:** 2026-12-18, user (roadmap 5 phase 8)
- **QTI:** info §5.30 (`ChoiceInteraction`, `shuffle`): "the delivery engine must randomize the order in
  which the choices are initially presented, subject to `fixed`". A session that is suspended and
  resumed is the same item session (§2.2.1).
- **Open in QTI:** where the order lives between a suspend and a resume, and whether an item loaded on
  its own, outside a test, is shuffled the same way.
- **We do:** a `<qti-item>` shuffles with the seed of the host's `qtiContext`, else one taken from its
  URL, also for XML set through `xml` (until 10.0 an item set as XML was not shuffled). The seed it used
  goes into its `state` (`seed`); a state given back before the item loads wins over the host's seed,
  so the resumed candidate sees the same order. A test keeps its seed in `session.seed` and its items
  leave `seed` out.
- **Rejected:** a new order on every load (a resumed candidate finds the choices moved); storing the
  order itself instead of the seed (the seed already decides it, and it is what a test stores).
- **Recorded also in:** `packages/qti-item/src/components/qti-item/stories/qti-item.state.api.stories.ts`

### Q-70: A standalone item has no solution state

- **Kind:** silent
- **Decided:** 2026-12-18, user (roadmap 5 phase 8)
- **QTI:** info §7.19 (`ItemSessionControl`): `showSolution`, default `false`, allows the candidate to
  enter the solution state of an item session; `qti-item-session-control` is allowed only on
  `qti-test-part`, `qti-assessment-section` and `qti-assessment-item-ref` (XSD), not on an item.
- **Open in QTI:** what an item delivered on its own, outside any test, does about the solution state.
- **We do:** nothing: `<qti-item>` has no `showSolution`. With no session control, QTI's default
  applies and the solution state is not allowed. The answer key stays available as a correction
  (`showCorrectResponse`, `@qti-components/corrections`), which is not QTI's solution state.
- **Rejected:** `showSolution(show)` on `<qti-item>` as on `qti-test` (planned 2026-12-10): it would
  allow what the QTI default forbids, with nothing in the item to gate it.
- **Recorded also in:** `plans/host-api.md` → `<qti-item>` methods

### Q-71: (withdrawn: QTI decides, vocab §1.2.8.3) Custom validation messages under names of our own

- **Kind:** deviation, withdrawn
- **Decided:** 2026-12-18, user (#611)
- **QTI:** shared vocabulary §1.2.8.3 and the info model (`MatchInteraction`, `AssociateInteraction`,
  `GapMatchInteraction`, `InlineChoiceInteraction`): the custom messages are
  `data-min-selections-message` and `data-max-selections-message`, also where the bound is
  `min-associations` / `max-associations`.
- **Open in QTI:** nothing.
- **We do:** read only those two names. Before, the drag-drop interactions and
  `qti-graphic-associate-interaction` read `data-min-associations-message` /
  `data-max-associations-message` first, and inline choice `data-min-choices-message` after its QTI
  name; an item using one of them now gets the default message.
- **Rejected:** keeping them as aliases (a non-QTI name that another QTI player ignores; 10.0 keeps
  no aliases).
- **Recorded also in:** `qti-associate-interaction.forms.stories.ts` (MinSelectionsMessageIsQtis,
  AssociationsMessageIsNotRead), `qti-inline-choice-interaction.validation.stories.ts`
  (MinChoicesMessageIsNotRead), `plans/host-migration/upgrades.md` → Unreleased

### Q-72: The default area is no right place when the correct response shows

- **Kind:** silent
- **Decided:** 2026-12-21, user (#618)
- **QTI:** info model §7.4 (`AreaMapping`: each area is tested in turn, the first that holds the point
  wins) and §7.9 (`Shape`: `default`, "no coordinates should be given"), the whole image as in HTML.
  QTI scores a point outside the other areas with the default area's `mapped-value`.
- **Open in QTI:** how a delivery system shows the correct response of a select point, and whether a
  point that only the default area holds is right; QTI defines the score only.
- **We do:** the correct response shows the areas that earn points except `default`, and only those
  decide whether a point is marked right. A point that only the default area holds is marked wrong,
  whatever it scores. When `default` is the only area that earns points, the circles round the
  correct response show, as for an item without an area mapping. The score is unchanged (#215).
- **Rejected:** drawing the default area over the whole image (#83 asked for it to be visible; it
  covers the right areas, and a point anywhere counted as right); drawing it as the image minus the
  other areas (a cut-out says nothing about where the right place is).
- **Recorded also in:** `packages/qti-corrections/src/stories/corrections.select-point.default-area.regression.stories.ts`,
  `plans/host-migration/kennisnet.md` → "Select point shows its right areas again in full mode"

### Q-73: Mapping a NULL response gives 0.0, without the default value or the bounds

- **Kind:** silent
- **Decided:** 2026-12-22, user
- **QTI:** info model §7.22 and §2.11.1.5–6 (`qti-map-response`, `qti-map-response-point`: "The result
  is a single float"); §5.88 (`default-value`: "when no explicit mapping for a source value is given";
  the bounds are "for the result of mapping a container"); §2.5.1 (the `map_response` and
  `map_response_point` templates: "If RESPONSE was NULL the SCORE is set to 0.0", without reaching the
  operator); §2.11.3.34 (empty containers and empty strings are NULL).
- **Open in QTI:** what the two operators return for a NULL response when the item uses them without
  the template's `qti-is-null` check.
- **We do:** 0.0 for no answer, an empty string or an empty container, as the templates do. The
  mapping's `default-value`, `lower-bound` and `upper-bound` do not apply: there is no source value and
  nothing was mapped. An answer that has no map entry still gets the default value and the bounds.
- **Rejected:** NULL, as most operators give for a NULL operand (the result is a float, and a NULL would
  make a `qti-sum` over several mapped responses NULL; `qti-map-response-point` did this before);
  the default value or the lower bound (a score for a question that was not answered, and another one
  than the template gives for the same item).
- **Recorded also in:** `qti-map-response.spec.ts`, `qti-map-response-point.spec.ts`,
  `test-navigation.unanswered-mapping.spec.ts`

### Q-74: Modal feedback is a dialog right after response processing, and inline later

- **Kind:** silent
- **Decided:** 2026-12-22, user (found with a modal feedback in the review of a formative test)
- **QTI:** info §5.93 (`ModalFeedback`): it "is shown to the candidate directly following response
  processing". Impl §3.7.3: it "may be displayed "modally"", as a dialog "which must be dismissed by the
  candidate after it is read. However, how modal feedback is displayed is left to the delivery platform,
  and an implementation may simply display modal feedback in-line in the item". §2.2.1: in the review
  state "summary feedback may also be visible". §9.2.2: `view` is "the intended audience" of the object
  that carries it; `qti-modal-feedback` has no `view`.
- **Open in QTI:** how modal feedback shows when its outcome still calls for it but no response
  processing just ran: the candidate comes back to the item, reviews it, or a state is restored.
- **We do:** the dialog opens only when response processing ran while the item was on screen (also one
  that counts no attempt, and the submit of a simultaneous part). In every other case, also when a host
  sets the outcome itself with `setOutcomes`, the feedback shows inline, below the item body, with no close button. The next attempt opens the dialog again (Q-68).
  Whether it may show at all is still the session control's (`show-feedback`).
- **Rejected:** opening the dialog whenever the item renders (what we did: it came back over the question
  on every visit, also after the candidate closed it); showing nothing on a later visit (it still
  applies, and block feedback stays too); deciding by `view="scorer"` (`view` is an audience, not a
  moment); an option for always inline (a host takes the feedback over with `qc-item-feedback-show`).
- **Recorded also in:** `packages/qti-elements/src/components/qti-feedback/qti-feedback-events.spec.ts`,
  the story `qti-test.modal-feedback.behavior.stories.ts`, the site's feedback guide,
  `plans/host-migration/kennisnet.md` → "Modal feedback shows inline when the candidate comes back"

### Q-75: Strings that differ only in case are different values when a mapping counts repeats

- **Kind:** ambiguous
- **Decided:** 2026-12-22, to confirm
- **QTI:** info model §7.22 and §2.11.1.5 ("If a container contains multiple instances of the same value
  then that value is counted once only"); §7.21 (`case-sensitive`: "whether or not a qti-map-entry
  string is matched case sensitively", false by default).
- **Open in QTI:** whether `York` and `york` are "the same value" when they match the same map entry
  because that entry ignores case. `case-sensitive` is about matching an entry, not about the values in
  the container.
- **We do:** the base type decides what is the same value, before the mapping. Strings are compared as
  written, so `{York, york}` counts twice against an entry `York` and `{York, York}` once. A `pair` is
  the same in either order, a `directedPair` is not.
- **Rejected:** counting each map entry once. `{York, york}` would score once, but §7.22 counts values,
  not entries; for areas QTI does say it per area (§2.11.1.6), and not here.
- **Recorded also in:** `packages/qti-processing/src/distinct-values.ts`, `qti-map-response.spec.ts`

### Q-76: Without a minimum an empty response is valid

- **Kind:** silent (gap match, graphic gap match); the rest is what QTI gives
- **Decided:** 2026-12-22, user
- **QTI:** info model §7.19: `validate-responses` refuses a response that "does not satisfy the constraints
  imposed by the interaction", and `allow-skipping` is the separate setting for no response. §5.57 and
  §5.60: "If min-associations is 0 then the candidate is not required to make any associations." The XSD
  gives `min-associations` the default 0 on associate and match, and none on gap match, graphic gap match
  and graphic associate. §5.162 gives text entry no minimum, only `pattern-mask`, which "the candidate's
  response must match in order to be considered valid". §5.89: `max-associations` is 1 by default, and
  `qti-match-tabular` is presentation (shared vocabulary §1.2.8.2). Implementation guide §3.7.19.3: a PCI's
  `checkValidity()` is optional and gives undefined when it has no constraints or cannot tell yet.
- **Open in QTI:** the minimum of a gap match or graphic gap match that does not write one, and whether an
  empty text entry must match its `pattern-mask`.
- **We do:** no attribute is no constraint, so gap match and graphic gap match read 0, as graphic associate
  and position object already did for the same gap in the XSD. An empty text entry is NULL and has nothing
  to match, as in extended text (Q-55). Text entry, upload and custom interactions are never invalid for
  being empty. A tabular match counts its checked cells against `min-associations` and `max-associations`
  like any match, with QTI's defaults 0 and 1. A PCI is invalid only while its own `checkValidity()` (or the
  `valid` of its event) says false; that verdict is asked for once it has loaded too, and undefined takes an
  earlier one back. Until it has loaded there is nobody to ask, so an empty response is invalid until then (an
  answer is valid); a PCI that fails to load does not keep the item invalid. Order keeps its own rule (Q-2:
  without `min-choices` every choice is required).
- **Rejected:** keeping 1 for gap match (it refuses an empty answer the item never asked for, which is
  `allow-skipping`'s to do); one answer per row in a tabular match (a class would change validity); a
  tabular maximum only when the item writes one (a deviation from the default in §5.89, although
  Kennisnet's `ITEM010` leaves it out with three rows).
- **Before:** 10.0 prereleases and 9.x treated empty as invalid here. For text entry, PR #496 made NULL do
  what the empty string did; it gave no QTI reason.
- **Recorded also in:** the `.forms` stories of these interactions, `pci-validity.spec.ts`,
  `test-navigation.rules.spec.ts`; `plans/host-migration/upgrades.md`

### Q-77: A closed portable custom interaction stops its iframe and keeps its answer

- **Kind:** silent (what a running PCI does when its item closes); the rest is what QTI gives
- **Decided:** 2026-12-22, user (`plans/show-solution.md` step 1)
- **QTI:** info model §2.2.1 and §2.3: a closed item's responses can no longer change, and "the «interactions» must be
  «disabled» so as to prevent" the candidate changing them. The slider and the custom interaction are QTI elements, and
  their closed state is the same "disabled"; QTI does not say how their input is stopped. Implementation guide
  §3.7.12.7.1: a PCI's `status` is one of `interacting`, `suspended`, `closed`, `solution`, `review`, and defaults to
  `interacting`. The section does not say how a running PCI is moved to another status, nor what it does with a
  response after `closed`.
- **Open in QTI:** how a running PCI learns that the item is closed, and whether it may still report a response.
- **We do:** the item's `disabled` makes the slider ignore mouse and touch, and a drag that is still running changes
  nothing and publishes no `change`. The custom interaction and the portable custom interaction set `inert` on their
  iframe (no pointer, no keyboard, no focus), which works for any PCI whether or not it follows `closed`. A portable
  custom interaction also drops an `interactionChanged` report while disabled, so its response, validity and state stay
  as they were. The PCI's own `disable()` (state `disabled`, an overlay) is unchanged. The slider has no keyboard input
  at all, so nothing is stopped there by a key handler.
- **Known limitation:** `inert` on the iframe also hides the closed interaction's content, the candidate's answer
  included, from assistive technology. QTI says the values must be visible; a screen reader does not read them while
  closed. Not fixed here; step 3 of `plans/show-solution.md` needs a readable copy for the same reason.
- **Scrolling (read in code, not run):** the PCI's iframe takes its height from the content (`resize` messages), so a
  closed PCI does not scroll inside its frame. The custom interaction's iframe has a fixed width and height; whether its
  content can scroll inside it while inert is not checked.
- **Rejected:** sending `closed` to the PCI only (a PCI that ignores it would still reach the response); a non-QTI
  `disabled` status on the PCI API, as the existing `disable()` sends, for the closed item (a PCI cannot be told the QTI
  status through a name QTI does not define); `inert` on the host element (it hides the same content from assistive
  technology; the iframe is the smaller area, so it is the one chosen).

### Q-78: A test keeps `changed` and `graded` for each item

- **Kind:** silent
- **Decided:** 2026-12-22, user
- **QTI:** info model §2.2.2.3: a numeric outcome without a default starts at 0. `external-scored` on an
  outcome declaration says who sets it (`human`, `externalMachine`). §7.47: the responses an expression reads are the
  submitted ones, so QTI separates a submitted answer from a changed one, but names no variable for it.
- **Open in QTI:** how a player tells an answer that was changed after the last attempt from one that was scored, and
  a score of 0 given by a person from no score yet. Both are ours, not QTI variables, and no expression reads them.
- **We do:** `qti-test` keeps both per item, in `state`, and shows them on the computed item (`<test-stamp>`).
  `changed` goes on when a response changes and off when an attempt ends (also when a simultaneous part is
  submitted); it stays on when the same answer is put back, and after `submit()` of an individual part, which ends no
  attempt. `graded` is for an item whose `SCORE` is `external-scored`: `false` once the item is fetched, `true` when
  `setOutcomes` sets `SCORE`, on screen or not, and `false` again when `SCORE` is set to NULL, the answer changes or
  another attempt ends. Next in a linear part and a time limit score an answer that is `changed`, now also after a
  restore.
- **Rejected:** comparing with a stored copy of the last submitted answer, so that putting it back clears `changed`
  (a second copy of each response in the state, and "check again" is harmless); reading `graded` from `SCORE` (0 is
  ambiguous); giving `SCORE` a NULL start (against §2.2.2.3).
- **Recorded also in:** `test-navigation.item-session-facts.spec.ts`; the `test-stamp` API stories;
  `host-api-decisions.md` → Decided, 2026-12-22
