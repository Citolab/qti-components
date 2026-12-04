---
'@qti-components/base': minor
'@qti-components/processing': minor
'@qti-components/test': minor
'@citolab/qti-components': minor
---

Expressions in a test read submitted responses only (QTI 3 info model §7.47: "unsubmitted
responses are not available during expression evaluation"; roadmap 1 T8d3). The test's outcome
processing, branch rules, pre-conditions, `qti-test-variables` and `qti-default` read each item's
response variables as the candidate last submitted them, NULL before the first submission: when its
attempt ends in an individual part, when its simultaneous part is submitted. Outcome and template
values are read as they are; `testContext` and `state` keep the current answers. A resumed `state`
counts an item with `numAttempts` above 0 as submitted.

A plain `Q01.SCORE` on an item selected more than once in a simultaneous part now reads the instance
submitted last instead of NULL. A time-up that submits items of a simultaneous part now runs the
test's outcome processing after it (§2.9), as `submit()` does.

Host entries: "Test outcome processing reads submitted responses only (roadmap 1, T8d3)" in
`plans/host-migration/citotestuit.md`, `kennisnet.md`, `examenkompas.md` and `peilinglezen.md`.
