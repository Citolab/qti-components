# QTI-Editor

Baseline: two repositories.

- [qti-editor](https://github.com/Citolab/qti-editor), the packages (`@citolab/prose-qti`,
  `prose-extensions`, `prose-qti-node`) and their example app and e2e harness, on
  `@citolab/qti-components` `^9.1.0` (the `catalog:` in `pnpm-workspace.yaml`).
- `qti-editor-full-assessment`, the editor application extracted from it, on
  `@citolab/qti-components` `^8.0.0` and `@qti-components/item` `^1.4.2`. Its item preview is an
  iframe (`src/preview-entry.ts`) that the editor posts the authored XML to.

What the editor uses of the host API, surveyed 2026-12-18 by reading source:

- the packages: `qtiTransformItem()` from `@qti-components/transformers` (`parse`, `load`) to
  import an item (`packages/prose-qti/src/item-roundtrip/import.ts`), the interactions and
  `@qti-components/theme/item.css`; the e2e runtime harness (`apps/e2e/stories/runtime-harness.ts`)
  renders a bare `qti-assessment-item` in an iframe, without `qti-item` or `item-container`.
- the application's preview: `<qti-item>` › `<item-container>`, `itemXML` on the container,
  `processResponse(true, true)`, `getOutcome('SCORE' | 'MAXSCORE' | 'completionStatus')` and
  `showCorrectResponse(show)` on the inner `qti-assessment-item` (the corrections build), found
  through the container's shadow root.

### `<qti-item>` has the shape of `<qti-test>`; `item-container` loads nothing of its own (roadmap 5, phase 8)

Status: breaking (the application's preview)
Members: `item-container` `itemXML` (removed), `qti-item` `xml`, `item`, `endAttempt()`,
`getOutcome()`, `showCorrectResponse()`, `qc-item-loaded`
Do: in `src/preview-entry.ts`, the preview renders nothing on 10.0 until it changes:

- `container.itemXML = event.data.xml` (`:133`) becomes `qtiItem.xml = event.data.xml` on the
  `<qti-item>` (`:99`); `item-container` keeps its place inside it, with no property set. A new
  `xml` replaces the item as `itemXML` did.
- `getAssessmentItem()` (`:106-110`) becomes `qtiItem.item`: no walk through the container's shadow
  root.
- The simulated end of an attempt (`:136-146`) can be `qtiItem.endAttempt()`, which calls the
  item's `processResponse()`; keep the check for `qti-response-processing` before it. Read the
  score after it with `qtiItem.getOutcome('SCORE')` (and `MAXSCORE`, `completionStatus`).
  `processResponse()` is internal from 10.0 (see the entry at the end).
- `showCorrectResponse(show)` (`:150`) can be called on the `<qti-item>` itself, with the
  corrections build as now.
- To post the score as the candidate answers, or to know when a new XML has rendered, listen for
  `qc-item-loaded` and `qc-item-state-changed` on the `<qti-item>`.

Behaviour change: an item set through `xml` is now shuffled like one loaded from `src`; with no
seed given it uses a fixed one, so a `shuffle="true"` interaction shows the same order on every
render of the same XML, but not the authored order. An author who wants to check the authored
order sets `shuffle="false"` while editing.

The packages need nothing: `qtiTransformItem` and the interactions are unchanged, and the runtime
harness uses no `qti-item`. They move to 10.0 with the rest of this file's entries.
Evidence: read from `qti-editor-full-assessment/src/preview-entry.ts`,
`qti-editor/packages/prose-qti/src/item-roundtrip/import.ts` and
`qti-editor/apps/e2e/stories/runtime-harness.ts`; searched both repositories for `item-container`,
`itemXML`, `item-url`, `QtiTestStateItem`, `ItemTransformDetail` and the `item-*` request names;
not run

### 10.0 without the 9.x names (roadmap 5, phase 26 part A)

Status: breaking
Members: `processResponse()` on the item, `:state(drag)`, `:state(placeholder)`
Do: The rows of `plans/host-api.md` → Removed in 10.0 are the whole map. Nothing below warns any more:
an old name is not sent, not handled, not read; a removed property is simply not there.

- `processResponse(true, true)` on the item (the full-assessment preview, and 4 places in
  `qti-editor/apps`) is internal now: call `qtiItem.endAttempt()`, which runs it with the same
  arguments. This replaces the line above that says it keeps working.
- The editor CSS on our chips: `:state(drag)` (6) → `:state(chip)`, `:state(placeholder)` (1) →
  `:state(used)`. Parts and states are ours, not host API; the editor keeps the risk, as for its
  other selectors on our elements.

Evidence: counted by searching both repositories (2026-12-18), not run

### Order renders as a bank and one sortable list (feat/order-interaction-dnd-ux)

Status: behaviour change
Members: `qti-order-interaction` (its look and drag), `transformer.extendElementName`, the class `extend:slots` (which the host's item transform reads with `transformer.extendElementsWithClass()`), the component token `--qc-order-list-max-height`
Do: check the item preview of order items: `qti-order-interaction` is now the list, and `qti-order-interaction-slots` the fixed slots the editor may have styled or measured (`DropzoneAutoSizeMixin`, the order stylesheet). An author who wants the slots in delivery adds the class `extend:slots`, which the editor should keep on the element.
Evidence: not surveyed
