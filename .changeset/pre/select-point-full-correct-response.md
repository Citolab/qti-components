---
'@qti-components/corrections': minor
'@citolab/qti-components': minor
---

Fix: a select point item shows its right areas again with `correctResponseMode: 'full'` (#598).

- The right areas appear on the candidate's own image, as in 7.x. The copy of the image with one marker is gone, also for `show-full-correct-response`. An item that declares only an area mapping, without a correct response, showed nothing in this mode and now shows its areas.
- The areas show next to a right answer too, as in 7.x: they say how far the right place reaches.
- A point is judged by area, the way it is scored. A point inside a right area but not exactly on the declared point counted as incorrect for the interaction's own verdict (`:state(candidate-incorrect)`). An area mapped to 0 or less is no longer marked or shown as right.

Host notes: `plans/host-migration/kennisnet.md`.
