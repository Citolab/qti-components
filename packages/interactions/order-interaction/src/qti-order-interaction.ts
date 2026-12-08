import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { property, state } from 'lit/decorators.js';

import { Interaction } from '@qti-components/base';
import {
  DragDropSlottedMixin,
  DragDropSlottedSortableMixin
} from '@qti-components/interactions-core/mixins/drag-drop-observables';

import styles from './qti-order-interaction.styles';

import type { PropertyValueMap } from 'lit';

/**
 * Order interaction: candidates arrange choices into a target sequence.
 *
 * @customElement qti-order-interaction
 *
 * @attr {string} response-identifier - Required. Identifier of the bound response variable.
 * @attr {'horizontal'|'vertical'} [orientation=vertical] - Layout direction of the drop
 *   sequence. Unlike on `qti-choice-interaction`, QTI does not deprecate this for order.
 * @attr {boolean} [shuffle=false] - Requests choice shuffling. Applied by the transform
 *   pipeline (`qti-transformers`), not by this element.
 * @attr {number} min-choices - Fewest choices the candidate must order for a valid response
 *   (QTI 3 info model §5.97). Unset: every choice must be ordered, and `max-choices` is ignored.
 * @attr {number} max-choices - Most choices the candidate may order, with `min-choices`. Unset:
 *   all of them. `min-associations` and `max-associations` are not read on order.
 * @attr {string} data-min-selections-message - Message shown when fewer than `min-choices` are
 *   ordered.
 * @attr {string} data-max-selections-message - Message shown when more than `max-choices` are
 *   ordered.
 * @attr {boolean} [auto-size-dropzones=true] - Extension, not QTI. Sizes every drop target to
 *   the widest chip so placement does not reflow the layout. On by default: an order slot is a
 *   socket cut to one chip, and both axes are measured (see DROP-SIZING.md).
 * @attr {boolean} [disable-animations=false] - Extension, not QTI. Disables the FLIP move
 *   animation.
 *
 * @slot prompt - The prompt shown above the interaction.
 * @slot drags - The draggable choice sources.
 *
 * @csspart container - The outer container wrapping the bank and the drops.
 * @csspart bank - The slot holding the unplaced chips (was `drags`).
 * @csspart drops - The drop-target region.
 * @csspart drop - Each individual drop target. Tokens: `filled`, `full`, `drag-active`, `drag-over`
 *   (a plain div cannot carry `:state()`, so the state names are part tokens here).
 * @csspart chip - A choice placed into a drop target (was `drag`).
 * @csspart message - Live validation message region (role="alert").
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 * @cssstate drag-active - A drag is in progress (was `dragzone-active`, `dragzone-enabled`).
 *
 * @public
 */
