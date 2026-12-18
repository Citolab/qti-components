import { describe, expect, it } from 'vitest';

import { PUBLIC_ITEM_EVENTS } from '@qti-components/elements/public-events';
import { PUBLIC_QTI_ITEM_EVENTS } from '@qti-components/item/public-events';

import { PUBLIC_CORRECTION_EVENTS } from './public-events';

const raw = import.meta.glob<string>('/packages/qti-corrections/src/**/*.ts', {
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
    // Internal and older than this spec: not composed, between a correction mixin and its item.
    used.delete('qc-interaction-response-changed');
    for (const name of used)
      expect(
        [
          ...Object.keys(PUBLIC_CORRECTION_EVENTS),
          ...Object.keys(PUBLIC_ITEM_EVENTS),
          ...Object.keys(PUBLIC_QTI_ITEM_EVENTS)
        ],
        name
      ).toContain(name);
  });

  it('every declared event is still used by the source', () => {
    for (const name of Object.keys(PUBLIC_CORRECTION_EVENTS)) expect(text, name).toContain(`'${name}'`);
  });

  it('every declared name uses the qc- prefix and has no alias: they are new in 10.0', () => {
    for (const [name, { deprecated }] of Object.entries(PUBLIC_CORRECTION_EVENTS)) {
      expect(name.startsWith('qc-')).toBe(true);
      expect(deprecated, name).toBeUndefined();
    }
  });

  it('no source sends or listens to the names these requests replace', () => {
    // As an event: sent or listened to; the tag names of the controls stay.
    for (const old of [
      'item-show-correct-response',
      'item-show-candidate-correction',
      'item-switch-correct-response-mode'
    ])
      expect(text, old).not.toMatch(new RegExp(`(addEventListener|CustomEvent)\\(\\s*'${old}'`));
  });
});
