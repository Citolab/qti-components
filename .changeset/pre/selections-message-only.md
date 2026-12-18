---
'@qti-components/interactions-core': major
'@qti-components/order-interaction': major
'@qti-components/graphic-associate-interaction': major
'@qti-components/inline-choice-interaction': major
'@citolab/qti-components': major
---

**Breaking:** a custom validation message is read only under QTI's names, `data-min-selections-message` and `data-max-selections-message` (shared vocabulary §1.2.8.3). `data-min-associations-message` and `data-max-associations-message` (match, associate, gap match, graphic associate) and inline choice's `data-min-choices-message` are no longer read: an item that uses them gets the default message. `validityMessageAttributes()` is gone from the drag-drop interactions. See `plans/host-migration/upgrades.md` → Unreleased and `plans/qti-decisions.md` Q-71.
