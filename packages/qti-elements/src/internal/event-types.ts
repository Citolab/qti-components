import type { ResponseInteraction } from '@qti-components/base';

/**
 * One outcome and its value.
 *
 * @public
 */
export interface OutcomeEntry {
  identifier: string;
  value: Readonly<string | string[] | null | undefined>;
}

/**
 * One outcome an update applied, with its final value.
 *
 * @public
 */
export interface OutcomeChangedDetails {
  item: string;
  outcomeIdentifier: string;
  value: Readonly<string | string[]>;
}

/**
 * The outcomes one update applied, sent after the item context is published.
 *
 * @public
 */
export interface OutcomesChangedDetails {
  item: string;
  outcomes: OutcomeEntry[];
}

/**
 * Outcomes for the item to apply in one update: the result of its own response processing, or what
 * a backend returned. `responseProcessed` says an attempt ended, as it does after `processResponse`.
 *
 * @public
 */
export interface SetOutcomesDetails {
  outcomes: OutcomeEntry[];
  responseProcessed?: boolean;
}
/**
 * A changed response: the interaction's response and the item it is in.
 *
 * @public
 */
export type InteractionChangedDetails = ResponseInteraction & { item: string };
