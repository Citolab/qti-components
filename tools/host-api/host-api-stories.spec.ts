import { readFileSync } from 'fs';
import { resolve } from 'path';

import { describe, expect, it } from 'vitest';

import { filesNaming, membersOf, repoRoot, testFiles } from './host-api-members';

/**
 * Every member `plans/host-api.md` promises has a contract story: an `.api` (or, for delivery
 * options, `.config`) story of its element that names it (`.claude/rules/tests.md`). The check is
 * that a story names the member; that its play function fails when the member breaks is for
 * review.
 *
 * `GAPS` lists the members without one today, each with why. It only shrinks: a member that gets
 * a story must leave it, and a new member arrives with its story.
 */

const PHASE_8 = 'not built: roadmap 5 phase 8 (`<qti-item>` has the shape of `<qti-test>`)';
const PHASE_9 = 'not built: roadmap 5 phase 9 (hooks, `reset`)';
const EVENTS_SLICE = 'built, story to write: phase 10, the qti-test events and requests';
const LATER_SLICE = 'built, story to write: phase 10, a later slice';

const GAPS: Record<string, string> = {
  'qti-test requestTimeout': 'not built: the property exists, but nothing reads it',
  'qti-test endAttempt': 'not built: only the `qc-test-end-attempt` request today',
  'qti-test submit': LATER_SLICE,
  'qti-test reset': PHASE_9,
  'qti-test item': 'not built: `computedContext.itemElement(instance)` today',
  'item refIdentifier': 'not built: `assessmentItemRefId` today',
  'item disabled': LATER_SLICE,
  'item readonly': LATER_SLICE,
  'item processResponse': LATER_SLICE,
  'qti-test qc-test-navigation-started': EVENTS_SLICE,
  'qti-test qc-test-navigated': EVENTS_SLICE,
  'qti-test qc-test-navigation-failed': EVENTS_SLICE,
  'qti-test qc-test-time-up': EVENTS_SLICE,
  'qti-test qc-test-items-skipped': EVENTS_SLICE,
  'qti-test qc-test-end-reached': EVENTS_SLICE,
  'qti-test qc-test-submitted': EVENTS_SLICE,
  'qti-test qc-test-part-submitted': EVENTS_SLICE,
  'qti-test qc-item-rendered': EVENTS_SLICE,
  'qti-test qc-item-feedback-show': 'not built under this name: `qc-feedback-show` today',
  'qti-test qc-item-feedback-hidden': 'not built under this name: `qc-feedback-hide` today',
  'qti-test qc-item-answer-key-shown': PHASE_9,
  'qti-test qc-item-correction-shown': PHASE_9,
  'qti-test qc-item-rubric-place': 'not built under this name: `qc-item-rubric-placement` today',
  'qti-test qc-test-end-attempt': EVENTS_SLICE,
  'qti-test qc-test-submit': EVENTS_SLICE,
  'qti-test qc-test-switch-view': EVENTS_SLICE,
  'qti-test qc-test-update-plugin-state': EVENTS_SLICE,
  'qti-test qc-test-update-comment': EVENTS_SLICE,
  'qti-item src': PHASE_8,
  'qti-item xml': PHASE_8,
  'qti-item state': PHASE_8,
  'qti-item view': LATER_SLICE,
  'qti-item qtiContext': LATER_SLICE,
  'qti-item disabled': PHASE_8,
  'qti-item readonly': PHASE_8,
  'qti-item postLoadTransformCallback': PHASE_8,
  'qti-item endAttempt': PHASE_8,
  'qti-item reset': PHASE_9,
  'qti-item item': PHASE_8,
  'qti-item qc-item-loaded': PHASE_8,
  'qti-item qc-item-load-failed': PHASE_8,
  'qti-item qc-item-rendered': LATER_SLICE,
  'qti-item qc-item-state-changed': PHASE_8,
  'qti-item qc-item-response-changed': LATER_SLICE,
  'qti-item qc-item-attempt-ended': PHASE_8,
  'qti-item qc-item-feedback-show': 'not built under this name: `qc-feedback-show` today',
  'qti-item qc-item-feedback-hidden': 'not built under this name: `qc-feedback-hide` today',
  'qti-item qc-item-answer-key-shown': PHASE_9,
  'qti-item qc-item-correction-shown': PHASE_9,
  'qti-item qc-item-rubric-place': 'not built under this name: `qc-item-rubric-placement` today',
  'qti-item qc-item-end-attempt': PHASE_8,
  'qti-item qc-item-set-outcomes': LATER_SLICE,
  'qti-item qc-item-switch-view': 'not built under this name: `item-switch-view` today',
  'qti-item qc-item-show-correct-response': 'not built under this name: `item-show-correct-response` today',
  'qti-item qc-item-show-candidate-correction': 'not built under this name: `item-show-candidate-correction` today',
  'test-container customElementRegistry': LATER_SLICE,
  'test-container <template><style>': LATER_SLICE,
  'test-stamp debug': LATER_SLICE,
  'test-stamp test.plugins': LATER_SLICE,
  'test-stamp <test-section-link section-id="…">': LATER_SLICE,
  'test-lock unlock': LATER_SLICE
};

const members = membersOf(readFileSync(resolve(repoRoot, 'plans/host-api.md'), 'utf8'));
const files = testFiles();
const uncovered = members.filter(member => filesNaming(member, files).length === 0).map(member => member.id);

describe('contract stories for plans/host-api.md', () => {
  it('reads the members from every reference section', () => {
    const ids = members.map(member => member.id);
    expect(ids).toEqual(
      expect.arrayContaining(['qti-test startAt', 'qti-test navigateTo', 'qti-item pciAllow', 'test-lock unlock'])
    );
    expect(members.find(member => member.id === 'qti-test startAt')?.names).toEqual(['startAt', 'start-at']);
    expect(members.length).toBeGreaterThan(100);
  });

  it('has a story for every member that is not a listed gap', () => {
    expect(uncovered.filter(id => !(id in GAPS))).toEqual([]);
  });

  it('lists no gap that has a story now (take it off the list)', () => {
    expect(Object.keys(GAPS).filter(id => !uncovered.includes(id))).toEqual([]);
  });

  it('lists no gap that host-api.md no longer has', () => {
    const ids = new Set(members.map(member => member.id));
    expect(Object.keys(GAPS).filter(id => !ids.has(id))).toEqual([]);
  });
});
