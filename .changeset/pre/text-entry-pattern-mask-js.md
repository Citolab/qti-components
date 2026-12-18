---
'@qti-components/text-entry-interaction': patch
---

`pattern-mask` is checked in code, not through the input's `pattern` attribute. The browser rejected valid XML Schema regex such as an email pattern with a hyphen at the end of a class, so the constraint was silently dropped. The mask is still matched as a whole (Q-55 in `plans/qti-decisions.md`).
