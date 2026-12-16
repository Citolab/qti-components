import { LitElement, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { consume } from '@lit/context';

import { dragDropContext } from '../../context/drag-drop.context';
import styles from './qti-associable-hotspot.styles';

import type { DragDropState } from '../../context/drag-drop.context';
import type { CSSResultGroup } from 'lit';

/**
 * A drop target positioned over an image. Like `qti-gap`, it renders the chips it holds from
 * `dragDropContext` rather than having them appended into it.
 *
 * @csspart drop - The region a chip lands in.
 *
 * @attr {'circle'|'rect'|'ellipse'|'poly'|'default'} shape - Required. The hotspot's outline; the
 *   interaction reads it with `coords`. `default` is the whole image.
 * @attr {string} coords - Required. The outline's comma-separated numbers, in the graphic's pixels.
 * @attr {number} match-max - How many associations the hotspot may take part in; `0` means no limit.
 * @attr {number} [match-min=0] - Not implemented. QTI: the fewest associations the hotspot must take
 *   part in.
 * @attr {string} match-group - Not implemented. QTI: the identifiers of the choices that may be
 *   matched to this hotspot; any choice is allowed here.
 * @attr {string} hotspot-label - Not implemented. QTI: a text alternative for the hotspot. Only
 *   `qti-graphic-associate-interaction` uses it, as the accessible name.
 * @attr {string} template-identifier - Not implemented. QTI: a template variable that shows or hides
 *   the hotspot.
 * @attr {'show'|'hide'} [show-hide=show] - Not implemented. QTI: how `template-identifier` controls
 *   the hotspot.
 *
 * @public
 */
export class QtiAssociableHotspot extends LitElement {
  static override styles: CSSResultGroup = styles;

  /** Carries `:state(filled)` while the hotspot holds a chip. */
  public internals: ElementInternals = this.attachInternals();

  /** Opt-in marker read by `DragDropSlottedMixin`; see qti-gap. */
  public readonly acceptsDeclarativeDrops = true;

  @property({ type: String, reflect: true }) identifier: string;

  @consume({ context: dragDropContext, subscribe: true })
  @state()
  private _dragDrop?: Readonly<DragDropState>;

  /** The chips this hotspot holds. Stable node references, cloned once at drop time. */
  public get drags(): readonly HTMLElement[] {
    return this._dragDrop?.nodesByTarget?.[this.identifier] ?? [];
  }

  override connectedCallback() {
    super.connectedCallback();
    this.dispatchEvent(
      new CustomEvent('qti-register-hotspot', {
        bubbles: true,
        composed: true,
        cancelable: false
      })
    );
  }

  override render() {
    return html`<div part="drop">
      ${repeat(
        this.drags,
        node => node.getAttribute('identifier'),
        node => node
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-associable-hotspot': QtiAssociableHotspot;
  }
}
