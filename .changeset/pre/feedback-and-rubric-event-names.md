---
'@qti-components/base': major
'@qti-components/elements': major
'@qti-components/item': minor
'@qti-components/test': minor
'@citolab/qti-components': major
---

The feedback and rubric events have their final names (#603): `qc-item-feedback-show`, `qc-item-feedback-hidden` and `qc-item-rubric-place`. The prerelease names `qc-feedback-show`, `qc-feedback-hide` and `qc-item-rubric-placement`, and the `cito-*` names, are sent too until 11; cancelling works under each name.

**Breaking** for hosts on a 10.0 prerelease: `qc-item-feedback-hidden` (and so `qc-feedback-hide`) comes after the feedback is hidden and cannot be cancelled, it also comes when the candidate closes a modal, and `detail.itemIdentifier` is now `detail.item`. Subclasses of `QtiFeedback` override `feedbackHidden()` instead of `feedbackHiding()`.

Host migration: `plans/host-migration/qti-player.md` and `plans/host-migration/kennisnet.md`.
