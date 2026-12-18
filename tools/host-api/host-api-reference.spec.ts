import { describe, expect, it } from 'vitest';

import { buildReference, PAGES } from './host-api-reference';

/**
 * The API reference on the site is built from `plans/host-api.md` and the custom-elements manifest
 * (roadmap 5 phase 25, D3). The site build fails on the same problems; this spec catches them on a
 * push that changes only `host-api.md`, which builds no site.
 */

const reference = buildReference();

describe('the API reference built from host-api.md', () => {
  it('has no problems: every built member has JSDoc, and no plan note or repo link is published', () => {
    expect(reference.problems).toEqual([]);
  });

  it('builds every page, each with its members', () => {
    expect(reference.pages.map(page => page.slug)).toEqual(PAGES.map(page => page.slug));
    for (const slug of ['qti-test', 'qti-item']) {
      expect(reference.members.filter(member => member.page === slug).length).toBeGreaterThan(20);
    }
  });

  it('takes the text of a built member from its JSDoc, and marks a member that is not built', () => {
    const startAt = reference.members.find(member => member.id === 'qti-test startAt');
    expect(startAt).toMatchObject({ names: ['startAt', 'start-at'], planned: false });
    expect(reference.members.find(member => member.id === 'qti-test navigateTo')?.label).toBe('navigateTo(type, id?)');
    expect(reference.members.find(member => member.id === 'qti-item qc-item-answer-key-shown')?.planned).toBe(true);
  });

  it('groups the hooks, and marks the ones that are not built', () => {
    const body = reference.pages.find(page => page.slug === 'qti-test')!.body;
    const hooks = body.slice(body.indexOf('## Hooks'), body.indexOf('## Delivery options'));
    expect(hooks).toMatch(/\| <span class="api-planned">planned<\/span> `qc-item-answer-key-shown`/);
    expect(hooks).toMatch(/\| `qc-item-transform`/);
    expect(hooks).toMatch(/\| `qc-item-stimulus-place` \|/);
  });

  it('publishes no Now column', () => {
    for (const page of reference.pages) expect(page.body).not.toMatch(/\|\s*Now\s*\|/);
  });
});
