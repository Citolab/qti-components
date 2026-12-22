---
'@qti-components/test': major
'@qti-components/delivery': minor
'@citolab/qti-components': major
---

`submit()` closes the item sessions of an individual test part, as it already does for a simultaneous one (QTI 3 info model §2.2.1). Items never opened are closed too, no attempt ends (an answer changed since its last check stays unscored), the part is listed in `submittedParts` and `activeTestpart.submitted` is true, and `qc-test-part-submitted` is sent for it with the items that had an attempt. A host that calls `submit()` on an individual part and lets the candidate go on must stop doing that.

Host notes: `plans/host-migration/kennisnet.md` → "submit() closes an individual part", `plans/host-migration/qti-player.md` → "submit() closes an individual part"; `plans/host-migration/peilinglezen.md` checked, no change.
