import { createDeliveryState } from '@qti-components/delivery';

import type { DeliveryState, DeliveryValue, DeliveryVariable } from '@qti-components/delivery';
import type { SubmittedTestContext, TestContext, VariableDeclaration } from '@qti-components/base';

/** A variable as the test context shows it: its declaration, with the value from the delivery state. */
export type Declaration = VariableDeclaration<string | string[] | null>;

/** What `qti-test` knows of an item-ref from the test document. */
export interface ItemRefFacts {
  identifier: string;
  href?: string;
  category?: string;
  /** In a test part with simultaneous submission. */
  simultaneous?: boolean;
}

type ItemView = TestContext['items'][number];

/** What one write changes on an item; a key left out keeps what the item has. */
export interface ItemWrite {
  /** The item's variables, whole and in order: declarations with their values. */
  variables?: readonly Declaration[];
  /** Opaque per-interaction state; null clears it. */
  state?: Readonly<Record<string, string | null>> | null;
  valid?: boolean;
  /** The candidate's comment; null clears it. */
  comment?: string | null;
  /** The outcomes a background run gave, held until the part is submitted; null clears them. */
  pendingOutcomes?: readonly { identifier: string; value: unknown }[] | null;
  /** An answer changed since the last ended attempt; null or false clears it. */
  changed?: boolean | null;
  /** Whether an externally scored item got its score; null: not known, or it scores itself. */
  graded?: boolean | null;
}

const KINDS = ['response', 'outcome', 'template', 'context'] as const;

/**
 * Response variables the delivery sets, not the candidate (info model §2.2.2): they change only as
 * an attempt ends, so expressions read them as they are.
 */
const BUILT_IN = new Set(['numAttempts', 'duration']);

/**
 * A QTI value as the delivery state keeps it, as `stateFromContexts` reads one: strings, a list of
 * strings, or NULL. A 9.x host may pass a number (`SCORE: 0`); it is kept as `'0'`.
 */
export const deliveryValue = (value: unknown): DeliveryValue => {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) return value.map(String);
  return String(value);
};

const deliveryVariable = ({ identifier, type, value }: Declaration): DeliveryVariable => ({
  identifier,
  ...((KINDS as readonly unknown[]).includes(type) ? { type: type as DeliveryVariable['type'] } : {}),
  value: deliveryValue(value)
});

/** A copy of a stored value, so a view shares no arrays with the state. */
const viewValue = (value: DeliveryValue): DeliveryValue => (Array.isArray(value) ? [...value] : value);

/**
 * The candidate's values in one live `DeliveryState` (roadmap 1 T8d2): each item's variables,
 * interaction state and comment, and the test outcomes. Every write is a command here; the test
 * context `qti-test` provides is a view, derived again after each one, of these values on the
 * declarations (base type, cardinality, defaults: what expressions read) that the items and the
 * test document register. Each item's `submitted` holds its variables as the candidate last
 * submitted them (T8d3); `submittedView()` gives expressions the responses from it. The lifecycle, the time
 * and the position are not live yet (decided 2026-12-03, roadmap 1 T8 decision 7): each item's
 * `lifecycle`, `numAttempts`, `completionStatus` and `duration`, and the state's `timing`,
 * `current`, `startedAt` and `plugins`, are `createDeliveryState`'s placeholders. Read `numAttempts` and
 * `completionStatus` from the item's variables, their one source until the lifecycle moves.
 *
 * @internal
 */
export class LiveValues {
  #delivery: DeliveryState;
  #refs: ItemRefFacts[] = [];
  /** Per item instance: its declarations by identifier (the last one written) and validity. */
  #items = new Map<string, { declarations: Map<string, Declaration>; valid?: boolean }>();
  /** The test outcome declarations, in the order they registered; `outcomes` keeps the same order. */
  #outcomes: Declaration[] = [];
  #views = new Map<string, ItemView>();
  #submittedViews = new Map<string, ItemView>();
  /** Per item instance: when it was last submitted, as a count of submissions. */
  #submittedAt = new Map<string, number>();
  #submissions = 0;

  constructor(seed: string | null = null) {
    // The start time is not live yet (decision 7); a state stored from here never carries it.
    this.#delivery = createDeliveryState({ clock: { now: () => Date.now() }, seed });
  }

  /** The live state. Read only: write through the commands. */
  get delivery(): Readonly<DeliveryState> {
    return this.#delivery;
  }

