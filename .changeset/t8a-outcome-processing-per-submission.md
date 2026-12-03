---
'@qti-components/test': minor
'@citolab/qti-components': minor
---

The test's outcome processing runs each time the candidate submits an item in an individual test part, right after the item's response processing (QTI 3 info model §2.9; roadmap 1, T8a). Branch rules and pre-conditions that read a test outcome now see the item just submitted, as implementation guide §4.5.3 orders it, and `getOutcome()` returns current test outcomes during the test, not only after `submit()`. Every run starts from the declared defaults, so a test outcome set from outside (`updateOutcomeVariable`) is replaced at the next submission. A simultaneous part is processed when the part is submitted (T6). No surveyed host reads test outcomes during the test, so no host has to change.
