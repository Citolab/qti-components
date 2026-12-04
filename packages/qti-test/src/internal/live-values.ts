import { createDeliveryState } from '@qti-components/delivery';

import type { DeliveryState, DeliveryValue, DeliveryVariable } from '@qti-components/delivery';
import type { TestContext, VariableDeclaration } from '@qti-components/base';

/** A variable as the test context shows it: its declaration, with the value from the delivery state. */
export type Declaration = VariableDeclaration<string | string[] | null>;

/** What `qti-test` knows of an item-ref from the test document. */
export interface ItemRefFacts {
  identifier: string;
  href?: string;
  category?: string;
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
}

const KINDS = ['response', 'outcome', 'template', 'context'] as const;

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
 * test document register. The lifecycle, the time and the position are not live yet (decided
 * 2026-12-03, roadmap 1 T8 decision 7): each item's `lifecycle`, `numAttempts`,
 * `completionStatus`, `duration` and `submitted`, and the state's `timing`, `current`, `startedAt`
 * and `plugins`, are `createDeliveryState`'s placeholders. Read `numAttempts` and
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
    this.#delivery = { ...started, outcomes: this.#delivery.outcomes };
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
    if (write.valid !== undefined) facts.valid = write.valid;
    this.#delivery = { ...this.#delivery, items: { ...this.#delivery.items, [id]: next } };
    this.#views.delete(id);
    return true;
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
      ...(session?.comment !== undefined ? { comment: session.comment } : {})
    };
    this.#views.set(ref.identifier, view);
    return view;
  }
}
