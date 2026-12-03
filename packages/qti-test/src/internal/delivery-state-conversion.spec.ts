import { describe, expect, it } from 'vitest';

import { buildTestModel, fixedClock, parseDeliveryState } from '@qti-components/delivery';

import { deliveryStateFromQtiTestState, qtiTestStateFromDeliveryState } from './delivery-state-conversion';

import type { QtiTestState } from '../types/qti-test-state';

const ORDER = ['item-2', 'item-1', 'item-3'];

/** A nonlinear part with max-attempts 2, or a linear one with the default of 1. */
const modelOf = (navigationMode: 'linear' | 'nonlinear') =>
  buildTestModel(
    new DOMParser().parseFromString(
      `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="T">
        <qti-test-part identifier="P1" navigation-mode="${navigationMode}" submission-mode="individual">
          ${navigationMode === 'nonlinear' ? '<qti-item-session-control max-attempts="2"/>' : ''}
          <qti-assessment-section identifier="S1" title="S1" visible="true">
            <qti-assessment-item-ref identifier="item-2" href="i2.xml"/>
            <qti-assessment-item-ref identifier="item-1" href="i1.xml"/>
            <qti-assessment-item-ref identifier="item-3" href="i3.xml"/>
          </qti-assessment-section>
        </qti-test-part>
      </qti-assessment-test>`,
      'application/xml'
    ).documentElement
  );

const inputs = { order: ORDER, seed: 'seed-1', clock: fixedClock(1_700_000_000_000), model: modelOf('nonlinear') };

const stored: QtiTestState = {
  version: 1,
  test: {
    items: [
      { identifier: 'item-1', variables: [{ identifier: 'RESPONSE', type: 'response', value: ['A', 'B'] }] },
      { identifier: 'item-2', variables: [{ identifier: 'SCORE', value: '1' }], state: { RESPONSE: '{"pci":1}' } }
    ],
    outcomes: [{ identifier: 'TOTAL', value: '3' }]
  },
  session: { navItemRefId: 'item-1', plugins: { bookmarks: ['item-3'] } }
};

const notRun = { spent: 0, since: null };
const fresh = { lifecycle: 'initial', numAttempts: 0, completionStatus: 'not_attempted', duration: notRun } as const;

describe('deliveryStateFromQtiTestState', () => {
  it('takes the order, seed and start from the inputs, and the item on screen and plugins from the state', () => {
    expect(deliveryStateFromQtiTestState(stored, inputs)).toEqual({
      version: 1,
      seed: 'seed-1',
      startedAt: 1_700_000_000_000,
      current: 'item-1',
      order: ORDER,
      // No time yet: reading the stored durations back is roadmap 1 T5b.
      timing: { test: notRun, testParts: {}, sections: {} },
      plugins: { bookmarks: ['item-3'] },
      items: {
        'item-2': { itemRefIdentifier: 'item-2', occurrence: 1, ...fresh },
        'item-1': { itemRefIdentifier: 'item-1', occurrence: 1, ...fresh, lifecycle: 'interacting' },
        'item-3': { itemRefIdentifier: 'item-3', occurrence: 1, ...fresh }
      }
    });
  });

  it('derives each item session from its attempts and position (roadmap 1 T3d)', () => {
    const withAttempts = (numAttempts: string, completionStatus = 'completed') => [
      { identifier: 'numAttempts', type: 'response' as const, value: numAttempts },
      { identifier: 'completionStatus', type: 'outcome' as const, value: completionStatus }
    ];
    const state: QtiTestState = {
      ...stored,
      test: {
        items: [
          { identifier: 'item-2', variables: withAttempts('2') },
          { identifier: 'item-1', variables: withAttempts('1') },
          { identifier: 'item-3', variables: withAttempts('1') }
        ],
        outcomes: []
      },
      session: { navItemRefId: 'item-1' }
    };
    // Nonlinear, max-attempts 2: used up, on screen, left with one attempt open.
    expect(deliveryStateFromQtiTestState(state, inputs).items).toMatchObject({
      'item-2': { lifecycle: 'closed', numAttempts: 2, completionStatus: 'completed' },
      'item-1': { lifecycle: 'interacting', numAttempts: 1 },
      'item-3': { lifecycle: 'suspended', numAttempts: 1 }
    });
    // Linear, max-attempts 1: passed and closed, on screen with its attempt used, not reached.
    const linear = deliveryStateFromQtiTestState(
      { ...state, test: { items: [{ identifier: 'item-2', variables: withAttempts('0', 'unknown') }], outcomes: [] } },
      { ...inputs, model: modelOf('linear') }
    );
    expect(linear.items).toMatchObject({
      'item-2': { lifecycle: 'closed', numAttempts: 0, completionStatus: 'unknown' },
      'item-1': { lifecycle: 'interacting', numAttempts: 0, completionStatus: 'not_attempted' },
      'item-3': { lifecycle: 'initial' }
    });
  });

  it('gives a state a later release reads back', () => {
    const delivery = deliveryStateFromQtiTestState(stored, inputs);
    expect(parseDeliveryState(JSON.parse(JSON.stringify(delivery)))).toEqual(delivery);
  });

  it('keeps no position for an item the order does not have', () => {
    const state = { ...stored, session: { navItemRefId: 'gone' } };
    expect(deliveryStateFromQtiTestState(state, inputs).current).toBeNull();
  });

  it('keeps no position for a section only (navigate="section"): lossy until DeliveryState is the source', () => {
    const state = { ...stored, session: { navPartId: 'P1', navSectionId: 'S1' } };
    expect(deliveryStateFromQtiTestState(state, inputs).current).toBeNull();
  });

  it('starts with no plugin entries when the state has none', () => {
    expect(deliveryStateFromQtiTestState({ ...stored, session: {} }, inputs).plugins).toEqual({});
  });
});

describe('qtiTestStateFromDeliveryState', () => {
  it('round-trips the position, the plugin entries and the values', () => {
    const delivery = deliveryStateFromQtiTestState(stored, inputs);
    expect(qtiTestStateFromDeliveryState(delivery, stored.test)).toEqual(stored);
  });

  it('writes no position before the first navigation and no empty plugins', () => {
    const delivery = deliveryStateFromQtiTestState({ ...stored, session: {} }, inputs);
    expect(qtiTestStateFromDeliveryState(delivery, stored.test).session).toEqual({});
  });

  it('keeps a with-replacement clone on screen as its instance id, item-1#2', () => {
    const withClone = { ...inputs, order: ['item-1', 'item-2', 'item-1#2'] };
    const state = { ...stored, session: { navItemRefId: 'item-1#2' } };
    const delivery = deliveryStateFromQtiTestState(state, withClone);
    expect(delivery.current).toBe('item-1#2');
    expect(delivery.items['item-1#2']).toEqual({
      itemRefIdentifier: 'item-1',
      occurrence: 2,
      ...fresh,
      lifecycle: 'interacting'
    });
    expect(qtiTestStateFromDeliveryState(delivery, stored.test).session.navItemRefId).toBe('item-1#2');
  });

  it('copies the values, so the result does not share arrays with its input', () => {
    const result = qtiTestStateFromDeliveryState(deliveryStateFromQtiTestState(stored, inputs), stored.test);
    (result.test.items[0].variables[0].value as string[]).push('C');
    expect(stored.test.items[0].variables[0].value).toEqual(['A', 'B']);
  });
});
