---
'@qti-components/extended': major
---

`<test-stamp>`'s view is typed and derived from `computedContext` (roadmap 1, T2a). `stampContext` keeps its keys (`view`, `test`, `activeTestpart`, `activeSection`, `activeItem`) and is exported as the `StampContext` type; it holds only the test part the candidate is in. The documented contract is `view`, `test.title`, `test.plugins`, `activeTestpart.items` (every item of the part in document order, each its computed entry without `variables`) and `activeItem`; other keys stay but are outside it. `test` now holds only `identifier`, `title` and `plugins` (no `view` or `itemElement`). The stamp's event is now `qc-stamp-context-updated`; `qti-stamp-context-updated` is sent next to it with the same `detail` until the next major (host migration: [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md)).
