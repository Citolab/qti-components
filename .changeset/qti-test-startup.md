---
'@qti-components/test': major
'@qti-components/base': minor
'@citolab/qti-components': major
---

`qti-test` starts by itself. `navigate` defaults to `item`: once the test has loaded and its
`state` has settled, it opens `start-at` (a new attribute, a deep link), else the saved position,
else the first item the candidate can reach, with one navigation. `state` may be a promise: the
test waits for it before it selects and shuffles, so item 1 never shows before the saved item; a
promise resolving to `null` is a first start, one that rejects starts fresh and sends
`qc-test-state-refused`. The state keeps the seed the test was shuffled with (`session.seed`, the
host's or one from the test's URL), and on resume it wins over `qtiContext`; items shuffle their
choices with it too, so a session started without a seed sees another choice order once after the
upgrade. In a linear part `start-at` is used only where the candidate may be anyway.
`navigate = null`, "do not start", is deprecated and warns once.

Breaking for hosts that navigate on load themselves with `navigate` unset: assign `state` instead.
Host migration:
[CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md),
[Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md),
[Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md),
[PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md),
[qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).
