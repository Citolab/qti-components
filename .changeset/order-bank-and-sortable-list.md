---
'@qti-components/order-interaction': major
'@qti-components/interactions-core': minor
'@qti-components/theme': minor
'@qti-components/corrections': minor
'@qti-components/transformers': minor
'@citolab/qti-components': major
---

Order renders as a bank and one sortable list (decision Q-73).

- `qti-order-interaction` shows the choices in a bank and one list the candidate drags them into and reorders. While a card is held over the list the other cards make room, so the new order shows before the release; a card released outside the list goes back, and one dragged back to the bank leaves the list.
- A tap picks a card and a second tap places it (before or after the tapped card). On the keyboard, Enter on a choice adds it to the list; on a card in the list Space lifts it, the arrow keys move it one place, Space drops it, Escape restores the order and Delete takes it out. Every step is announced in a polite live region.
- The list scrolls itself while a card is held near its edge. `--qc-order-list-max-height` (new component token) gives it a maximum height.
- The response is unchanged: the identifiers in order, and none until a choice is in the list. A stored response with open slots (`['', '', 'A']`) restores without them; the list keeps no interaction state.
- The fixed slot per choice of 9.x is `qti-order-interaction-slots` (with its correction overlay): add the class `extend:slots` (which the host's item transform reads with `transformer.extendElementsWithClass()`) to an order, or call `transformer.extendElementName('qti-order-interaction', 'slots')`.

Look, for every drag-and-drop interaction (gap match, graphic gap match, match, associate, order):

- The slot a chip leaves in the bank and the place a dragged chip came from are an empty box with a dashed edge (was a tinted, inset hole). `--qti-placeholder-bg` and `--qti-placeholder-shadow` are removed.
- While a chip is dragged, every target it can go to has a darker dashed edge as well as its wash; a full target is hatched.
- A chip in flight is a little larger and tilted, turning around the point it was grabbed at.

Drag code (opt-in, `interactions-core`): a drag can start after a distance instead of a delay, so a press is a tap (`dragStartDistance`); hooks for an interaction's own keyboard model and drop target; auto-scroll, insertion-index and reach helpers.

Host notes: `plans/host-migration/upgrades.md` → Unreleased, and each host file → "Order renders as a bank and one sortable list".
