import { itemRefsInOrder } from '@qti-components/delivery';

import type { ItemContext } from '@qti-components/base';
import type { ItemSessionFacts, TestModel } from '@qti-components/delivery';
import type { ItemFactsByRef } from './item-facts.context';

/** Where the candidate is, for the facts of every item session. */
export interface ItemSessionPosition {
  /** The current item-ref (`sessionContext.navItemRefId`); null or undefined when none is. */
  readonly current: string | null | undefined;
  /** The item-refs whose items are on screen. */
  readonly presented: ReadonlySet<string>;
  /** The item-refs whose time is up (`closedByTimeUp`): their sessions end. */
  readonly timeUp?: ReadonlySet<string>;
}

/**
 * What the delivery knows about each item session at an update, by item-ref identifier: its session
 * control and part, its attempts and `completionStatus` from its context, whether it is on screen,
 * whether a linear part has passed it (it comes before the current item there), and whether its time
 * is up. Pure.
 */
export function itemSessionFacts(
  model: TestModel,
  itemFacts: ItemFactsByRef | undefined,
  items: readonly ItemContext[] | undefined,
  { current, presented, timeUp }: ItemSessionPosition
): Map<string, ItemSessionFacts> {
  const facts = new Map<string, ItemSessionFacts>();
  for (const testPart of model.testParts) {
    const order = itemRefsInOrder(testPart.sections);
    const currentIndex = order.findIndex(item => item.identifier === current);
    order.forEach((item, index) => {
      const context = items?.find(candidate => candidate.identifier === item.identifier);
      facts.set(item.identifier, {
        ...attemptsOf(context),
        sessionControl: item.sessionControl,
        adaptive: itemFacts?.get(item.identifier)?.adaptive ?? false,
        navigationMode: testPart.navigationMode,
        submissionMode: testPart.submissionMode,
        presented: presented.has(item.identifier),
        passed: testPart.navigationMode === 'linear' && currentIndex >= 0 && index < currentIndex,
        timeUp: timeUp?.has(item.identifier) ?? false
      });
    });
  }
  return facts;
}

/** The ended attempts and `completionStatus` an item context holds. */
export function attemptsOf(
  context: ItemContext | undefined
): Pick<ItemSessionFacts, 'numAttempts' | 'completionStatus'> {
  const value = (identifier: string) => context?.variables?.find(v => v.identifier === identifier)?.value;
  const completionStatus = value('completionStatus');
  return {
    numAttempts: Number(value('numAttempts')) || 0,
    completionStatus: typeof completionStatus === 'string' ? completionStatus : null
  };
}
