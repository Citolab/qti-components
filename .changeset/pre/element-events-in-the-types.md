---
'@qti-components/elements': patch
'@qti-components/test': patch
'@citolab/qti-components': patch
---

Types: `qc-test-loaded`, `qc-item-rendered` and `qc-item-stimulus-place` are in the published event maps (#600). `PublicEventMap['qc-test-loaded']`, `PublicItemEventMap['qc-item-rendered']` and `addEventListener('qc-test-loaded', event => event.detail.title)` now type-check in a project that installs `@citolab/qti-components`; a `declare global` of your own for these events can go.
