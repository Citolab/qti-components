---
'@qti-components/test': minor
'@qti-components/delivery': minor
'@citolab/qti-components': minor
---

When a `max-time` runs out without `allow-late-submission` (roadmap 1, T5b), `qti-test` ends what it limits through the item session lifecycle: the item on screen in an individual part is scored as it stands (once: not when it was scored already and its responses did not change), then every item session under the test, part, section or item-ref is closed and its item disabled, and `qc-test-time-up` (`{ scope, identifier }`, new) is sent once per limit, and again after a state whose time was up is restored. A closed item's `qc-test-end-attempt` is refused and its changes are not auto-scored. The test is not submitted: a host listens for the event, or places `<test-time-up>`. In `@qti-components/delivery`, `closedByTimeUp` and `timeUps` say which item instances and which levels a time-up ends, and `ItemSessionFacts.timeUp` closes a session (`followItemSession`, `endItemAttempt`) and seeds a restored one closed. New site page: qti-test → Time limits. Host migration: [kennisnet](../plans/host-migration/kennisnet.md), [citotestuit](../plans/host-migration/citotestuit.md), [peilinglezen](../plans/host-migration/peilinglezen.md), [examenkompas](../plans/host-migration/examenkompas.md), [qti-player](../plans/host-migration/qti-player.md), all "nothing required".
