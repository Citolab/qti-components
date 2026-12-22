---
'@qti-components/processing': patch
'@citolab/qti-components': patch
---

Operators treat NULL as QTI does. `qti-match` gives NULL for an unanswered question, an emptied field or a missing correct response, where it gave false, logged an error or threw. `qti-not`, `qti-and` and `qti-or` give NULL when a NULL operand decides the result, so `qti-not` around the match of an unanswered question is no longer true. `qti-any-n` gives true or false when the other operands decide it. An empty container is NULL, like an empty string, also for `qti-is-null`; `qti-sum` no longer counts an empty string as 0, and `qti-string-match`, `qti-equal-rounded`, `qti-member` and `qti-delete` give NULL for a NULL operand.

Three bugs in the same operators: `qti-not` read the value `false` as true, `qti-match` took `{A,A,B}` and `{A,B,B}` for the same multiple response, and the result of a `qti-and` was lost in the operator around it.

`qti-map-response` and `qti-map-response-point` count a value that occurs more than once in a response once.

Scores, and the route through a test with pre-conditions or branch rules, can change for unanswered questions: see `plans/host-migration/upgrades.md`.
