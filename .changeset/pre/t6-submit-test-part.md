---
'@qti-components/delivery': minor
'@citolab/qti-components': minor
---

`submitTestPart` (experimental): submits a part with simultaneous submission as a whole, as QTI 3 says (info model §2.8.2, §2.9; implementation guide §4.1). Every item the candidate opened has its one and only attempt counted (its responses were already processed in the background while the part ran), an item never opened is closed with its NULL responses and counts no attempt, and every item session ends closed; the effects ask for outcome processing once. A part with individual submission is refused. JSON vectors in `part-submission.vectors.json`. Nothing calls it yet; `qti-test` submits simultaneous parts with it from roadmap 1 T6.
