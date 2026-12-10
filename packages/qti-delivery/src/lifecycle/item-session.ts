import { itemLifecycleGuards, seedItemLifecycle, transition } from './item-lifecycle.js';

import type { ItemLifecycleInput, ItemLifecycleSeedInput, ItemLifecycleState } from './item-lifecycle.js';

/**
 * One item session as a delivery keeps it between updates: its state, and the attempts it was last seen with.
 *
 * @beta
 */
export interface ItemSession {
  readonly state: ItemLifecycleState;
  /** The ended attempts when `state` was last set; a different count means the state came from elsewhere. */
  readonly numAttempts: number;
  /** Whether the item was adaptive when `state` was last set; its facts may arrive after the first update. */
  readonly adaptive: boolean;
}

/**
 * What a delivery knows about an item session at an update.
 *
 * @beta
 */
export interface ItemSessionFacts
  extends ItemLifecycleSeedInput,
    Pick<ItemLifecycleInput, 'navigationMode' | 'submissionMode'> {
  sessionControl: ItemLifecycleInput['sessionControl'];
  submissionMode: ItemLifecycleInput['submissionMode'];
}

const guardsFor = (facts: ItemSessionFacts) =>
  // Modal feedback does not stop a session yet: nothing reports it, so `modalFeedback` is never entered.
  itemLifecycleGuards({ ...facts, left: facts.passed, modalFeedback: false });

const OVER: readonly ItemLifecycleState[] = ['closed', 'review', 'solution'];

/**
 * The session after the candidate moved (or a state was restored), through the lifecycle table: an
 * item put on screen begins its attempt or resumes, one taken off screen is suspended, and one a
 * linear part with individual submission has passed, or whose time is up, is closed. A session not seen before, or whose attempts changed outside
 * `endItemAttempt` (a restored or assigned state) or whose item turned out adaptive (its facts came
 * later), is seeded again with `seedItemLifecycle`.
 *
 * @beta
 */
export function followItemSession(previous: ItemSession | undefined, facts: ItemSessionFacts): ItemSession {
  const { numAttempts, adaptive } = facts;
  if (!previous || previous.numAttempts !== numAttempts || previous.adaptive !== adaptive) {
    return { state: seedItemLifecycle(facts), numAttempts, adaptive };
  }
  const guards = guardsFor(facts);
  let state = previous.state;
  // In a simultaneous part sessions pass between interacting and suspended only (§2.8.2): a passed
  // item is suspended like any item off screen, and closes when the part is submitted. Time-up closes
  // in any part.
  const closes = (facts.passed && facts.submissionMode !== 'simultaneous') || facts.timeUp;
  if (closes) {
    if (!OVER.includes(state)) state = transition(state, 'endItemSession', guards) ?? state;
  } else if (facts.presented && !facts.passed) {
    if (state === 'initial') state = transition(state, 'beginAttempt', guards) ?? state;
    else if (state === 'suspended') state = transition(state, 'beginCandidateSession', guards) ?? state;
  } else if (state === 'interacting' || state === 'modalFeedback') {
    state = transition(state, 'endCandidateSession', guards) ?? state;
  }
  return { state, numAttempts, adaptive };
}

/**
 * The session after an attempt ended, `facts.numAttempts` counting it. An interacting session goes
 * through the table's `endAttempt`, and then `endItemSession` when its time is up; one in any other state had its attempt ended before this delivery
 * saw it begin, so it is seeded as an item on screen.
 *
 * @beta
 */
export function endItemAttempt(previous: ItemSession | undefined, facts: ItemSessionFacts): ItemSession {
  const { numAttempts, adaptive } = facts;
  if (previous?.state !== 'interacting') {
    return { state: seedItemLifecycle({ ...facts, presented: true }), numAttempts, adaptive };
  }
  const ended = transition('interacting', 'endAttempt', guardsFor(facts)) ?? 'interacting';
  // The attempt scored when time ran out is the last: the session ends whatever attempts are left.
  if (facts.timeUp && !OVER.includes(ended)) {
    return { state: transition(ended, 'endItemSession', guardsFor(facts)) ?? 'closed', numAttempts, adaptive };
  }
  return { state: ended, numAttempts, adaptive };
}

/**
 * The session after the candidate asks to enter (`show` true) or leave the solution state, through
 * the table's `beginSolution` and `endSolution`: only a `closed` session whose `show-solution` is
 * true enters it, and only a session in `solution` leaves it (QTI 3 info model §2.2.1, §7.19).
 * Null when the table refuses, so the caller changes nothing.
 *
 * @beta
 */
export function showItemSolution(previous: ItemSession, facts: ItemSessionFacts, show: boolean): ItemSession | null {
  const state = transition(previous.state, show ? 'beginSolution' : 'endSolution', guardsFor(facts));
  return state === null ? null : { ...previous, state };
}
