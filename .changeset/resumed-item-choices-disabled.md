---
'@qti-components/interactions-core': patch
'@citolab/qti-components': patch
---

A resumed item whose attempts are used takes no answer. The item is disabled before its interactions first render, and a choice interaction (choice, hottext, hotspot, graphic order) passed `disabled` and `readonly` on to its choices only when they changed after that render, so its choices still took a click and changed the response. They now take it from the first render, with `:state(disabled)` and `tabindex="-1"`; a choice authored disabled in an enabled interaction stays so.
