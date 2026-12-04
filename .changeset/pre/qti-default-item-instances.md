---
'@qti-components/processing': patch
'@qti-components/base': patch
'@citolab/qti-components': patch
---

`qti-default` reads an item variable the way `qti-variable` does (QTI 3 info model §7.47):
`Q01.2.SCORE` is the default of the second instance of a `with-replacement` item, and an item-ref
or variable identifier with a `.` in it resolves. Before, it split on `.` and gave NULL for both.
