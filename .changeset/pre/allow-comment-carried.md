---
'@qti-components/delivery': minor
'@qti-components/base': minor
'@qti-components/test': minor
'@citolab/qti-components': minor
---

`allow-comment` is carried (roadmap 1, T3c): a host or plugin sends `qc-test-update-comment` `{ itemId, comment }` from inside `<test-navigation>` (`null` clears it); the comment is kept in the item's state, in `QtiTestState` (`test.items[].comment`, also read by `stateFromContexts`) and on the `computedContext` item (`comment`). It is refused, with a warning, unless the item's `allow-comment` allows it and its session is interacting: the new `rules.mayComment` (`itemRules` in `@qti-components/delivery`, with vectors). New spec stories show `validate-responses`, `allow-skipping="false"` and `allow-comment` in a test.

Host migration: "The candidate's comment under `allow-comment`" (recommended) in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.
