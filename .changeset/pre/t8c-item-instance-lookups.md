---
'@qti-components/base': patch
'@citolab/qti-components': patch
---

`qti-variable` looks up a variable of one instance of an item selected more than once
(`with-replacement`) as `ITEMREF.n.VAR`, e.g. `Q01.2.SCORE` for the clone `Q01#2` (QTI 3 info model
§7.47). A plain `Q01.SCORE` on such an item is NULL, with a console warning, instead of the first
instance's value. An item-ref or variable identifier with a `.` in it now resolves too: the item-ref
is the longest prefix that names one, and the rest is the variable (roadmap 1 T8c).
