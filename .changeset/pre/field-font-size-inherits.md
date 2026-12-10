---
'@qti-components/theme': minor
'@citolab/qti-components': minor
---

The text entry's and extended text's field inherit the text size around them (it was a fixed `1rem`), like the buttons and the inline choice already did. A host sets `font-size` on `qti-test` or `qti-item` and every field follows; there is no size token (CONTRACT §8).

Look: a field in text set larger or smaller than `1rem` now writes at that size.
