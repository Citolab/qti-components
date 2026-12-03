---
'@qti-components/test': minor
'@citolab/qti-components': minor
---

`qti-test` takes the test's URL as `src`: `<qti-test src="assessment.xml"><test-container></test-container></qti-test>`.
Changing `src` loads another test. `test-url` / `testURL` on `test-container` is a deprecated alias,
used while the test has no `src` and removed in 11; it warns once per container. Host migration:
[CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md),
[Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).
