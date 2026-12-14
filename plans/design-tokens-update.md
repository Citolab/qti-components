# Design tokens update

Status: decided and built 2026-12-14 (roadmap 5 phase 23, issue #571), not as proposed here. What
shipped and what was rejected is `host-api.md` → Decided, "Tokens for the button box and for
feedback"; this page stays as the proposal it was. In short: §1 shipped as five `--button-*` slots
(new names, not `--test-button-*`); §2 became three optional feedback inputs a host sets per
feedback element (no `--qc-depth` shadow, no `bubble | callout` keyword, no verdict read from a
class); §3 dropped (a `qc-` name is an input, never declared by the theme); §4 not done. The
evidence below was counted before qti-player dropped every `::part()` rule (qti-player 4db6d37).

## Why

10.0 makes parts internal: a host may style with tokens, and a `::part()` rule may break in any
minor. Hosts still reach a few looks only through `::part()`, so each of those needs a token, a
derived value hosts may read, or a decision that hosts do not get it (ROADMAP.md → "Left before
10.0", the `::part()` decision; "Not yet in a sub-roadmap", the tokens row).

Evidence, qti-player's examples on `10.0.0-next.81` (other hosts not audited yet):

- `::part(button)`, 12 rules (`examenkompas`, `wikiwijs`, `facet`, `formatief`): `padding`,
  `padding-inline`, `min-inline-size`, `min-block-size`, `border-width`, `justify-content`, `gap`,
  `font-size`, `font-weight`, `border-color`.
- `::part(feedback)`, five pages (`rekenen`, `adaptief-item`, `adaptief-toets`, `formatief`,
  `vraagtypen`): `box-shadow: none`, then a callout of their own: an accent border on the start
  side, a 12% tint of the verdict colour, their own padding and margin (`rekenen/index.html:114`).
- Every page derives `page` and `line` itself with the same `color-mix` as the theme's
  base-200/300 (qti-player `CLAUDE.md`, Themes).

## How a token is chosen

A token is a decision a brand makes, not a CSS property.

1. Start from real brands (CitoTestUit, Examenkompas, Wikiwijs, Kennisnet), not from the CSS: what
   differs between them is a candidate; what no brand changes gets no token.
2. One input per decision; derive the rest (`color-mix`, `calc()`). A brand picks "rounded" once.
3. Three layers: tier-1 inputs (a brand sets them; one changes more than one component), derived
   roles (internal), component tokens (one element's knob, host API through `@cssprop`).
4. A token earns its place by evidence: two hosts need it, or every brand decides it. A one-off
   becomes a component token, or a no.
5. Measured by the brand presets in VRT and by the override rules a host still writes; that number
   goes towards zero.

## Where we stand

Tier-1 today: 34 (25 core, 9 optional; `host-api.md` → "`--qc-*` variables"). Compared, from
memory and to check: daisyUI 5 about 28, Vaadin Lumo 150 or more, Shoelace / Web Awesome several
hundred, Material 3 about 50 colour roles plus a type scale. We theme one kind of content inside a
host's page, so inputs, not scales: daisyUI's size is the right one.

## The changes

### 1. Button component tokens (4)

On the existing `--test-button-*` slots the controls read, not tier-1:

| Token                          | For                                 | Today in qti-player                      |
| ------------------------------ | ----------------------------------- | ---------------------------------------- |
| `--test-button-padding-inline` | `padding`, `padding-inline`         | examenkompas, wikiwijs, facet, formatief |
| `--test-button-min-size`       | `min-inline-size`, `min-block-size` | examenkompas, facet, formatief           |
| `--test-button-border-width`   | `border-width`                      | examenkompas                             |
| `--test-button-justify`        | `justify-content`, `gap`            | examenkompas and wikiwijs question lists |

No token for `font-size` and `font-weight` (the buttons inherit the text size since phase 10; set
it on the element) nor `border-color` (it has its slot). Names to settle against the slots
CONTRACT §8 lists.

### 2. Feedback: `--qc-depth` drives its shadow; `--qc-feedback-style`

- The feedback shadow (`--qti-feedback-shadow`, `qti-variables.css:124`, a hard line under the
  bubble on block, inline and modal) ignores `--qc-depth`, which CONTRACT documents as the shadow
  strength. A bug: it follows `--qc-depth` like every other shadow, so a flat brand
  (`--qc-depth: 0`) loses it without a rule of its own. No `--qc-feedback-shadow` token.
- `--qc-feedback-style: bubble | callout`, tier-1, optional; `bubble` (today's look) when unset.
  `callout` paints an accent border on the start side and a tint of the verdict colour, no
  shadow. The accent is the verdict the block carries (`qti-feedback-correct` →
  `--qc-color-success`, …), so no accent token. Built with a container style query on the
  feedback part (`@container style(--qc-feedback-style: callout)`): custom properties inherit
  into the shadow root and every element is a style container. The first keyword token: a
  decision of its own in CONTRACT §8.
- To check first: browser support for style queries against our support list and
  `test-feature-support-check` (Chromium 111+ and Safari 18+ from memory; Firefox not known). Where
  they are missing the bubble shows: the look degrades, nothing breaks. Rejected fallback, kept
  for that check: a number switch (`--qc-feedback-callout: 0 | 1`), like `--qc-depth` and
  `--qc-motion`, which works everywhere but reads worse.

### 3. Derived values hosts may read

`--qc-color-base-200`, `--qc-color-base-300` and the resolved `--qc-color-border` published as
outputs: a host reads them (its page background, its lines) and never sets them. qti-player's
pages then drop their own `color-mix` copies. No new inputs. CONTRACT §8 gets an "outputs" table.

### 4. Optional, before 10.0 or not at all: interaction tokens out of tier-1

Seven optional tier-1 inputs serve one interaction: drag and drop (`--qc-icon-drag`,
`--qc-size-drag-icon`, `--qc-color-drag-icon`, `--qc-color-chip-border`, `--qc-shadow-chip`) and
select point (`--qc-icon-marker`, `--qc-marker-anchor`). By the rule above they are component
tokens. Moving them leaves 25 core + 2 edges and focus + 1 feedback style = 28 tier-1 inputs.
Only before 10.0: after it a rename is a break. Cost: the old names stay as aliases for one major,
host-migration entries for the hosts that set them (CitoTestUit, the drag icon, likely; the
Wikiwijs pages and the Kennisnet preset set the chip tokens).

## Counts

|          | Tier-1 inputs                | Component tokens added | Outputs |
| -------- | ---------------------------- | ---------------------- | ------- |
| Today    | 34                           | —                      | —       |
| With 1–3 | 35 (+ `--qc-feedback-style`) | 4 button               | 3       |
| With 1–4 | 28                           | 4 button + 7 moved     | 3       |

## Not proposed

Secondary or accent colours (no host asks; Examenkompas' domain colours are host data through
`itemData`), a type scale (text inherits from the host), separate hover or selected colours
(derived from primary), the on/disabled looks of `test-*` elements (`[disabled]`, `[shown]`,
`[bookmarked]` are attributes of our own elements, host API already).

## Open

- Audit CitoTestUit's and Kennisnet's overrides before deciding; only qti-player was counted.
- Change 4: yes before 10.0, or no.
- Style-query support decides between the keyword and the number switch.
- Whether 1–3 ship before 10.0 (the `::part()` decision on ROADMAP.md → "Left before 10.0") or in
  10.x.
