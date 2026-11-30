---
'@qti-components/delivery': minor
'@qti-components/test': patch
'@citolab/qti-components': patch
---

Each item in a `DeliveryState` carries its session (roadmap 1, T3d): `lifecycle` (one of `ITEM_LIFECYCLE_STATES`), `numAttempts` (the attempts ended so far) and `completionStatus` (one of the new `COMPLETION_STATUSES`). `createDeliveryState` starts every item `initial`, with no attempts and `not_attempted`; `parseDeliveryState` refuses an item without them or with a value QTI does not have (0.x: the version stays 1, since nothing stores a `DeliveryState` yet). The internal conversion from a version 1 `QtiTestState` derives each item's state from its attempts, session control and position. What a session may do (the can* answers) stays derived (`itemRules`), never stored. The state vectors cover all of it.
