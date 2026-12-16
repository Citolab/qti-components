---
'@qti-components/associate-interaction': patch
'@qti-components/interactions-core': patch
'@qti-components/media-interaction': patch
'@qti-components/slider-interaction': patch
'@qti-components/upload-interaction': patch
'@qti-components/elements': patch
'@qti-components/processing': patch
'@qti-components/test': patch
'@citolab/qti-components': patch
---

Docs: every QTI 3 attribute of an element we register is now described in the custom-elements manifest (`@citolab/qti-components/custom-elements.json`), so in editor hovers and the support matrix: what the element does with it, or `Not implemented.` and what QTI means by it. Among them: `autostart`, `loop`, `min-plays` and `max-plays` on `qti-media-interaction`, `orientation`, `reverse` and `step-label` on `qti-slider-interaction`, `type` on `qti-upload-interaction`, and `match-group`, `template-identifier` and `show-hide` on the choice elements, which are not implemented; `shape`, `coords` and `match-max` on the hotspots, and `shuffle` on `qti-associate-interaction` (applied by the transform), which are. `qti-simple-choice` no longer documents `template-identifier` and `show-hide` as working. No behaviour changes.