export class QtiOrderInteraction extends DragDropSlottedSortableMixin(
  // In the `extends` clause, not a `const`: the manifest analyzer follows only this form, and an
  // element behind a `const` inherits no attribute there (tools/cem/attribute-reads.spec.ts).
  DragDropSlottedMixin(Interaction, `qti-simple-choice`, `[part~='drop']`, `slot[part~='drags']`),
  '[data-draggable="true"]'
) {
  static override styles = styles;
  protected childrenMap: Element[];

  @state() protected nrChoices: number = 0;

  /** Fewest choices to order (QTI `min-choices`); null: every choice. */
  @property({ type: Number, attribute: 'min-choices' })
  public minChoices: number | null = null;

  /** Most choices to order (QTI `max-choices`), read only with `min-choices`; null: all of them. */
  @property({ type: Number, attribute: 'max-choices' })
  public maxChoices: number | null = null;

  /*
   * The drag-drop mixin's bounds are derived from `min-choices` and `max-choices` (QTI 3 info model
   * §5.97) and never read from `min-associations` / `max-associations`, which QTI does not define on
   * order (host-api.md → Decided, F-10). Redeclared without an attribute, so the association
   * attributes are neither observed nor reflected here.
   */

  /** The lower bound the drag-drop validation uses, from `min-choices` (unset: every choice). Not an attribute. */
  @property({ attribute: false })
  public override minAssociations = 0;

  /** The upper bound the drag-drop validation uses, from `max-choices` (0: no limit). Not an attribute. */
  @property({ attribute: false })
  public override maxAssociations = 0;

  /** orientation of choices */
  @property({ type: String })
  public orientation: 'horizontal' | 'vertical';

  override render() {
    const choices = Array.from(this.querySelectorAll('qti-simple-choice'));
    if (this.nrChoices < choices.length) {
      this.nrChoices = choices.length;
    }

    return html` <slot name="prompt"> </slot>
      <div part="container">
        <slot part="bank drags"> </slot>
        <div part="drops">
          ${[...Array(this.nrChoices)].map((_, i) => {
            const identifier = `droplist${i}`;
            // The chips are rendered here, from the interaction's placement map, rather than being
            // appended into this div by handleDrop. `data-declarative-drops` is what tells the
            // mixin to keep them in the map and leave this element's children alone.
            const drags = this._dragDrop?.nodesByTarget?.[identifier] ?? [];
            return html`<div role="region" part="drop" data-declarative-drops identifier=${identifier}>
              ${repeat(
                drags,
                node => node.getAttribute('identifier'),
                node => node
              )}
            </div>`;
          })}
        </div>
        <div id="validation-message" part="message" role="alert" style="display:none;"></div>
      </div>`;
  }

  // some interactions have a different way of getting the response
  // this is called from the drag and drop mixin class
  // you have to implement your own getResponse method in the superclass
  // cause they are different for some interactions.
  getValue(val: string[]) {
    return val?.map((v, i) => `${v} droplist${i}`) || [];
  }

  // some interactions have a different way of getting the response
  // this is called from the drag and drop mixin class
  // you have to implement your own getResponse method in the superclass
  // cause they are different for some interactions.
  // MH: is this function called? Shouldn't we use getValue?
  protected getResponse(): string[] {
    const droppables = Array.from<HTMLElement>(this.shadowRoot.querySelectorAll(`[part~='drop']`));

    // Read placement, not the DOM. The DOM is rendered *from* placement now, so querying it back
    // out would be asking the same question twice and hoping for the same answer.
    return droppables.map(droppable =>
      this.chipsIn(droppable)
        .map(chip => chip.getAttribute('identifier'))
        .join(' ')
    );
  }

  public override shouldTreatBlockedMaxAsInvalid(): boolean {
    return false;
  }

  /** Order's messages are QTI's selection messages only. */
  public override validityMessageAttributes(kind: 'min' | 'max'): string[] {
    return [`data-${kind}-selections-message`];
  }

  /** The bounds as QTI states them, from the choices there are when the response is checked. */
  #syncBounds(): void {
    const choiceCount = this.querySelectorAll('qti-simple-choice').length;
    const minChoices = Number.isFinite(this.minChoices) ? this.minChoices : null;
    if (minChoices === null) {
      this.minAssociations = choiceCount;
      this.maxAssociations = 0;
      return;
    }
    const maxChoices = Number.isFinite(this.maxChoices) ? this.maxChoices : null;
    this.minAssociations = minChoices;
    this.maxAssociations = maxChoices ?? 0;
  }

  /** Keeps the drag-drop bounds in step with `min-choices`, `max-choices` and the choices. */
  protected override willUpdate(changed: PropertyValueMap<this>): void {
    super.willUpdate?.(changed);
    this.#syncBounds();
  }

  /** Checks the response against the bounds QTI states for the choices there are now. */
  public override validate(): boolean {
    this.#syncBounds();
    return super.validate();
  }

  override async firstUpdated() {
    super.firstUpdated();
    this.childrenMap = Array.from(this.querySelectorAll('qti-simple-choice'));
    // `part="drag"` used to be stamped on the light-DOM originals here, purely so the clone would
    // inherit it — a slotted chip's own `part` is unreachable. The mixin stamps the clone directly
    // now, at the moment it makes it.
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-order-interaction': QtiOrderInteraction;
  }
}
