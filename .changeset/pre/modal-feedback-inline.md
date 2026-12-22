---
'@qti-components/elements': minor
'@citolab/qti-components': minor
---

`qti-modal-feedback` opens its dialog only right after response processing. When the candidate comes back to the question, or a saved state is restored, feedback that still applies shows inline below the question, without a dialog to close; before, the dialog opened over the question on every visit. The next attempt opens the dialog again. `qc-item-feedback-show` and `qc-item-feedback-hidden` are unchanged.

Host notes: `plans/host-migration/kennisnet.md`, `plans/host-migration/qti-player.md` → "Modal feedback shows inline when the candidate comes back".
