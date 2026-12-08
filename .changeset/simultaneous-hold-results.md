---
'@qti-components/test': major
'@qti-components/elements': minor
'@qti-components/delivery': minor
'@citolab/qti-components': major
---

In a test part with `submission-mode="simultaneous"` the results of the background response processing are held until the part is submitted (QTI 3 info model §2.8.2): before `submit()` or time-up an item's outcomes, a `qti-printed-variable` and the test's outcomes keep their values, and no `qc-item-outcomes-changed` is sent. The held outcomes are kept per item in the state, `QtiTestStateItem.pendingOutcomes` and `ItemDeliveryState.pendingOutcomes` (new, optional), so a resumed part still scores the items not opened again; `submit()` and time-up apply them before `numAttempts`, `completionStatus` and the test's outcome processing. `qti-response-processing`'s `processResponse({ numAttempts, endsAttempt: false })` returns the outcomes instead of sending `qc-item-set-outcomes`. A host that reads scores from a saved state must save it after `submit()`. Host migration: the "A simultaneous part holds its scores until it is submitted" entries in [CitoTestUit](plans/host-migration/citotestuit.md), [Examenkompas](plans/host-migration/examenkompas.md), [Kennisnet](plans/host-migration/kennisnet.md), [PeilingLezen](plans/host-migration/peilinglezen.md) and [qti-player](plans/host-migration/qti-player.md). Decision: `plans/qti-decisions.md` Q-3.
