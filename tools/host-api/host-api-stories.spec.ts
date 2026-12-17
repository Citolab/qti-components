import { readFileSync } from 'fs';
import { resolve } from 'path';

import { describe, expect, it } from 'vitest';

import { filesNaming, GAPS, membersOf, repoRoot, testFiles } from './host-api-members';

/**
 * Every member `plans/host-api.md` promises has a contract story: an `.api` (or, for delivery
 * options, `.config`) story of its element that names it (`.claude/rules/tests.md`). The check is
 * that a story names the member; that its play function fails when the member breaks is for
 * review.
 *
 * `GAPS` (in `host-api-members.ts`) lists the members without one today, each with why. It only
 * shrinks: a member that gets a story must leave it, and a new member arrives with its story.
 */

/**
 * Gaps a story names for another element's member of the same name, which the name check cannot
 * tell apart: the item-handle stories in `qti-item.api.stories.ts` set the inner item's `disabled`
 * and `readonly` and call its `getOutcome()` and `showSolution()`, not `<qti-item>`'s. They stay
 * gaps until their own story exists.
 */
const NAMED_FOR_ANOTHER_ELEMENT = new Set([
  'qti-item disabled',
  'qti-item readonly',
  'qti-item getOutcome',
  'qti-item showSolution'
]);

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
    expect(Object.keys(GAPS).filter(id => !uncovered.includes(id) && !NAMED_FOR_ANOTHER_ELEMENT.has(id))).toEqual([]);
  });

  it('keeps every member named for another element on the gap list', () => {
    expect([...NAMED_FOR_ANOTHER_ELEMENT].filter(id => !(id in GAPS))).toEqual([]);
  });

  it('lists no gap that host-api.md no longer has', () => {
    const ids = new Set(members.map(member => member.id));
    expect(Object.keys(GAPS).filter(id => !ids.has(id))).toEqual([]);
  });
});
