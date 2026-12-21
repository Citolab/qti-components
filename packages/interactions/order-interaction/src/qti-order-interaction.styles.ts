import { css } from 'lit';

import { boxSizing, validationMessage } from '@qti-components/base/internal';

/**
 * Layout and sizing only. Paint and state live in the theme.
 *
 * What left, and where it went — `styles/qti-theme/interactions/qti-order-interaction.css` and
 * `styles/overrides/kennisnet/qti/order-interaction.scss`:
 *
 *   [part~='drop'][active] / [enabled]     -> ::part(active) / ::part(enabled)
 *   [part~='drop']:has([part='drag'])      -> ::part(filled)
 *
 * They had to be rewritten, not relocated: an attribute selector and `:has()` cannot follow
 * `::part()`, so the drop's flags became part tokens (verified in Chromium, see setDropFlag).
 *
 * Two rules were deleted rather than moved, because neither did anything:
 *   - `background-color: var(--qti-background-color-active-droplist)` — that property is never
 *     defined anywhere in the repo, so the declaration was invalid at computed-value time.
 *   - `[part~='drop'][data-cross-slot-target]` — nothing has ever set that attribute.
 */
export default [
  boxSizing,
  validationMessage,
  // Not `dropRegion`: that sizes a drop to hold exactly one chip. Order's one drop is a list.
  css`
    /* The box this element already had. See the note in qti-match-interaction.styles.ts. */
    :host {
      display: block;
      position: relative;
    }

    [part~='bank'] {
      /* The bank, the same in every drag-drop interaction: flush with the container (no padding, no
         margin, no edge of its own), chips a --qti-gap apart. Its lit and ringed looks while a chip is
         in flight are the theme's ('::part(bank drag-active)', '::part(bank drag-over)'). */
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      flex: 1;
      gap: var(--qti-gap, 0.5rem);
      padding: 0;
      margin: 0;
      border: 0;
      border-radius: var(--qti-radius-box, 0.2rem);
    }

    :host([orientation='horizontal']) [part~='bank'],
    :host(.qti-orientation-horizontal) [part~='bank'] {
      flex-direction: row;
    }
    :host([orientation='vertical']) [part~='bank'],
    :host(.qti-orientation-vertical) [part~='bank'] {
      flex-direction: column;
    }

    [part='drops'] {
      min-width: 0;
    }

    /*
     * The list: the one drop target, a column (a wrapping row when horizontal) of cards a gap apart.
     * Positioned, because the insertion index is read from the cards' offsetTop/offsetLeft, which
     * are measured against it. Empty, it is one chip high (the measured chip size), so there is
     * somewhere to drop the first one. Past --qc-order-list-max-height it scrolls, and scrolls itself
     * while a card is held near its edge.
     *
     * Cards are not stretched to the list: a chip is the same size in the bank and in the list
     * (CONTRACT §7), which auto-sizing makes the widest choice's size.
     */
    [part~='drop'] {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--qti-gap, 0.5rem);
      /* Content-box, and one card high: the first card in fills the content box exactly, so it does
         not resize the list, whatever padding and edge the theme gives it. */
      box-sizing: content-box;
      min-height: var(--qti-dropzone-min-height, 2.5rem);
      max-height: var(--qc-order-list-max-height, none);
      overflow: auto;
      overscroll-behavior: contain;
      counter-reset: order-position;
      /* Room at the start for the position badges, which hang off each card's corner. */
      padding: var(--qti-gap, 0.5rem);
      padding-inline-start: calc(var(--qti-gap, 0.5rem) + 0.75em);
      padding-block-start: calc(var(--qti-gap, 0.5rem) + 0.5em);
    }

    :host([orientation='horizontal']) [part~='drop'],
    :host(.qti-orientation-horizontal) [part~='drop'] {
      flex-direction: row;
      flex-wrap: wrap;
    }

    /*
     * A card in the list: the chip, unchanged in size. The whole card is the handle. Its position is
     * a counter, drawn as a badge on its top-left corner, out of the flow so the card does not grow;
     * it is decoration, the order of the cards is what a screen reader reads.
     */
    [part~='chip'] {
      position: relative;
      overflow: visible;
      flex: none;
      counter-increment: order-position;
      touch-action: none;
    }

    [part~='chip']::before {
      content: counter(order-position);
      position: absolute;
      inset-block-start: -0.6em;
      inset-inline-start: -0.75em;
      display: grid;
      place-items: center;
      min-width: 1.5em;
      height: 1.5em;
      padding-inline: 0.25em;
      box-sizing: border-box;
      border-radius: 999px;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      pointer-events: none;
    }

    /* The card being dragged is its own placeholder: its position badge goes with its content. */
    [part~='chip'][part~='lifted']::before {
      visibility: hidden;
    }

    ::slotted(qti-simple-choice) {
      touch-action: none;
    }

    /* The visually hidden live region that announces each step. */
    [part~='announcer'] {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }

    [part='container'] {
      display: grid;
      grid-template-areas:
        'drags drops'
        'message message';
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: start;
      gap: 0.5rem;
    }

    slot[part~='bank'] {
      grid-area: drags;
    }

    [part='drops'] {
      grid-area: drops;
    }

    [part='message'] {
      grid-area: message;
      width: 100%;
      justify-self: start;
    }

    /*
     * The PLATFORM DEFAULT for container positioning, when the orientation is horizontal.
     *
     * Read that carefully, because the two things are separate axes in QTI 3 and this rule does not
     * merge them. Vocabulary §1.2.9.3 defines qti-choices-* as where the choices container sits
     * relative to the order-target container; orientation is how items flow WITHIN a container.
     * They compose: §1.2.9.2 Figure 73 is orientation="vertical" class="qti-choices-left" and
     * renders two COLUMNS SIDE BY SIDE — vertical does not stack the containers, and horizontal does
     * not imply that it should.
     *
     * What makes this rule legitimate is that §1.2.9.3 declines to specify the positioning at all
     * when no class is given: "In the absence of choices | order target container positioning,
     * delivery systems should render platform defaults." That default is ours, and for a horizontal
     * flow the useful one is stacked, because a row needs the width. An author who wants something
     * else says so with qti-choices-*, which is exactly what the spec provides it for — and those
     * rules below still win (see the source-order note).
     *
     * Side by side used to work here anyway, but only because a slot could be narrower
     * than the chip standing in it: the theme gave a placed chip width: 100%, so a 218px chip was
     * squeezed into a 184px track and three of them fitted in half the width. That squeeze is gone
     * (DROP-SIZING.md §5), and without it "van links naar rechts" collapsed to a single column,
     * because 384px cannot hold two 218px chips.
     *
     * Measured on ITEM013: side by side gives the slots 384px and one 384px track; stacked gives them
     * 800px and three 256px tracks, each wider than the chip. Vertical is untouched — one column is
     * what it wants, and the split suits it.
     *
     * Deliberately BEFORE the qti-choices-* rules below, not after. Those tie on specificity, so
     * source order decides: an author who writes qti-choices-left still gets it, and this is only the
     * default for an orientation that has no such class.
     */
    :host([orientation='horizontal']) [part='container'],
    :host(.qti-orientation-horizontal) [part='container'] {
      grid-template-areas:
        'drags'
        'drops'
        'message';
      grid-template-columns: minmax(0, 1fr);
    }

    :host(.qti-choices-top) [part='container'] {
      grid-template-areas:
        'drags'
        'drops'
        'message';
      grid-template-columns: minmax(0, 1fr);
    }

    :host(.qti-choices-bottom) [part='container'] {
      grid-template-areas:
        'drops'
        'drags'
        'message';
      grid-template-columns: minmax(0, 1fr);
    }

    :host(.qti-choices-left) [part='container'] {
      grid-template-areas:
        'drags drops'
        'message message';
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }

    :host(.qti-choices-right) [part='container'] {
      grid-template-areas:
        'drops drags'
        'message message';
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
  `
];
