---
'@qti-components/base': patch
'@qti-components/test': minor
'@citolab/qti-components': minor
---

`<qti-test>` sends `qc-test-transform` and `qc-item-transform` when the XML of the test, or of an item, is loaded and not rendered yet (#601). A listener changes it through `detail.transformer`, and holds the rendering with `detail.waitUntil(promise)`. The changes of every listener add up.

`postLoadTestTransformCallback` and `postLoadTransformCallback` are deprecated: they run after the listeners, warn once, and are removed in 11.

Host migration (recommended): the entry "The transform callbacks are events (#601)" in `plans/host-migration/` `qti-player.md`, `kennisnet.md`, `examenkompas.md`, `peilinglezen.md` and `citotestuit.md`.
