---
'@qti-components/base': patch
'@citolab/qti-components': patch
---

An interaction's `name` property reflects to the `name` attribute, as a native form control's does, so the form data follows a change of name. Before, setting `.name` left the form field under the old name.
