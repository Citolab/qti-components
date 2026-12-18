---
'@qti-components/test': major
'@citolab/qti-components': major
'@qti-components/base': patch
'@qti-components/corrections': patch
---

`view` is a property on `qti-test`, with a `view` attribute, as on `qti-item`: who looks at the test (`candidate` by default, `scorer`, …). It shows the matching `[view]` content and reaches plugins as `computedContext.view`. It is an input, never stored in `state` and not reflected. The `qc-test-switch-view` request sets it.

**Breaking:** `sessionContext.view` follows `view` and is never read back. Assigning a `sessionContext` with another `view` no longer switches the view (set `view` instead), and restoring a session context no longer resets it.

`testContext` and `sessionContext` on `qti-test`, and the `TestContext`, `ItemContext` and `SessionContext` types, are deprecated and go in the next major. Reading them keeps working. Use `state` to persist, `computedContext` in a plugin, and `item(id)` for one item. `computedContext` keeps its name. Host migration: the "`testContext` and `sessionContext` deprecated; `view` on `qti-test`" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen).
