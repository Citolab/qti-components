---
'@qti-components/extended': minor
'@citolab/qti-components': minor
---

`<test-item-link>` takes `disabled` (reflected), as the other test controls do: a click on a disabled link does not go to its item, and the link paints the disabled look and is announced disabled (`role="button"`, `aria-disabled`; a role the host sets is kept). A stamp template sets it per link with `?disabled="{{ … }}"`, for a host rule on which items the candidate may open (#569). Host notes: [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md) (replaces `inert` on the Wikiwijs pages), [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md).
