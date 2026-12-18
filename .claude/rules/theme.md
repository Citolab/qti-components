---
paths:
  - 'packages/qti-theme/**'
  - '**/*.styles.ts'
  - '**/*.css'
  - '.storybook/themes.css'
---

# Theme and design system

`packages/qti-theme/CONTRACT.md` is the reference and is normative; read the section before
changing what it covers. There is no Figma: code, CONTRACT.md and the Storybook theme editor are
the whole design system.

## What a host may rely on (frozen, CONTRACT §11)

Hosts style with tokens only (decided 2026-12-10, `plans/host-api-decisions.md` → Decided).

- The tier-1 `--qc-*` inputs, the eighteen `--button-*` slots and the component tokens an element
  documents with `@cssprop` (CONTRACT §8); `font-size` and `color-scheme` inherited from `qti-test`
  or `qti-item`; QTI element names (`qti-assessment-item-ref`, `qti-item-body`,
  `qti-feedback-block`) and the QTI shared vocabulary classes an item carries.
- Ours, not host API: parts and states (still documented, for the theme and our sheets), selectors
  on our tags, `--qti-*`, every layer (the brand layer too), the mixins, the shadow-DOM structure. A
  knob a host needs is never a public `--qti-*` or part: it inherits, reuses an input, derives in
  tier 2, or becomes a sheet or component token (`@cssprop`) before it becomes a new `--qc-*` input
  (CONTRACT §8, "What a host's look needs beyond tier 1").
- Renaming or removing a `--qc-*` input, a `--button-*` slot or a component token is a major (no
  alias: a host-migration entry names the new one); a new one is a minor; a changed default look is a minor, named
  under "Look" in its changeset.

## Always true

- States never change layout (§7); layout properties are rejected in the theme
  (`qti/no-layout-in-theme`, `qti/no-layout-in-transient-state`).
- Components work without the theme loaded.
- An unlayered host rule beats the theme.
- The parts/states vocabulary (§3) applies to every element in every package, `test-*` controls and
  qti-extended plugins included: one name one meaning, parts are nouns, states are `:state()`, every
  part and state documented with `@csspart` / `@cssstate`.

## Proof

- Generic checks over the CEM (planned, roadmap G5; not enforced yet): no-theme rendering, states
  never reflow, every `part=` and `:state()` documented.
- Every `--qc-*` set or read anywhere is in `packages/qti-theme/src/tokens/qc.tokens.json`, the one
  source of the tier-1 inputs (CONTRACT §8): `tools/build/tokens.spec.ts`. Add or change an input
  there and run `pnpm run tokens`; `pnpm run lint` fails while a generated part is stale.
- VRT is the corrections VRT suite, on the Kennisnet preset. The CONTRACT §6 guard for the §4 green, red and blue outcomes is
  missing today; G5 restores it. Contrast is axe `color-contrast` once the accessibility gate is on
  (G4). Forced colours are deferred.
- Brand presets and full flows are tested in qti-player, not here.
- Check the silent failures in CONTRACT §10 in a browser; they pass lint and tests.
