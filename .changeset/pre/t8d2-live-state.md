---
'@qti-components/test': major
'@citolab/qti-components': major
---

`qti-test` keeps the candidate's values in one live `DeliveryState` (roadmap 1, T8d2): each item's variables, interaction state and comment, and the test outcomes. `testContext` is derived from it after every write, at once, so the next rule of an outcome processing run reads the write before it; `state` reads its items and outcomes through the conversion and keeps the same JSON.

Breaking: `testContext` is read only. Assigning it restores nothing and logs a console warning; to resume, assign `state` (a 9.x context: `state = stateFromContexts(testContext, sessionContext)`). Fields a host writes onto its items are gone the next time the item changes. Its values are QTI's strings, as `state` always had them: a number passed to `updateItemVariables` reads back as `'3'`. `updateItemVariables` and `updateOutcomeVariable` keep working. Hosts: `plans/host-migration/citotestuit.md`, `kennisnet.md`, `examenkompas.md` and `peilinglezen.md` → "`testContext` is read only".
