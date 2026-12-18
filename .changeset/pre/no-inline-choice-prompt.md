---
'@qti-components/base': major
'@qti-components/inline-choice-interaction': major
'@qti-components/item': major
'@qti-components/test': major
'@citolab/qti-components': major
---

**Breaking:** the `inline-choice-prompt` delivery option (`inlineChoicePrompt`, also as a `configContext` key) is removed from `qti-test` and `qti-item`. An inline choice's prompt is the item's `data-prompt`, else `select`. A host that wants its own prompt sets `data-prompt` in a `qc-item-transform` listener, where the item has none (#611). Host-migration entries: `plans/host-migration/{kennisnet,citotestuit}.md` → "No `inline-choice-prompt`", and `plans/host-migration/upgrades.md` → Unreleased.
