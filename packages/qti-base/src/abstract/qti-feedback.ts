import { ContextConsumer, consume } from '@lit/context';
import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';

import { computedContext } from '../context/computed.context';
import { itemContext } from '../context/item.context';
import { IsNullOrUndefined } from '../utils/utils';

import type { ComputedContext, ComputedItem, ComputedSection } from '../context/types/computed.types';
import type { ItemContext } from '../context/types/item.types';
import type { PropertyValues } from 'lit';

/** @public */
export abstract class QtiFeedback extends LitElement {
  @property({ type: String, attribute: 'show-hide' })
  protected showHide: 'show' | 'hide' = 'show';

  @property({ type: String, attribute: 'outcome-identifier' })
  public outcomeIdentifier: string;

  @property({ type: String })
  protected identifier: string;

  @property({ type: String, attribute: false })
  public showStatus: string;

  /**
   * The item's variables. Feedback follows them itself: every time the item publishes a new context
   * this decides, synchronously, whether its own outcome now calls for showing it, so the item has
   * no list of feedback elements to push to. Synchronous matters. A host that sets an outcome
   * reads `showStatus` straight after, with no await in between.
   */
  #itemContext = new ContextConsumer(this, {
    context: itemContext,
    subscribe: true,
    callback: context => this.#followItem(context)
  });

  private get _context(): ItemContext | undefined {
    return this.#itemContext.value;
  }

  /** What the last context carried that decides this feedback, to tell a relevant update from noise. */
  #seen?: { outcome: string; numAttempts: number };

  @consume({ context: computedContext, subscribe: true })
  @state()
  private _computedContext?: ComputedContext;

  /**
   * Re-decide when this feedback's outcome changed, or when another attempt was made with the same
   * outcome: a modal the candidate closed shows again then, and not when they only change their
   * answer (Q-68). Before the first attempt an unchanged outcome says nothing yet: a `hide` feedback
   * would otherwise switch on for an item nobody has answered.
   */
  #followItem(context: ItemContext | undefined) {
    const variables = context?.variables;
    if (!variables || !this.outcomeIdentifier) return;
    const outcome = JSON.stringify(variables.find(v => v.identifier === this.outcomeIdentifier)?.value ?? null);
    const numAttempts = Number(variables.find(v => v.identifier === 'numAttempts')?.value) || 0;
    const seen = this.#seen;
    this.#seen = { outcome, numAttempts };
    const outcomeChanged = seen !== undefined && seen.outcome !== outcome;
    const attemptMade = numAttempts > 0 && seen?.numAttempts !== numAttempts;
    if (outcomeChanged || attemptMade) this.checkShowFeedback(this.outcomeIdentifier);
  }

  public checkShowFeedback(outcomeIdentifier: string) {
    const outcomeVariable = this._context.variables.find(v => v.identifier === outcomeIdentifier) || null;
    if (this.outcomeIdentifier !== outcomeIdentifier || !outcomeVariable) return;
    let isFound = false;
    if (Array.isArray(outcomeVariable.value)) {
      isFound = outcomeVariable.value.includes(this.identifier);
    } else {
      isFound =
        (!IsNullOrUndefined(this.identifier) &&
          !IsNullOrUndefined(outcomeVariable?.value) &&
          this.identifier === outcomeVariable.value) ||
        false;
    }

    this.#showFeedback(isFound);
  }

  /** The host cancelled the show: it has this feedback, and is not asked again until the condition has gone. */
  #hostShows = false;

  /** A decision waiting for `computedContext` to catch up with the attempt that just ended. */
  #pending?: boolean;

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('_computedContext') && this.#pending !== undefined) {
      const value = this.#pending;
      this.#pending = undefined;
      this.#showFeedback(value);
    }
  }

  #showFeedback(value: boolean) {
    const allowed = this.#sessionControlAllowsFeedback();
    if (allowed === undefined) {
      this.#pending = value;
      return;
    }
    if (allowed && this.#conditionHolds(value)) {
      if (this.showStatus === 'on' || this.#hostShows) return;
      // The host can take over showing: this stays off and the host shows the content itself.
      this.#hostShows = !this.feedbackShowing();
      this.showStatus = this.#hostShows ? 'off' : 'on';
    } else {
      // Shown by us or by the host: either way the host hears that it no longer applies.
      const wasShowing = this.showStatus === 'on' || this.#hostShows;
      this.#hostShows = false;
      this.showStatus = 'off';
      if (wasShowing) this.feedbackHidden();
    }
  }

  #conditionHolds(value: boolean) {
    return (value && this.showHide === 'show') || (!value && this.showHide === 'hide');
  }

  /**
   * Called when this feedback is about to show. Return `false` to keep it hidden: the host shows the
   * content itself. The elements dispatch `qc-item-feedback-show` here.
   */
  protected feedbackShowing(): boolean {
    return true;
  }

  /**
   * Called when feedback that was shown is hidden again, also feedback the host took over (its
   * condition turned false). The elements dispatch `qc-item-feedback-hidden` here.
   */
  protected feedbackHidden(): void {}

  /**
   * Whether the item's session lets feedback show (`rules.mayShowFeedback`: while attempts are
   * left, after the last only with `show-feedback`; QTI 3 `qti-item-session-control`), read from the
   * item's `computedContext` entry, found by the item's identifier (the item-ref's, so its `instance`), else the active
   * item. That entry catches up with an ended attempt one update later than the item, so while its
   * `numAttempts` differs from the item's this answers `undefined` and the decision waits; feedback
   * never shows for a moment after the last attempt. Without a `computedContext` (a lone
   * `qti-item`), or an entry without `rules` (a context a host built), the session control decides.
   */
  #sessionControlAllowsFeedback(): boolean | undefined {
    if (!this._computedContext) return true;
    const items = (this._computedContext.testParts ?? []).flatMap(tp => itemsIn(tp.sections));
    // The item context names the item by its item-ref: for a `with-replacement` clone, `item-3#2`.
    const item =
      items.find(i => i.instance === this._context?.identifier) ??
      itemsIn(this._computedContext.testParts?.find(tp => tp.active)?.sections ?? []).find(i => i.active);
    if (!item) return true;
    const numAttempts = Number(this._context?.variables?.find(v => v.identifier === 'numAttempts')?.value) || 0;
    if (item.rules) return (item.numAttempts ?? 0) === numAttempts ? item.rules.mayShowFeedback : undefined;

    // A context without rules: `show-feedback` decides once no attempt is left (§7.19).
    if (item.sessionControl?.showFeedback) return true;
    if (item.adaptive) return item.completionStatus !== 'completed';
    const maxAttempts = item.sessionControl?.maxAttempts ?? 1;
    return maxAttempts <= 0 || numAttempts < maxAttempts;
  }
}

/** The items in a test part's sections, nested as the test nests them, in document order. */
function itemsIn(content: ComputedSection['content']): ComputedItem[] {
  return content.flatMap(node => (node.kind === 'item' ? [node] : itemsIn(node.content)));
}
