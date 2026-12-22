---
'@qti-components/order-interaction': minor
'@qti-components/interactions-core': minor
'@qti-components/interactions': minor
'@citolab/qti-components': minor
---

`qti-order-interaction` reads QTI's `min-choices` and `max-choices` (info model §5.97), as `minChoices` and `maxChoices`. Without `min-choices` every choice must be ordered for a valid response and `max-choices` is ignored; before, an order was valid once one choice was placed. `min-associations`, `max-associations` and their `data-*-associations-message` attributes are no longer read on order, with no alias; the messages are `data-min-selections-message` and `data-max-selections-message`. The drag-drop mixin gets `validityMessageAttributes(kind)` so an interaction can name its own message attributes. Host migration: the "Order reads only `min-choices` and `max-choices`" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen, qti-player).
