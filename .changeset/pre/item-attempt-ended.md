---
'@citolab/qti-components': minor
'@qti-components/elements': minor
'@qti-components/test': minor
---

New `qc-item-attempt-ended` event: sent on the item after every counted attempt, once its outcomes are final, however the attempt ended (`<test-end-attempt>`, an end-attempt interaction, `processResponse()`, Next in a linear part, `submit()` of a simultaneous part). `detail` is `{ item, numAttempts, completionStatus }`. Not sent for a run that does not count or for `setOutcomes()`, and an unrendered item of a simultaneous part gets none (use `qc-test-part-submitted`). See the host migration note for adaptive items in `plans/host-migration/citotestuit.md`.
