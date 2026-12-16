---
'@qti-components/test': patch
'@qti-components/item': patch
'@citolab/qti-components': patch
---

Docs: every event and property that `plans/host-api.md` lists for `<qti-test>` and `<qti-item>` now has its description in the custom-elements manifest (`@citolab/qti-components/custom-elements.json`), and so in editor hovers and the docs site's API reference: the events `<qti-test>` and `<qti-item>` send are documented on the element, a mixin's members take their text from its interface (`state`, `clock`, `configContext`), and `getOutcome`, `postLoadTransformCallback` and `postLoadTestTransformCallback` are described. No behaviour changes.
