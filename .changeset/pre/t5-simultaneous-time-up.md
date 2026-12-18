---
'@qti-components/test': minor
'@citolab/qti-components': minor
---

When a `max-time` runs out in a part with `submission-mode="simultaneous"` (roadmap 1, T5 follow-up on T6), the items under the limit are now submitted before their sessions close: each opened item's one attempt is counted (`numAttempts` 1, `completionStatus` `completed`), as when the candidate hands in the part, and nothing is scored again, since those answers were scored as they changed. Before, they closed with no attempt counted, and a later `submit()` left them so. A limit on the test or on that part submits the whole part and sends `qc-test-part-submitted`; one on a section or an item submits only its items. Documented on the site's qti-test → Time limits page. Host migration: [kennisnet](../plans/host-migration/kennisnet.md), [citotestuit](../plans/host-migration/citotestuit.md), [peilinglezen](../plans/host-migration/peilinglezen.md), [examenkompas](../plans/host-migration/examenkompas.md), [qti-player](../plans/host-migration/qti-player.md), all "nothing required".
