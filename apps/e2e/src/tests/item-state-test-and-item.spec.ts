import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';

import { ITEM_STATE_ITEM, ITEM_STATE_REF, ITEM_STATE_TEST } from './item-state.fixtures';

import type { QtiItemState } from '@qti-components/base';
import type { QtiItem } from '@qti-components/item';
import type { QtiTest, QtiTestState } from '@qti-components/test';

/**
 * An item's state is the same object in a test and on its own (roadmap 5, phase 8, done when): an item
 * a `<qti-test>` saved restores into a `<qti-item>` unchanged, and the state of that `<qti-item>`
 * restores into the test. Host-neutral: a host that delivers items both ways, and moves a candidate's
 * answers between them.
 */
describe('an item state moves between qti-test and qti-item', () => {
  let host: HTMLDivElement | undefined;
  afterEach(() => {
    host?.remove();
    host = undefined;
  });

  /** A test on the Getting started test; `before` runs before it connects, as a host assigns `state`. */
  const mountTest = async (before: (qtiTest: QtiTest) => void): Promise<QtiTest> => {
    host = document.createElement('div');
    render(
      html`<qti-test src=${ITEM_STATE_TEST} navigate="item">
        <test-navigation><test-container></test-container></test-navigation>
      </qti-test>`,
      host
    );
    const qtiTest = host.querySelector('qti-test') as QtiTest;
    before(qtiTest);
    document.body.append(host);
    await expect.poll(() => qtiTest.item(ITEM_STATE_REF), { timeout: 10000 }).toBeTruthy();
    return qtiTest;
  };

  const mountItem = async (before: (qtiItem: QtiItem) => void): Promise<QtiItem> => {
    host = document.createElement('div');
    render(html`<qti-item src=${ITEM_STATE_ITEM}><item-container></item-container></qti-item>`, host);
    const qtiItem = host.querySelector('qti-item') as QtiItem;
    before(qtiItem);
    document.body.append(host);
    await expect.poll(() => qtiItem.item, { timeout: 10000 }).toBeTruthy();
    return qtiItem;
  };

  /** One value of a rendered item, read through its public `variables`. */
  const valueOf = (item: { variables: readonly { identifier: string; value: unknown }[] } | undefined, id: string) =>
    item?.variables.find(v => v.identifier === id)?.value;

  const valueIn = (state: QtiItemState | undefined, identifier: string) =>
    state?.variables.find(v => v.identifier === identifier)?.value;

  it('restores an item the test saved into qti-item, and the item back into the test', async () => {
    // The candidate answered "light" and "oxygen" in the test and ended the attempt: score 1.
    const answered: QtiTestState = {
      version: 1,
      test: {
        items: [
          {
            identifier: ITEM_STATE_REF,
            variables: [
              { identifier: 'RESPONSE', type: 'response', value: 'light' },
              { identifier: 'GAS', type: 'response', value: 'oxygen' },
              { identifier: 'numAttempts', type: 'response', value: '1' },
              { identifier: 'SCORE', type: 'outcome', value: '1' }
            ]
          }
        ],
        outcomes: []
      },
      session: { navItemRefId: ITEM_STATE_REF }
    };
    let qtiTest = await mountTest(t => (t.state = answered));
    await expect.poll(() => valueOf(qtiTest.item(ITEM_STATE_REF), 'GAS')).toBe('oxygen');
    const savedByTheTest = qtiTest.state.test.items.find(i => i.identifier === ITEM_STATE_REF)!;
    expect(valueIn(savedByTheTest, 'RESPONSE')).toBe('light');
    host!.remove();

    // The same object, unchanged, into a qti-item.
    const qtiItem = await mountItem(i => (i.state = savedByTheTest));
    await expect.poll(() => valueOf(qtiItem.item, 'RESPONSE')).toBe('light');
    expect(valueOf(qtiItem.item, 'GAS')).toBe('oxygen');
    expect(qtiItem.getOutcome('SCORE')?.value).toBe('1');
    expect(valueIn(qtiItem.state, 'numAttempts')).toBe('1');

    // The candidate goes on on the item: a scorer sets the score to 0.
    qtiItem.setOutcomes([{ identifier: 'SCORE', value: '0' }]);
    await expect.poll(() => valueIn(qtiItem.state, 'SCORE')).toBe('0');
    const savedByTheItem = qtiItem.state!;
    host!.remove();

    // And back into a test.
    qtiTest = await mountTest(t => {
      t.state = { ...answered, test: { items: [savedByTheItem], outcomes: [] } };
    });
    await expect.poll(() => qtiTest.item(ITEM_STATE_REF)?.getOutcome('SCORE')?.value).toBe('0');
    expect(valueOf(qtiTest.item(ITEM_STATE_REF), 'RESPONSE')).toBe('light');
  });
});
