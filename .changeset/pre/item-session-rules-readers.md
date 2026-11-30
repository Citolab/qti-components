---
'@qti-components/base': minor
'@qti-components/test': minor
'@qti-components/corrections': minor
'@qti-components/delivery': minor
'@citolab/qti-components': minor
---

Item session control follows QTI 3 only (roadmap 1, T3b2b). `<test-end-attempt>`, `<test-next>`, `<test-prev>`, `qti-feedback-*`, the attempts lock and the corrections overlay read each item's `rules` instead of working the rules out themselves; the score decides nothing:

- `computedContext` items' `done` means the item session is over (attempts used, a completed adaptive item); a right answer with attempts left keeps End Attempt enabled.
- Next in a linear part with individual submission ends the attempt the candidate did not end and leaves the item; it waits only while `allow-skipping="false"` has no answer or `validate-responses` an invalid one, and `navigateTo` is refused the same way (`qc-test-navigation-failed`, `details: { reason, itemId }`).
- `allow-skipping="false"` refuses only a skipped item; an invalid answer is `validate-responses`'.
- A completed adaptive item is locked; with `show-solution` the correct response shows once the attempts are used.
- Feedback after the last attempt follows `show-feedback` from the item's session, without showing for a moment while the context catches up.

`@qti-components/delivery` (0.x, breaking): `ItemSession` gains a required `adaptive`, so `followItemSession` re-seeds a session whose item turns out adaptive; the `follow` and `endAttempt` vectors carry it. Host migration: "Item session control follows QTI: no "optimal" stop, linear Next ends the attempt" in `plans/host-migration/{citotestuit,examenkompas,kennisnet,peilinglezen}.md`.
