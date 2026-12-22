import { seedItemLifecycle, transition, itemLifecycleGuards } from './item-lifecycle.js';

import type { Effect } from '../state/commands.js';
import type { ItemInstanceId } from '../state/delivery-state.js';
import type { ItemSession, ItemSessionFacts } from './item-session.js';

/**
 * One item session of the part being submitted: its instance, its session so far, and its facts now.
 *
 * @beta
 */
export interface PartSubmissionItem {
  readonly item: ItemInstanceId;
  /** The session as the delivery kept it; null when it has none yet (a restored state). */
  readonly previous: ItemSession | null;
  readonly facts: ItemSessionFacts;
}

/**
 * The part's item sessions after the submission, in the order given, and what the runtime has to run.
 *
 * @beta
 */
export interface PartSubmission {
  readonly sessions: { readonly item: ItemInstanceId; readonly session: ItemSession }[];
  /** `runOutcomeProcessing` once, after the items. */
  readonly effects: Effect[];
}

const OVER = new Set(['closed', 'review', 'solution']);

/**
 * Submits a part with simultaneous submission as a whole (QTI 3 info model §2.8.2, implementation
 * guide §4.1): "response processing cannot take place until the test part is complete", and then
 * the candidate's responses "are all submitted together". Each item the candidate opened has its one
 * and only attempt counted and its session closes. Its responses were already processed in the
 * background while the part ran, without ending the attempt (the paper-exam model, decided
 * 2026-12-01), so nothing is processed again here. An item never opened (`completionStatus`
 * `not_attempted`) is closed with its NULL responses and counts no attempt, as a skipped item is. A
 * session already over is left as it is. Outcome processing runs once, after the items (§2.9).
 *
 * Returns null for a part with individual submission: its items are submitted one by one.
 *
 * Experimental (0.x): roadmap 1 phase T6; see `plans/host-api.md` → "A simultaneous part is a paper exam".
 *
 * @beta
 */
export function submitTestPart(items: readonly PartSubmissionItem[]): PartSubmission | null {
  if (items.some(({ facts }) => facts.submissionMode !== 'simultaneous')) return null;
  const sessions: PartSubmission['sessions'] = [];
  const effects: Effect[] = [];
  for (const { item, previous, facts } of items) {
    const { adaptive } = facts;
    const state = previous?.state ?? seedItemLifecycle(facts);
    if (OVER.has(state)) {
      sessions.push({ item, session: { state, numAttempts: facts.numAttempts, adaptive } });
      continue;
    }
    // A restored session not on screen seeds as `initial`; `completionStatus` still says it was opened.
    const opened = state !== 'initial' || facts.completionStatus !== 'not_attempted';
    const guards = itemLifecycleGuards({ ...facts, left: facts.passed, modalFeedback: false });
    sessions.push({
      item,
      session: {
        state: transition(state, 'endItemSession', guards) ?? 'closed',
        numAttempts: facts.numAttempts + (opened ? 1 : 0),
        adaptive
      }
    });
  }
  effects.push({ type: 'runOutcomeProcessing' });
  return { sessions, effects };
}

/**
 * Submits a part with individual submission as a whole (QTI 3 info model §2.8.1, §2.2.1): each item
 * session of the part ends (`endItemSession`), also one the candidate never opened, and a session
 * already over is left as it is. No attempt ends: an answer changed since its last check stays
 * unscored and counts nothing, and `numAttempts` is what it was. Outcome processing is not run here;
 * the caller runs it after the submission (§2.9).
 *
 * Returns null for a part with simultaneous submission: `submitTestPart` submits that one.
 *
 * Decided 2026-12-22: `submit()` closes every individual part, as QTI's end of a test.
 *
 * @beta
 */
export function endIndividualPart(items: readonly PartSubmissionItem[]): PartSubmission | null {
  if (items.some(({ facts }) => facts.submissionMode !== 'individual')) return null;
  const sessions: PartSubmission['sessions'] = items.map(({ item, previous, facts }) => {
    const { adaptive, numAttempts } = facts;
    const state = previous?.state ?? seedItemLifecycle(facts);
    if (OVER.has(state)) return { item, session: { state, numAttempts, adaptive } };
    const guards = itemLifecycleGuards({ ...facts, left: facts.passed, modalFeedback: false });
    return { item, session: { state: transition(state, 'endItemSession', guards) ?? 'closed', numAttempts, adaptive } };
  });
  return { sessions, effects: [] };
}
