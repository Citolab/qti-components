---
'@qti-components/base': patch
'@qti-components/elements': patch
'@qti-components/test': patch
'@citolab/qti-components': patch
---

An attempt that closes the item no longer shows a validation message. With `max-attempts="1"` and an invalid answer (`validate-responses="false"`, QTI's default), End Attempt showed "Please select at least 1 option." under an item the candidate could no longer change. The item now reports its validity after the attempt is processed, and only when it is still open; the same goes for an adaptive item that is completed and for `qti-end-attempt-interaction`. An interaction that becomes disabled takes away the message it was showing. With attempts left the message shows as before, and whether the attempt counts has not changed. Host notes: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [Peiling Lezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).
