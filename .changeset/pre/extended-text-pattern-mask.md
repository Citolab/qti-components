---
'@qti-components/extended-text-interaction': patch
'@qti-components/text-entry-interaction': patch
'@qti-components/interactions-core': patch
'@citolab/qti-components': patch
---

Extended text checks `pattern-mask` the way text entry does: whether or not the item has a `data-patternmask-message`, against the whole response (an alternation such as `cat|dog` no longer matches `cats`), and a mask that is not a regular expression accepts no response instead of throwing (Q-55 in `plans/qti-decisions.md`). The check is shared from the interactions core.
