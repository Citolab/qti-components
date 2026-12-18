---
'@qti-components/base': patch
'@citolab/qti-components': patch
---

Interactions work again in older Chrome (125 and earlier). An interaction that had no element of its own to attach its validation message to passed itself as the anchor, and those browsers reject that with a `NotFoundError`. The error broke the inline choice, select point and position object interactions, and a choice interaction without choices. Now no anchor is passed in that case, and the browser attaches the message to the interaction itself, as before.
