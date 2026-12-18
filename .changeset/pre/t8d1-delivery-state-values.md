---
'@qti-components/delivery': minor
'@citolab/qti-components': minor
---

A `DeliveryState` holds the candidate's values (roadmap 1, T8d1): the test `outcomes`, and per item its `variables` as they are now (`{ identifier, type?, value }`, in the item's order, as `QtiTestState` keeps them), its `submitted` variables at the last submission (QTI 3 info model §7.47; null before the first), and its `interactionState` and `comment` when it has them. `createDeliveryState` starts them empty; `parseDeliveryState` checks them and refuses a state without them (0.x: the version stays 1, since nothing stores a `DeliveryState` yet). New exports: `DeliveryValue`, `DeliveryVariable`, `DeliveryOutcome`, `DeliveryVariableType` and `DELIVERY_VARIABLE_TYPES`. `qti-test` does not use them yet (T8d2).
