---
'@qti-components/base': patch
'@qti-components/corrections': patch
'@citolab/qti-components': patch
---

An item shown again keeps its candidate-correction verdicts. With `showCandidateCorrection(true)` held on `qti-test`, an item that renders later got its answer back from the test's state, and that restore counted as a changed answer, so its verdicts went at once (a regression in `10.0.0-next.79`, from the fix for #255). The first answer an interaction takes over from its item, when it held none before, is now where it starts: the verdicts are judged for it. A changed answer still takes them away.
