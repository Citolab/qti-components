---
'@qti-components/corrections': patch
'@citolab/qti-components': patch
---

Fix: showing the correct response of a select point item no longer draws a `shape="default"` area over the whole image (#618).

- The right areas show without it, and only they decide whether a point is marked right: a point that only the default area holds is marked wrong. Its score is unchanged.
- When the default area is the only one that earns points, the circles round the correct response show.

Host notes: `plans/host-migration/kennisnet.md`.
