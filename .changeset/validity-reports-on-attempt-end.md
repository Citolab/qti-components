---
'@qti-components/base': patch
'@qti-components/test': patch
'@citolab/qti-components': patch
---

`qti-test` reports validity when the candidate ends an attempt, by End Attempt or by Next in a linear individual part, as the 10.0 notes already said: an interaction with too few answers now shows its message then (in the way `validation-display-mode` sets). Until now it reported only when `reportValidityAfterScoring` was `true`. That key is deprecated and honoured until 11: `false` still keeps the report back. A response change scored in the background and a time-up report only with `true`, as before; a part handed in does not report. Host notes: [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [Peiling Lezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).
