---
'@qti-components/base': major
'@qti-components/test': major
'@qti-components/extended': major
'@citolab/qti-components': major
---

Host fields no longer override computed fields (roadmap 1, T2b). The fields a host passes per item through `initContext` on `test-navigation` now arrive under `data` on each `computedContext` item (`{}` when there are none), never at the item's top level, so a host field can no longer replace `sessionControl`, `adaptive`, `variables`, `externalScored` or any other field the test, the item or the candidate's state gives. A `<test-stamp>` template reads `activeItem.data.<field>`. A restored `testContext` item likewise contributes only the fields an item context holds. `externalScored` comes only from `external-scored` on the item's `SCORE` outcome declaration, and `<test-scoring-feedback>` and `<test-scoring-buttons>` both read that one typed field; a host that scores items by hand sets the attribute in `postLoadTransformCallback`. `ComputedItem` gains `data` and `externalScored` and loses `type`, which nothing set (host migration: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [ExamenKompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md)).
