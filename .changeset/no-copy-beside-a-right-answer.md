---
'@qti-components/corrections': major
'@citolab/qti-components': major
---

**Breaking:** the corrections key `fullCorrectResponseOnlyWhenIncorrect` is removed (#599). A right answer never gets a copy with the correct response beside it.

- That was already the default. Delete the key from your `configContext`: it is no longer in `CorrectionConfig`, and is ignored at run time. A host that set it to `false` no longer gets a copy beside a right answer.
- Fix: an inline choice follows the rule too. It showed the copy beside a right answer whatever the setting, so the same word stood there twice.
- Fix: the drag questions (match, gap match, graphic gap match, associate, order) follow it too. Their answers were compared as one text with a list, so a right one counted as wrong: it got a copy, and the interaction's own verdict was `candidate-incorrect`. 7.x and 9.x have the same fault, so a host that upgrades sees these copies go.
- Fix: a graphic order counts the order. The right hotspots in a wrong order counted as right, so the candidate did not get the correct response.
- The overridable `withholdsFullCorrectResponseWhenCorrect` on the correction classes goes with it.

Host notes: `plans/host-migration/kennisnet.md`.
