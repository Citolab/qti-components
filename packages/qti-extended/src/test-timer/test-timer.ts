import { css, html, LitElement } from 'lit';
import { consume } from '@lit/context';
import { property } from 'lit/decorators.js';
import { computedContext } from '@citolab/qti-components/qti-base';
import { activeItem, activeTestPart, sectionsInOrder } from '@citolab/qti-components/qti-test/plugin-api';

import type { PropertyValues } from 'lit';
import type { ComputedContext, ComputedTimeLimit } from '@citolab/qti-components/qti-base';

/**
 * Which limit a timer shows.
 *
 * @public
 */
export type TimerScope = 'test' | 'test-part' | 'section' | 'item';

/** The limit with a `max-time` for `scope` where the candidate is now, or undefined. */
function limitFor(context: ComputedContext | undefined, scope: TimerScope): ComputedTimeLimit | undefined {
  const withMaxTime = (time: ComputedTimeLimit | undefined) => (time?.maxTime != null ? time : undefined);
  switch (scope) {
    case 'test':
      return withMaxTime(context?.time);
    case 'test-part':
      return withMaxTime(activeTestPart(context)?.time);
    case 'section': {
      // The innermost section around the candidate that has a limit.
      const part = activeTestPart(context);
      const around = part ? sectionsInOrder(part).filter(section => section.active && section.time) : [];
      return withMaxTime(around.at(-1)?.time);
    }
    case 'item':
      return withMaxTime(activeItem(context)?.time);
  }
}

/** Seconds as `m:ss`, or `h:mm:ss` from an hour. */
function clockText(seconds: number): string {
  const whole = Math.ceil(seconds);
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = String(whole % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/**
 * Shows the candidate the time left of a `qti-time-limits` `max-time` (QTI 3 info model §7.40; the
 * conformance criterion T2-L2-D1: "the amount of time remaining MUST be available to the
 * candidate"). By default the test's; with `scope` the time of the test part, the innermost section
 * with a limit, or the item the candidate is on. Hidden where that level has no `max-time`.
 *
 * It reads `computedContext` (`time.remaining`), which the test updates every second while a limit
 * is in force, so it never counts on its own: a reload or a throttled tab shows the right time.
 *
 * The time is `role="timer"`, labelled by the element's content, so a screen reader can ask for it
 * without hearing it every second. Put it inside `<test-navigation>`.
 *
 * @customElement test-timer
 * @slot - The label, e.g. "Time left".
 * @attr scope - `test` (default), `test-part`, `section` or `item`: whose time it shows.
 * @attr warn-at - From this many seconds left, the `warning` state is set.
 * @csspart label - The label around the slot.
 * @csspart time - The time left, `m:ss` or `h:mm:ss`.
 * @cssstate warning - At most `warn-at` seconds are left.
 * @cssstate expired - The time is over: up, or late with `allow-late-submission`.
 *
 * @public
 */
export class TestTimer extends LitElement {
  @consume({ context: computedContext, subscribe: true })
  @property({ attribute: false })
  protected computedContext?: ComputedContext;

  @property() scope: TimerScope = 'test';

  @property({ type: Number, attribute: 'warn-at' }) warnAt: number | null = null;

  #internals = this.attachInternals();

  #limit: ComputedTimeLimit | undefined;

  static override styles = css`
    :host {
      display: inline-flex;
      align-items: baseline;
      gap: 0.5ch;
    }
    :host([hidden]) {
      display: none;
    }
    [part='time'] {
      font-variant-numeric: tabular-nums;
    }
    :host(:state(warning)) [part='time'] {
      color: var(--qti-color-warning, var(--qc-color-warning, var(--cito-color-warning, currentColor)));
      font-weight: bold;
    }
    :host(:state(expired)) [part='time'] {
      color: var(--qti-color-error, var(--qc-color-error, var(--cito-color-error, currentColor)));
    }
  `;

  protected override willUpdate(changed: PropertyValues): void {
    if (!changed.has('computedContext') && !changed.has('scope') && !changed.has('warnAt')) return;
    this.#limit = limitFor(this.computedContext, this.scope);
    this.hidden = !this.#limit;
    const remaining = this.#limit?.remaining ?? null;
    this.#setState('warning', remaining !== null && this.warnAt !== null && remaining <= this.warnAt);
    this.#setState('expired', this.#limit?.expired === true);
  }

  #setState(state: string, on: boolean): void {
    if (on) this.#internals.states.add(state);
    else this.#internals.states.delete(state);
  }

  override render() {
    const remaining = this.#limit?.remaining;
    return html`<span id="label" part="label"><slot></slot></span>
      <span part="time" role="timer" aria-labelledby="label">${remaining == null ? '' : clockText(remaining)}</span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-timer': TestTimer;
  }
}
