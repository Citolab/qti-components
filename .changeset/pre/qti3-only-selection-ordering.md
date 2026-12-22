---
'@qti-components/transformers': patch
'@citolab/qti-components': patch
---

Selection and ordering at test load (`qtiTransformTest`) read only the QTI 3 element and attribute names. They no longer also match the QTI 2.x spellings `assessmentItemRef`, `assessmentSection`, `selection`, `ordering`, `itemSessionControl` and `keepTogether`. Only QTI 3 is supported; a test in 2.x names never rendered, so nothing that worked changes.
