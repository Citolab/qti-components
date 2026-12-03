---
'@qti-components/delivery': minor
'@qti-components/transformers': major
'@qti-components/test': minor
'@citolab/qti-components': major
---

Sequencing between items follows QTI 3 implementation guide §4.5.3 and runs on the test model (roadmap 1, T8b). `@qti-components/delivery` gains `nextItem`, `firstItem` and `sequencingErrors` (with JSON vectors), and the test model gains each level's `preConditions`, `branchRules` and, on a section merged from a `qti-assessment-section-ref`, `fromSectionRef`; `qtiTransformTest` marks such a section `data-qc-section-ref`. Breaking: a test whose `qti-branch-rule` targets something QTI forbids (back, into another test part, a part rule to anything but a later part, or inside a referenced section from outside it; info model §2.8.3.2, §7.5; impl. guide §4.5.3) no longer loads. A test part's pre-conditions and branch rules now count when the candidate moves on to the next part, from the last item of a linear part or from anywhere in a nonlinear one, and on a fresh start. Host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md).
