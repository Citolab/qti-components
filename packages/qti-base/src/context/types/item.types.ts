import type { VariableDeclaration } from '../../lib/variables';

/**
 * One item as the engine keeps it. Not host API (a host reads `state.items`, or `item(id)` for a
 * rendered item); exported because public declarations name it.
 *
 * @public
 */
export interface ItemContext {
  identifier?: string;
  href?: string;
  variables?: ReadonlyArray<VariableDeclaration<string | string[] | null>>;
  /**
   * Optional per-interaction opaque state, keyed by responseIdentifier.
   * Used for interactions that support state save/restore (e.g. PCI).
   */
  state?: Record<string, string | null>;
  /**
   * The candidate's comment on the item (QTI 3 `allow-comment`), kept by `qti-test`; not assessed.
   * Set it with `qc-test-update-comment`.
   */
  comment?: string;
  /** The item is shown for reading only. Interactions follow it; see `qti-assessment-item`'s `readonly`. */
  readonly?: boolean;
  /** The item is locked, for example after it was submitted. Interactions follow it; see `qti-assessment-item`'s `disabled`. */
  disabled?: boolean;
  /**
   * Whether the interactions in the item are valid right now (a minimum is met, a limit is
   * respected). Not whether it is answered: an empty response is valid unless the item asks for one. Published by the item whenever it checks, so a reader never has to ask the item.
   * Unset until the item has checked once.
   */
  valid?: boolean;
  /** An answer changed since the last ended attempt; kept by `qti-test`. */
  changed?: boolean;
  /** An externally scored item: whether its `SCORE` was set; kept by `qti-test`. */
  graded?: boolean;
}

/** @internal */
export const itemContextVariables = [
  {
    identifier: 'completionStatus',
    cardinality: 'single',
    baseType: 'string',
    // QTI info model §2.2.2; the item makes it `unknown` once it is presented.
    value: 'not_attempted',
    type: 'outcome'
  },
  {
    identifier: 'numAttempts',
    cardinality: 'single',
    baseType: 'integer',
    value: '0',
    type: 'response'
  }
] as VariableDeclaration<string | string[]>[];
