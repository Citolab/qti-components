---
'@qti-components/portable-custom-interaction': patch
'@qti-components/elements': patch
'@citolab/qti-components': patch
---

An unanswered PCI no longer passes validation while its module is still loading. Until the PCI has loaded, an empty response is invalid and a response that is already there is valid; from then on its `checkValidity()` decides. A PCI that fails to load does not keep the item invalid.