  /**
   * The item instances of the loaded test, in its order, each `not_attempted` until it is
   * presented. The test outcomes registered so far stay.
   */
  start(refs: readonly ItemRefFacts[]): void {
    const started = createDeliveryState({
      clock: { now: () => this.#delivery.startedAt },
      seed: this.#delivery.seed,
      order: refs.map(ref => ref.identifier)
    });
    for (const id of started.order) {
      started.items[id].variables = [{ identifier: 'completionStatus', type: 'outcome', value: 'not_attempted' }];
    }
    this.#delivery = {
      ...started,
      outcomes: this.#delivery.outcomes,
      ...(this.#delivery.submittedParts ? { submittedParts: this.#delivery.submittedParts } : {})
    };
    this.#refs = refs.map(ref => ({ ...ref }));
    this.#items = new Map(
      refs.map(ref => [
        ref.identifier,
        {
          declarations: new Map<string, Declaration>([
            ['completionStatus', { identifier: 'completionStatus', type: 'outcome' } as Declaration]
          ])
        }
      ])
    );
    this.#views.clear();
    this.#submittedViews.clear();
    this.#submittedAt.clear();
  }

  /** A test-level outcome declaration, with its value. */
  registerOutcome(declaration: Declaration): void {
    this.#outcomes = [...this.#outcomes, declaration];
    this.#delivery = {
      ...this.#delivery,
      outcomes: [
        ...this.#delivery.outcomes,
        { identifier: declaration.identifier, value: deliveryValue(declaration.value) }
      ]
    };
  }

  /** Sets test outcomes by identifier; an identifier the test does not declare is ignored. */
  setOutcomes(values: readonly { identifier: string; value: unknown }[]): void {
    const next = new Map(values.map(({ identifier, value }) => [identifier, deliveryValue(value)]));
    this.#delivery = {
      ...this.#delivery,
      outcomes: this.#delivery.outcomes.map(outcome =>
        next.has(outcome.identifier) ? { identifier: outcome.identifier, value: next.get(outcome.identifier) } : outcome
      )
    };
  }

  /** Writes one item instance; false when the test has no such instance. */
  writeItem(id: string, write: ItemWrite): boolean {
    const session = this.#delivery.items[id];
    const facts = this.#items.get(id);
    if (!session || !facts) return false;
    const next = { ...session };
    if (write.variables) {
      next.variables = write.variables.map(deliveryVariable);
      facts.declarations = new Map(write.variables.map(v => [v.identifier, v]));
    }
    if (write.state !== undefined) {
      if (write.state) next.interactionState = { ...write.state };
      else delete next.interactionState;
    }
    if (write.comment !== undefined) {
      if (write.comment === null) delete next.comment;
      else next.comment = write.comment;
    }
    if (write.pendingOutcomes !== undefined) {
      if (write.pendingOutcomes === null) delete next.pendingOutcomes;
      else
        next.pendingOutcomes = write.pendingOutcomes.map(({ identifier, value }) => ({
          identifier,
          value: deliveryValue(value)
        }));
    }
    if (write.changed !== undefined) {
      if (write.changed) next.changed = true;
      else delete next.changed;
    }
    if (write.graded !== undefined) {
      if (write.graded === null) delete next.graded;
      else next.graded = write.graded;
    }
    if (write.valid !== undefined) facts.valid = write.valid;
    this.#delivery = { ...this.#delivery, items: { ...this.#delivery.items, [id]: next } };
    this.#views.delete(id);
    this.#submittedViews.delete(id);
    return true;
  }

  /**
   * The candidate submits these item instances (QTI 3 info model §7.47): each one's variables as
   * they are now become what expressions read of its responses. All are kept, not only the ones
   * known as responses: a restored state may not say which are, and the item tells once it reports. Instances submitted together share one
   * submission; an id the test does not have is ignored.
   */
  submit(ids: readonly string[]): void {
    const known = ids.filter(id => this.#delivery.items[id]);
    if (known.length === 0) return;
    this.#submissions += 1;
    const items = { ...this.#delivery.items };
    for (const id of known) {
      items[id] = {
        ...items[id],
        submitted: items[id].variables.map(v => ({ ...v, value: viewValue(v.value) }))
      };
      this.#submittedAt.set(id, this.#submissions);
      this.#submittedViews.delete(id);
    }
    this.#delivery = { ...this.#delivery, items };
  }

  /** A test part was handed in (`submit()`, or a limit on a simultaneous part): listed once in `submittedParts`. */
  submitPart(testPart: string): void {
    const parts = this.#delivery.submittedParts ?? [];
    if (parts.includes(testPart)) return;
    this.#delivery = { ...this.#delivery, submittedParts: [...parts, testPart] };
  }

  /** A restored state's parts handed in, replacing the live ones; none clears them. */
  restoreSubmittedParts(testParts: readonly string[]): void {
    const { submittedParts: _previous, ...rest } = this.#delivery;
    this.#delivery = testParts.length ? { ...rest, submittedParts: [...testParts] } : rest;
  }

  /**
   * A restored state does not say what was submitted (T8 decision 6): every item instance with an
   * attempt counted (`numAttempts` above 0) and nothing submitted yet gets its values as submitted.
   */
  submitAttempted(): void {
    this.submit(
      this.#delivery.order.filter(id => {
        const session = this.#delivery.items[id];
        const numAttempts = session.variables.find(v => v.identifier === 'numAttempts')?.value;
        return session.submitted === null && Number(numAttempts) > 0;
      })
    );
  }

  /** The test context: every item-ref's facts and declarations with the live values. */
  view(): TestContext {
    return {
      items: this.#refs.map(ref => this.#itemView(ref)),
      testOutcomeVariables: this.#outcomes.map((declaration, index) => ({
        ...declaration,
        value: viewValue(this.#delivery.outcomes[index].value)
      }))
    };
  }

  /**
   * The test context expressions read: `view()` with each item's response variables as last
   * submitted, NULL before its first submission (§7.47: "unsubmitted responses are not available
   * during expression evaluation"). Outcome, template and test outcome values are the current ones.
   */
  submittedView(): SubmittedTestContext {
    const live = this.view();
    const lastSubmitted = this.#lastSubmitted();
    return {
      ...live,
      items: this.#refs.map((ref, index) => this.#submittedItemView(ref, live.items[index])),
      ...(Object.keys(lastSubmitted).length ? { lastSubmitted } : {})
    };
  }

  #submittedItemView(ref: ItemRefFacts, live: ItemView): ItemView {
    const cached = this.#submittedViews.get(ref.identifier);
    if (cached) return cached;
    const submitted = new Map(
      (this.#delivery.items[ref.identifier]?.submitted ?? []).map(v => [v.identifier, v.value] as const)
    );
    const view: ItemView = {
      ...live,
      variables: live.variables.map(variable =>
        variable.type === 'response' && !BUILT_IN.has(variable.identifier)
          ? ({ ...variable, value: viewValue(submitted.get(variable.identifier) ?? null) } as Declaration)
          : variable
      )
    };
    this.#submittedViews.set(ref.identifier, view);
    return view;
  }

  /**
   * Per item-ref selected more than once in a part with simultaneous submission, the instance
   * submitted last (§7.47), or null before any is. Instances submitted together go by the test's
   * order: the later one is the last.
   */
  #lastSubmitted(): Record<string, string | null> {
    const instances = new Map<string, string[]>();
    for (const ref of this.#refs) {
      if (!ref.simultaneous) continue;
      const itemRef = ref.identifier.split('#')[0];
      instances.set(itemRef, [...(instances.get(itemRef) ?? []), ref.identifier]);
    }
    const last: Record<string, string | null> = {};
    for (const [itemRef, ids] of instances) {
      if (ids.length < 2) continue;
      last[itemRef] = ids.reduce<string | null>(
        (best, id) =>
          this.#submittedAt.has(id) && (best === null || this.#submittedAt.get(id)! >= this.#submittedAt.get(best)!)
            ? id
            : best,
        null
      );
    }
    return last;
  }

  #itemView(ref: ItemRefFacts): ItemView {
    const cached = this.#views.get(ref.identifier);
    if (cached) return cached;
    const session = this.#delivery.items[ref.identifier];
    const facts = this.#items.get(ref.identifier);
    const view: ItemView = {
      href: ref.href,
      identifier: ref.identifier,
      category: ref.category,
      variables: (session?.variables ?? []).map(({ identifier, type, value }) => {
        const declaration = facts?.declarations.get(identifier);
        return {
          ...declaration,
          identifier,
          ...(type ? { type } : {}),
          value: viewValue(value)
        } as Declaration;
      }),
      ...(session?.interactionState ? { state: { ...session.interactionState } } : {}),
      ...(facts?.valid !== undefined ? { valid: facts.valid } : {}),
      ...(session?.comment !== undefined ? { comment: session.comment } : {}),
      ...(session?.changed ? { changed: true } : {}),
      ...(session?.graded !== undefined ? { graded: session.graded } : {})
    };
    this.#views.set(ref.identifier, view);
    return view;
  }
}
