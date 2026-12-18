import { describe, expect, it } from 'vitest';

import { PUBLIC_ITEM_EVENTS } from '@qti-components/elements/public-events';

import { dispatchPublic, dispatchTransform, listenPublic, PUBLIC_EVENTS } from './public-events';

const raw = import.meta.glob<string>('/packages/qti-test/src/**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true
});

describe('public events', () => {
  const text = Object.entries(raw)
    .filter(([path]) => !/\.(spec|stories)\.ts$/.test(path) && !path.endsWith('/public-events.ts'))
    .map(([, source]) => source)
    .join('\n');

  it('every qc- name in the source is declared', () => {
    const used = new Set(text.match(/'qc-[a-z-]+'/g)?.map(n => n.slice(1, -1)));
    for (const name of used)
      expect([...Object.keys(PUBLIC_EVENTS), ...Object.keys(PUBLIC_ITEM_EVENTS)], name).toContain(name);
  });

  it('every declared event is still used by the source', () => {
    for (const name of Object.keys(PUBLIC_EVENTS)) expect(text, name).toContain(`'${name}'`);
  });

  it('every declared name uses the qc- prefix', () => {
    for (const name of Object.keys(PUBLIC_EVENTS)) expect(name.startsWith('qc-'), name).toBe(true);
  });

  it('no source dispatches or listens to a cito- or 7.x name directly', () => {
    const own = Object.entries(raw)
      .filter(([path]) => !/\.(spec|stories)\.ts$/.test(path) && !path.endsWith('/public-events.ts'))
      .map(([, source]) => source)
      .join('\n');
    expect(own.match(/'cito-[a-z-]+'/g)).toBeNull();
    for (const old of [
      'qti-request-navigation',
      'on-test-switch-view',
      'qti-assessment-test-connected',
      'qti-state-changed'
    ])
      expect(own, old).not.toContain(`'${old}'`);
  });
});

describe('dispatchPublic / listenPublic', () => {
  it('sends only the qc- name', () => {
    const el = document.createElement('div');
    const names: string[] = [];
    el.addEventListener('cito-test-navigate', e => names.push(e.type));
    el.addEventListener('qc-test-navigate', e => names.push(e.type));
    let handled = 0;
    listenPublic(el, 'qc-test-navigate', () => handled++);

    dispatchPublic(el, 'qc-test-navigate', { type: 'item', id: 'i1' });

    expect(names).toEqual(['qc-test-navigate']);
    expect(handled).toBe(1);
  });

  it('a second dispatch with the same detail object is handled again', () => {
    const el = document.createElement('div');
    let handled = 0;
    listenPublic(el, 'qc-test-loaded', () => handled++);
    const test = document.createElement('div') as never;
    dispatchPublic(el, 'qc-test-loaded', test);
    dispatchPublic(el, 'qc-test-loaded', test);
    expect(handled).toBe(2);
  });
});

describe('dispatchTransform', () => {
  const transform = (listener: (waitUntil: (work: PromiseLike<unknown>) => void) => void) => {
    const test = document.createElement('div');
    test.addEventListener('qc-test-transform', ({ detail }) => listener(detail.waitUntil));
    return dispatchTransform(test, 'qc-test-transform', { transformer: {} as never });
  };

  it('waits for every promise, also one handed over while waiting', async () => {
    const done: string[] = [];
    await transform(waitUntil =>
      waitUntil(
        Promise.resolve().then(() => {
          done.push('first');
          waitUntil(new Promise(resolve => setTimeout(resolve, 10)).then(() => done.push('second')));
        })
      )
    );
    expect(done).toEqual(['first', 'second']);
  });

  it('rejects when the work of any listener does', async () => {
    const rendered = transform(waitUntil => {
      waitUntil(Promise.resolve());
      waitUntil(Promise.reject(new Error('No connection')));
    });
    await expect(rendered).rejects.toThrow('No connection');
  });

  it('throws on waitUntil after the wait: the change would be lost', async () => {
    let late = () => {};
    await transform(waitUntil => (late = () => waitUntil(Promise.resolve())));
    expect(late).toThrow(/qc-test-transform.*in the listener itself/);
  });
});
