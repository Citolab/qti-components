---
'@qti-components/corrections': minor
'@citolab/qti-components': minor
---

`showCorrectResponse(show)` and `showCandidateCorrection(show)` on the `qti-test` and `qti-item` that the corrections build registers (roadmap 5, phase 3). A host calls the host element instead of reaching into a container's shadow root for the item: `qti-test` applies it to every rendered item, `qti-item` to its item. What was asked holds until the next call, also through navigation and for an item rendered later; scorer view still shows the answer key.

Host migration: [citotestuit](../plans/host-migration/citotestuit.md), [kennisnet](../plans/host-migration/kennisnet.md).
