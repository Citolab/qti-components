---
'@qti-components/elements': minor
'@qti-components/test': minor
'@citolab/qti-components': minor
---

New hook `qc-item-stimulus-place` (#573): before a `qti-assessment-stimulus-ref` loads its text, it sends this cancelable event, `detail` `{ identifier, href, element, item }` (`item` is the item's identifier, `href` the URL that would be loaded). Cancel it and place the text yourself, for example in a column beside the questions, once per `href`, with `detail.element.updateStimulusRef(target)`; nothing of ours then loads it, and a test does not wait for it. Not cancelled, the text goes where it did before. It replaces listening to the internal `qti-assessment-stimulus-ref-connected`, which is still sent until 11. Host notes: [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md).
