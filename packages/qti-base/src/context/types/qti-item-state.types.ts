/**
 * Everything a host needs to persist to resume one item, and nothing else: the candidate's
 * responses, the outcomes and template values, and each interaction's own state. Read it from
 * `qtiItem.state` or `qc-item-state-changed`, store it, and assign it back to `qtiItem.state`.
 *
 * It is also the per-item entry of a test's state (`QtiTestState.test.items`), so an item stored
 * from a test restores into a `<qti-item>` and back without conversion.
 *
 * Deliberately not here: the declarations (base type, cardinality, the correct response, mappings),
 * which come from the item XML on every load; storing the answer key with the candidate's data
 * would be both bloat and a leak.
 *
 * @public
 */
export interface QtiItemState {
  /**
   * In a test, the `qti-assessment-item-ref` identifier (a clone selected again with
   * `with-replacement` is its instance id, `item-3#2`); on a `<qti-item>`, the item's own identifier.
   */
  identifier: string;
  /** The values, typed `response`, `outcome`, `template` or `context`: strings, a list, or NULL. */
  variables: {
    identifier: string;
    value: string | string[] | null;
    type?: 'response' | 'outcome' | 'template' | 'context';
  }[];
  /** Opaque per-interaction state keyed by response identifier, e.g. a PCI's `getState()`. */
  state?: Record<string, string | null>;
  /**
   * The candidate's comment on the item, set with `qc-test-update-comment` when the item's
   * `allow-comment` allows it (QTI 3 `qti-item-session-control`). Not assessed. Only in a test.
   */
  comment?: string;
  /**
   * In a part with simultaneous submission: the outcomes the item's response processing gave its
   * responses so far, held until the part is submitted (QTI 3 info model §2.8.2). Only in a test.
   */
  pendingOutcomes?: { identifier: string; value: string | string[] | null }[];
  /**
   * The candidate changed an answer since the last ended attempt (or before the first), so it is not
   * scored yet. Absent when nothing changed. Only in a test.
   */
  changed?: boolean;
  /**
   * An externally scored item (`external-scored`): `true` once its `SCORE` was set with `setOutcomes`,
   * `false` while it still has to be. Absent for an item that scores itself, or was never opened.
   * Only in a test.
   */
  graded?: boolean;
  /**
   * The seed a `<qti-item>` shuffled the choices with: the host's (`qtiContext`), else one taken
   * from the item's URL. Assigned back, it wins over the host's, so the candidate sees the same
   * order. A test keeps one seed for all its items, in `session.seed`, so its items have none.
   */
  seed?: string;
}
