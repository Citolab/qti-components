---
'@qti-components/base': minor
'@qti-components/theme': patch
'@qti-components/item': patch
'@qti-components/corrections': patch
'@citolab/qti-components': minor
---

What the host API shrink (roadmap 5, phase 10) takes out of the public surface, and one field it adds. All of it came in during the 10.0 prereleases, so nothing needs an alias.

- `ComputedItem.hasCorrectResponse` is typed and documented: true when a response declaration of the item has a correct response, or a mapping or area mapping with an entry. It was already set once the item is fetched; `<test-stamp>` templates read it as `item.hasCorrectResponse`.
- `computedItemContext` moves from `@qti-components/base` to `@qti-components/base/internal` and leaves the umbrella's root: it is internal, like consuming `computedContext` as a Lit context. Our item plugins import it from there.
- `--qc-color-order-placed`, `--qc-color-order-placed-content` and `--qc-color-order-placed-border` are no longer tier-1 inputs. A placed order chip keeps the chip's look; tokens only, so a host has no other knob for it (`plans/host-api.md` → Decided, "The shrink").

Host-migration entries: `plans/host-migration/qti-player.md` (stamp fields).
