import { css, html, LitElement } from 'lit';
import { consume } from '@lit/context';
import { property } from 'lit/decorators.js';
import { computedContext } from '@citolab/qti-components/qti-base';
import { dispatchPublic } from '@citolab/qti-components/qti-test/plugin-api';

import type { PropertyValues } from 'lit';
import type { ComputedContext } from '@citolab/qti-components/qti-base';

/**
 * Blocks the player when the test's time is up: a modal covers the test once its `max-time` has run
 * out without `allow-late-submission` (`computedContext.time.timeUp`), and stays, also on Escape. By
 * then the test has scored the item on screen as it stood and closed every item session
 * (`qc-test-time-up`); this element only shows it, and with `submit` it submits the test once.
 *
 * It reads the test's time, not the event, so a page that restores a state whose time was up is
 * blocked again. A time limit on a part, a section or an item does not show it: those close their
 * items, and the candidate goes on with the rest of the test.
 *
 * Put it inside `<test-navigation>`; it shows nothing until the time is up. The modal's message is
 * the element's content.
 *
 * @customElement test-time-up
 * @slot - The message in the modal.
 * @attr submit - Submit the test (`qc-test-submit`) when the time is up, once.
 * @attr time-up - Reflected: the test's time is up.
 * @fires time-up - The test's time is up and the modal shows (also for a restored state).
 * @csspart dialog - The modal.
 * @csspart notice - The message. (Not `message`: the theme paints that part as a validation message.)
 *
 * @public
 */
export class TestTimeUp extends LitElement {
  @consume({ context: computedContext, subscribe: true })
  @property({ attribute: false })
  protected computedContext?: ComputedContext;

  @property({ type: Boolean }) submit = false;

  @property({ type: Boolean, reflect: true, attribute: 'time-up' }) timeUp = false;

  #submitted = false;

  static override styles = css`
    :host {
      display: contents;
    }
    dialog {
      box-sizing: border-box;
      max-width: min(28rem, calc(100vw - 2rem));
      padding: 1.5rem;
      border: var(--qti-border-width, var(--qc-border-width, var(--cito-border-width, 1px))) solid
        var(--qti-border-color, color-mix(in oklab, CanvasText 45%, Canvas));
      border-radius: var(--qti-radius-box, var(--qc-radius-box, var(--cito-radius-box, 0.5rem)));
      background: var(--qti-color-base-100, var(--qc-color-base-100, var(--cito-color-base-100, Canvas)));
      color: var(--qti-color-base-content, var(--qc-color-base-content, var(--cito-color-base-content, CanvasText)));
      font: inherit;
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 0.4);
      backdrop-filter: blur(4px);
    }
  `;

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('computedContext')) this.timeUp = this.computedContext?.time?.timeUp === true;
  }

  protected override updated(changed: PropertyValues): void {
    if (!changed.has('timeUp')) return;
    const dialog = this.renderRoot.querySelector('dialog')!;
    if (this.timeUp && !dialog.open) {
      dialog.showModal();
      this.dispatchEvent(new Event('time-up', { bubbles: true, composed: true }));
      if (this.submit && !this.#submitted) {
        this.#submitted = true;
        dispatchPublic(this, 'qc-test-submit', {});
      }
    } else if (!this.timeUp && dialog.open) {
      // A new state whose time is not up (another candidate, a reset).
      dialog.close();
    }
  }

  override render() {
    // Escape closes a modal dialog; this one stays.
    return html`<dialog part="dialog" aria-labelledby="notice" @cancel=${(event: Event) => event.preventDefault()}>
      <div id="notice" part="notice" role="alert">
        <slot>De tijd is om.</slot>
      </div>
    </dialog>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-time-up': TestTimeUp;
  }
}
