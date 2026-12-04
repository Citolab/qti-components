---
'@citolab/qti-components': patch
'@qti-components/corrections': patch
'@qti-components/text-entry-interaction': patch
'@qti-components/order-interaction': patch
'@qti-components/match-interaction': patch
'@qti-components/gap-match-interaction': patch
'@qti-components/associate-interaction': patch
'@qti-components/test': patch
---

The core no longer knows the corrections package (roadmap 5 phase 3, #245). The rule that hides the
bank of an answer-key clone moved from the order, match, gap-match and associate interactions into
their correction classes, and the text-entry interaction's `answer-key` element is now rendered by
`QtiTextEntryInteractionCorrection` (the base renders nothing there; nothing filled it without the
corrections package). What a page shows is unchanged, with or without corrections. No host has to
change anything.
