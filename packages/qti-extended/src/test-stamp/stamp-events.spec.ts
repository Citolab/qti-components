import { describe, expect, it } from 'vitest';

import { STAMP_EVENTS } from './stamp-events';

const raw = import.meta.glob<string>('/packages/qti-extended/src/**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true
});

/**
 * The stamp's own event is declared in `STAMP_EVENTS`; the other `qc-` events the plugins send are
 * the test's (`PUBLIC_EVENTS`), sent through `dispatchPublic`.
 */
describe("the stamp's event", () => {
  it('every qc-stamp- name in the plugins is declared', () => {
    const text = Object.entries(raw)
      .filter(([path]) => !/\.(spec|stories)\.ts$/.test(path))
      .map(([, source]) => source)
      .join('\n');
    const used = new Set(text.match(/'qc-stamp-[a-z-]+'/g)?.map(name => name.slice(1, -1)));
    expect([...used]).toEqual(Object.keys(STAMP_EVENTS));
  });

  it('is qc-, with its old qti- name as the alias', () => {
    expect(STAMP_EVENTS).toEqual({
      'qc-stamp-context-updated': { kind: 'notification', deprecated: 'qti-stamp-context-updated' }
    });
  });
});
