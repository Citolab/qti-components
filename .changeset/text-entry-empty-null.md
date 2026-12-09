---
'@qti-components/text-entry-interaction': patch
'@citolab/qti-components': patch
---

An empty text entry is invalid when its response is null, as well as when it is the empty string. Before, an untouched or cleared field passed `validate()`.
