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

## Decisions

Not yet backfilled: the decisions taken before 2026-12-03 still live only in `plans/host-api.md`
(Decided), the roadmaps (notably `plans/roadmap-behaviour-spec.md`) and
`plans/submission-mode-scoring.md`. They are moved in here as entries.
