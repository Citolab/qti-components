---
'@qti-components/interactions-core': patch
'@citolab/qti-components': patch
---

Drag-and-drop no longer animates a chip that has no size (0×0, e.g. in an answer-key copy that is not laid out yet): its FLIP scale was `NaN`, which Firefox logs as "Invalid keyframe value for property transform" (#610).
