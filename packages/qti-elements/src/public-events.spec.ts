import { describe, expect, it } from 'vitest';

import { dispatchPublic, listenPublic, PUBLIC_ITEM_EVENTS } from './public-events';

const raw = import.meta.glob<string>('/packages/qti-elements/src/**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true
});

describe('public item events', () => {
  const text = Object.entries(raw)
    .filter(([path]) => !/\.(spec|stories)\.ts$/.test(path) && !path.endsWith('/public-events.ts'))
    .map(([, source]) => source)
    .join('\n');

  it('every qc- name in the source is declared', () => {
    const used = new Set(text.match(/'qc-[a-z-]+'/g)?.map(n => n.slice(1, -1)));
    for (const name of used) expect(Object.keys(PUBLIC_ITEM_EVENTS), name).toContain(name);
  });

  it('every declared event is still dispatched by the source', () => {
    for (const name of Object.keys(PUBLIC_ITEM_EVENTS)) expect(text, name).toContain(`'${name}'`);
  });

  it('every declared name uses the qc- prefix, and no cito- name is left in the source', () => {
    for (const name of Object.keys(PUBLIC_ITEM_EVENTS)) expect(name.startsWith('qc-'), name).toBe(true);
    expect(text.match(/'cito-[a-z-]+'/g)).toBeNull();
  });
});

describe('dispatchPublic / listenPublic (item)', () => {
  it('sends only the qc- name; the 9.x and prerelease names are neither sent nor handled', () => {
    const el = document.createElement('div');
    const names: string[] = [];
    for (const name of ['qc-item-rubric-place', 'qc-item-rubric-placement', 'cito-item-rubric-placement'])
      el.addEventListener(name, e => names.push(e.type));
    let handled = 0;
    listenPublic(el, 'qc-item-rubric-place', () => handled++);

    dispatchPublic(el, 'qc-item-rubric-place', { className: 'x', element: el }, true);
    expect(names).toEqual(['qc-item-rubric-place']);
    expect(handled).toBe(1);

    el.dispatchEvent(new CustomEvent('cito-item-rubric-placement', { detail: { className: 'x', element: el } }));
    el.dispatchEvent(new CustomEvent('qc-item-rubric-placement', { detail: { className: 'x', element: el } }));
    expect(handled).toBe(1);
  });

  it('a cancel reports the event as cancelled', () => {
    const el = document.createElement('div');
    el.addEventListener('qc-item-rubric-place', e => e.preventDefault());
    expect(dispatchPublic(el, 'qc-item-rubric-place', { className: 'x', element: el }, true)).toBe(false);
  });
});
