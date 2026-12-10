---
'@qti-components/corrections': major
'@citolab/qti-components': major
---

A hand-scored extended text takes its verdict from the item's score. With `showCandidateCorrection(true)`, the item compares `SCORE` with `MAXSCORE` (set with `setOutcomes`): at or above `MAXSCORE` correct, `0` or below incorrect, in between partially correct, and no verdict when either is missing or `MAXSCORE` is `0`. A score set while the verdicts show updates them, and a changed answer takes the verdict away.

Breaking: the `candidate-correction` attribute on `qti-extended-text-interaction` (corrections build) is removed. Set the score with `setOutcomes` instead. See `plans/host-migration/kennisnet.md`, "A hand-scored open question takes its verdict from the score".

`CorrectionConfig` and `CorrectResponseMode` are now public types of `@qti-components/corrections`, so a host can type the corrections keys it passes through `configContext` without a cast.
