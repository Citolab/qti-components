---
'@qti-components/base': minor
'@qti-components/elements': minor
'@qti-components/interactions-core': minor
'@qti-components/text-entry-interaction': minor
'@qti-components/match-interaction': minor
'@qti-components/gap-match-interaction': minor
'@qti-components/graphic-gap-match-interaction': minor
'@qti-components/associate-interaction': minor
'@qti-components/upload-interaction': minor
'@qti-components/custom-interaction': minor
'@qti-components/portable-custom-interaction': minor
'@qti-components/test': minor
'@citolab/qti-components': minor
---

An empty answer is valid unless the item sets a minimum, as QTI says, so `validate-responses="true"` no longer keeps `<test-end-attempt>` disabled on it. This changes text entry, gap match, graphic gap match, associate, upload, custom interactions and PCIs. To refuse an unanswered item, use `allow-skipping="false"`.

- `min-associations` is 0 by default on gap match, graphic gap match and associate (it was 1).
- A `qti-match-tabular` follows `min-associations` and `max-associations` instead of asking for one answer per row. QTI's default maximum is 1, so a table with more rows to answer sets `max-associations`.
- Once loaded, a PCI is invalid only while its `checkValidity()` gives false, now also before the first answer; undefined is no verdict. While it is still loading, an empty response is invalid.
- `isDefaultResponse` is true for a multiple response that was given and emptied, so `allow-skipping="false"` refuses it.

What hosts do: [upgrades](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/upgrades.md), and per host [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).
