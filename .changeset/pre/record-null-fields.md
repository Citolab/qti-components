---
'@qti-components/base': patch
'@qti-components/portable-custom-interaction': patch
'@citolab/qti-components': patch
---

A record response no longer keeps NULL fields. QTI has no NULL field, so a field with a NULL value is not part of the record, and a record without fields is NULL (1EdTech/qti-documentation#18):

- A field a PCI reports as `"base": null`, or as a list without values, is left out of the stored record. It was stored as `field: null`.
- A `qti-value` with no text in a record's `qti-default-value` is left out of the record. It was stored as `field: ''`.
- A record left with no fields is NULL. A PCI that reports only NULL fields (a graph with no points plotted) now leaves the response NULL, so `qti-is-null` on it is true and the item counts as unanswered. Before, the record of NULL fields counted as a response.

`qti-field-value` on a left-out field is NULL, as it was for a NULL field, so scoring a record that still has fields does not change.
