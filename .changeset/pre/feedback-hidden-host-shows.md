---
'@qti-components/base': patch
'@qti-components/elements': patch
'@citolab/qti-components': patch
---

`qc-item-feedback-hidden` now also comes for feedback the host took over (it cancelled `qc-item-feedback-show`), when that feedback no longer applies: its condition turned false, also after a reset. A host that shows feedback in its own place adds it on show and removes it on hidden, and no longer has to rebuild the condition itself. Not sent when the item leaves the page: clear on `qc-test-navigation-started`. A repeat attempt with the same outcome still sends neither.

Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/qti-player.md` → "Feedback you took over is hidden too".
