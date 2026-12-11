---
'@qti-components/corrections': patch
'@qti-components/item': patch
'@qti-components/test': patch
'@qti-components/theme': patch
'@qti-components/interactions-core': patch
'@citolab/qti-components': patch
---

Fixes three bugs in 10.0 (`next`):

- A `qti-outcome-declaration` or `qti-response-declaration` with a `view` is never shown (#541). The
  `view` on a declaration says who may read its value. Hosts that hid declarations with a rule of their
  own can drop it: [qti-player](plans/host-migration/qti-player.md).
- An empty `qti-rubric-block` (no content in its `qti-content-body`) takes no space in the theme
  (#542). See [qti-player](plans/host-migration/qti-player.md).
- A changed answer takes a choice's or text entry's candidate-correction verdicts away, whichever way
  it changed: the candidate, the item's variables, the test's state, or a write to `response` (#255).
  The verdicts are not judged again for the new answer; show candidate correction again to do that.
  Drag-and-drop interactions are not covered yet.
