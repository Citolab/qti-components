---
'@qti-components/test': minor
'@qti-components/delivery': minor
'@citolab/qti-components': minor
---

`qti-test` has `showSolution(show, itemId?)`: a closed item whose `show-solution` is true enters QTI's solution state on request, and leaves it with `showSolution(false)`; the state holds while the candidate goes to other items and back. Anything else is refused with a warning. `delivery` has `showItemSolution`, the lifecycle table's `beginSolution` and `endSolution` for one item session. What the interactions show in the solution state comes in a later change (roadmap 5 phase 18; qti-decisions.md Q-56).
