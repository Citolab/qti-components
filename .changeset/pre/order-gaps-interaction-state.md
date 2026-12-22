---
'@qti-components/order-interaction': major
'@qti-components/interactions-core': minor
'@qti-components/interactions': major
'@citolab/qti-components': major
---

`qti-order-interaction`'s response is QTI's ordered response: the placed choices in slot order, without the slots left open (`['A']`, not `['', '', 'A']`; `[]` when nothing is placed). A slot left open before a placed choice is the interaction's state: the positions as JSON (`'["","","A"]'`, `null` without a gap) in the item's `state` under the response identifier and in `interactionState` of `qti-test`'s `state`, so a resume shows the gaps again. A 9.x state with `['', '', 'A']` still restores with its gaps. The drag-drop mixin's `saveResponse` takes the interaction state as a second argument. Host migration: the "An order's response has no gaps" entries in [CitoTestUit](plans/host-migration/citotestuit.md), [Examenkompas](plans/host-migration/examenkompas.md), [Kennisnet](plans/host-migration/kennisnet.md), [PeilingLezen](plans/host-migration/peilinglezen.md) and [qti-player](plans/host-migration/qti-player.md). Decision: `plans/qti-decisions.md` Q-1.
