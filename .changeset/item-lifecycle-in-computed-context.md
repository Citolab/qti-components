---
'@qti-components/delivery': minor
'@qti-components/base': minor
'@qti-components/test': minor
'@citolab/qti-components': minor
---

Every item in `computedContext` carries `lifecycle`, its session's state in QTI's item session lifecycle, and `rules`, what the session may do now (`attemptsLeft`, `mayEndAttempt`, `maySubmit`, `maySkip`, `mayShowFeedback`, `mayBeginReview`, `mayBeginSolution`, …), following `qti-item-session-control` only. `test-navigation` moves each session through the lifecycle table as items come on screen, attempts end and the candidate moves on; host data never overrides either field. Nothing reads them yet: `done` and the attempts lock keep their rules (roadmap 1, T3b2a). `@qti-components/delivery` adds `followItemSession`, `endItemAttempt` and `seedItemLifecycle`, with vectors.

Host migration: "Each item's `lifecycle` and `rules` in `computedContext`" (recommended) in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.
