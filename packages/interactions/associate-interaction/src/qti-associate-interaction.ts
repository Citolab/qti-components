import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { state } from 'lit/decorators.js';

import { Interaction } from '@qti-components/base';
import {
  DragDropSlottedMixin,
  DragDropSlottedSortableMixin
} from '@qti-components/interactions-core/mixins/drag-drop-observables';

import styles from './qti-associate-interaction.styles';

import type { QtiSimpleAssociableChoice } from '@qti-components/interactions-core/elements/qti-simple-associable-choice';
import type { CSSResultGroup } from 'lit';

/**
 * A block interaction that presents candidates with a number of choices and allows them to create
 * associations between them.
 *
 * QTI: [3.2.12 Associate Interaction](https://www.imsglobal.org/spec/qti/v3p0/impl#h.7cs7637r54vv)
 *
 * @attr {boolean} [shuffle=false] - Requests shuffling of the choices. Applied by the transform
 *   pipeline (`qti-transformers`), not by this element.
 *
 * @slot prompt - The prompt shown above the choices.
 * @slot qti-simple-associable-choice - The associable choice sources.
 *
 * @csspart bank - The slot holding the unplaced chips (was `drags`).
 * @csspart drops - The container holding all drop targets.
 * @csspart row - One left/right drop pair (was `drop-row`).
 * @csspart drop - Each individual drop target. Tokens: `filled`, `full`, `drag-active`, `drag-over`
 *   (a plain div cannot carry `:state()`, so the state names are part tokens here).
 * @csspart message - Live validation message region (role="alert").
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 * @cssstate drag-active - A drag is in progress (was `dragzone-active`, `dragzone-enabled`).
 *
 * @public
 */
export class QtiAssociateInteraction extends DragDropSlottedSortableMixin(
  // In the `extends` clause, not a `const`: the manifest analyzer follows only this form, and an
  // element behind a `const` inherits no attribute there (tools/cem/attribute-reads.spec.ts).
  DragDropSlottedMixin(
    Interaction,
    'qti-simple-associable-choice',
    `[part~='drop']`,
    `slot[name='qti-simple-associable-choice']`,
    'pointerWithin'
  ),
  '[data-draggable="true"]'
) {
  static override styles: CSSResultGroup = styles;
  @state() protected _childrenMap: Element[] = [];

  protected _registerChoiceHandler: (event: CustomEvent) => void;

  constructor() {
    super();
    this._registerChoiceHandler = this._registerChoice.bind(this);
    this.addEventListener('register-qti-simple-associable-choice', this._registerChoiceHandler);
  }

  protected _registerChoice(event: CustomEvent) {
    // Use composedPath()[0] to get the actual origin — event.target is retargeted to `this`
    // when a composed event crosses the shadow DOM boundary, making it useless for filtering.
    const origin = event.composedPath()[0] as HTMLElement;
    // Ignore clones placed in shadow DOM drop zones — only register light DOM choices
    if (this.shadowRoot?.contains(origin)) return;
    const choice = origin as QtiSimpleAssociableChoice;
    if (!this._childrenMap.includes(choice)) {
      this._childrenMap = [...this._childrenMap, choice];
    }
  }

  /**
   * A drop target, holding whatever the interaction's placement map says it holds.
   * `data-declarative-drops` tells the mixin to keep the chips in that map rather than appending
   * them into this div.
   */
  #renderDrop(identifier: string, name: string) {
    const drags = this._dragDrop?.nodesByTarget?.[identifier] ?? [];
    return html`<div name=${name} part="drop" data-declarative-drops identifier=${identifier}>
      ${repeat(
        drags,
        node => node.getAttribute('identifier'),
        node => node
      )}
    </div>`;
  }

  /**
   * How many association rows to render.
   *
   * `max-associations` is how many associations the candidate may *make*, so it is exactly the
   * number of rows. This used to be `ceil(choices / 2)` — the number of pairs the choices could
   * possibly form — which made the limit unenforceable: with six choices the interaction always
   * drew three rows, so `max-associations="3"` could never be exceeded and its validation always
   * passed. Worse, the number read as a cap on *drags placed* rather than on associations formed.
   *
   * `0` is QTI's "no limit". With no limit there is still a natural ceiling: every choice paired
   * with one other.
   */
  get #rowCount(): number {
    return this.maxAssociations > 0 ? this.maxAssociations : Math.ceil(this._childrenMap.length / 2);
  }

  protected getResponse(): string[] {
    const response: string[] = [];
    // Same count as `render()`. Read fewer rows than were drawn and the pairs in the last rows
    // vanish from the response without a trace.
    for (let i = 0; i < this.#rowCount; i++) {
      const leftDrop = this.shadowRoot?.querySelector(`[part~='drop'][identifier="droplist${i}_left"]`);
      const rightDrop = this.shadowRoot?.querySelector(`[part~='drop'][identifier="droplist${i}_right"]`);
      // Read placement, not the DOM: the DOM is rendered from placement now.
      const leftId = leftDrop && this.chipsIn(leftDrop as HTMLElement)[0]?.getAttribute('identifier');
      const rightId = rightDrop && this.chipsIn(rightDrop as HTMLElement)[0]?.getAttribute('identifier');
      if (leftId && rightId) {
        response.push(`${leftId} ${rightId}`);
      }
    }
    return response;
  }

  /**
   * How many associations the candidate has made.
   *
   * The mixin counts placed chips, which is right for gap-match — one chip in one gap is one
   * association — and wrong here. An association is a *pair*, so three associations are six chips,
   * and `max-associations="3"` compared 6 against 3 and declared the item invalid the moment it was
   * correctly filled in.
   *
   * A half-filled row is not an association yet, and `getResponse()` already knows that: it emits a
   * pair only when both sides hold a chip. Counting its entries counts associations by definition,
   * and keeps the number validation sees equal to the number the response reports.
   */
  public override totalAssociationsFromState(): number {
    // The mixin's version syncs first, and callers depend on that: `getResponse` reads the
    // placement map, which is stale until the sync runs.
    this.syncDragDropState();
    return this.getResponse().length;
  }

  getValue(val: string[]) {
    return (
      val?.flatMap((pair, i) => {
        const parts = pair.split(' ');
        if (parts.length !== 2) return [];
        return [`${parts[0]} droplist${i}_left`, `${parts[1]} droplist${i}_right`];
      }) ?? []
    );
  }

  override render() {
    return html` <slot name="prompt"></slot>
      <slot part="bank drags" name="qti-simple-associable-choice"></slot>
      <div part="drops">
        ${this._childrenMap.length > 0 &&
        Array.from(
          { length: this.#rowCount },
          (_, index) =>
            html`<div part="row drop-row">
              ${this.#renderDrop(`droplist${index}_left`, `left${index}`)}
              ${this.#renderDrop(`droplist${index}_right`, `right${index}`)}
            </div>`
        )}

        <div role="alert" part="message" id="validation-message"></div>
      </div>`;
  }

  protected override updated(changedProperties: Map<string, unknown>): void {
    super.updated(changedProperties);
    if (changedProperties.has('_childrenMap')) {
      this.cacheInteractiveElements();
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('register-qti-simple-associable-choice', this._registerChoiceHandler);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-associate-interaction': QtiAssociateInteraction;
  }
}
