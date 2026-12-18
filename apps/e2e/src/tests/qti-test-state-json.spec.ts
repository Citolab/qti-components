import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';

import { TEST_CONTEXT } from '@qti-components/base/internal';
import { stateFromContexts } from '@qti-components/test';

import { WITH_REPLACEMENT_LOOKUPS_TEST } from '../stories/conformance/spec/selection/selection.fixtures';
import checkmate1 from './fixtures/stored-states/checkmate-1.json';
import checkmate2 from './fixtures/stored-states/checkmate-2.json';
import checkmate3 from './fixtures/stored-states/checkmate-3.json';
import { STORED_STATES_FIXTURES } from './stored-states.fixtures';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiTest, StoredTestContext } from '@qti-components/test';

/**
 * What `qtiTest.state` and `qtiTest.testContext` read, as JSON, through a session: loading, an item
 * on screen, answers with response and outcome processing, values and comments set by the host, and
 * a stored 9.x state resumed. Roadmap 1 T8d2 moves the values onto a live `DeliveryState`; both
 * must read the same before and after (the snapshots were written before the move).
 *
 * `testContext` is read as hosts and expressions read it: per variable the identifier, kind, value
 * and the declaration facts expressions use. The time spent (`session.timing`) changes at every
 * read and is left out.
 */

type Mounted = { qtiTest: QtiTest; item: (identifier: string) => Promise<QtiAssessmentItem> };

const DEMO_TEST = `${STORED_STATES_FIXTURES}demo-package/assessment-test.xml`;

const stateJson = (qtiTest: QtiTest) => {
  const { timing: _timing, ...session } = qtiTest.state.session;
  return JSON.parse(JSON.stringify({ ...qtiTest.state, session }));
};

const contextJson = (qtiTest: QtiTest) =>
  JSON.parse(
    JSON.stringify({
      items: qtiTest[TEST_CONTEXT].items.map(({ identifier, href, category, valid, state, comment, variables }) => ({
        identifier,
        href,
        category,
        valid,
        state,
        comment,
        variables: variables.map(({ identifier, type, value, baseType, cardinality, defaultValue }) => ({
          identifier,
          type,
          value,
          baseType,
          cardinality,
          defaultValue
        }))
      })),
      testOutcomeVariables: qtiTest[TEST_CONTEXT].testOutcomeVariables?.map(
        ({ identifier, type, value, baseType, cardinality, defaultValue }) => ({
          identifier,
          type,
          value,
          baseType,
          cardinality,
          defaultValue
        })
      )
    })
  );

describe('qti-test state and testContext JSON', () => {
  let host: HTMLDivElement;
  afterEach(() => host?.remove());

  const mount = async (
    url: string,
    items: number,
    { navigate = 'item', seed, before }: { navigate?: string; seed?: string; before?: (t: QtiTest) => void } = {}
  ): Promise<Mounted> => {
    host = document.createElement('div');
    render(
      html`<qti-test src=${url} navigate=${navigate} .qtiContext=${seed ? { QTI_CONTEXT: { seed } } : undefined}>
        <test-navigation>
          <test-container></test-container>
        </test-navigation>
      </qti-test>`,
      host
    );
    const qtiTest = host.querySelector('qti-test') as QtiTest;
    before?.(qtiTest);
    document.body.append(host);
    await expect.poll(() => qtiTest.state.test.items.length, { timeout: 5000 }).toBe(items);
    const item = async (identifier: string) => {
      const find = () =>
        host
          .querySelector('test-container')
          ?.shadowRoot?.querySelector<QtiAssessmentItem>(
            `qti-assessment-item-ref[identifier="${CSS.escape(identifier)}"] qti-assessment-item`
          ) ?? null;
      await expect.poll(find, { timeout: 5000 }).not.toBeNull();
      // The item reports its variables once it has rendered; let that reach the test.
      await find()!.updateComplete;
      for (let i = 0; i < 5; i++) await new Promise(resolve => setTimeout(resolve));
      return find() as QtiAssessmentItem;
    };
    return { qtiTest, item };
  };

  it('reads the same through an individual part with clones, answers and outcome processing', async () => {
    const { qtiTest, item } = await mount(WITH_REPLACEMENT_LOOKUPS_TEST, 3, { seed: 'with-replacement' });
    // The items not on screen show what a fresh load gives them: `not_attempted`.

    const first = await item('ITM-choice');
    expect({ state: stateJson(qtiTest), context: contextJson(qtiTest) }).toMatchSnapshot('first item on screen');

    first.updateResponseVariable('RESPONSE', 'ChoiceA');
    first.processResponse();
    expect({ state: stateJson(qtiTest), context: contextJson(qtiTest) }).toMatchSnapshot('answered and processed');

    // From outside the session: a value the item declares, one it does not (typed, a number as a
    // 9.x host passes it), interaction state, an instance that is not presented yet and one that
    // does not exist.
    qtiTest.updateItemVariables(
      'ITM-choice',
      [
        { identifier: 'SCORE', value: '1' },
        { identifier: 'MANUAL', type: 'outcome', value: 3 as unknown as string }
      ],
      { RESPONSE: 'opaque' }
    );
    qtiTest.updateItemVariables('ITM-choice#2', [{ identifier: 'RESPONSE', type: 'response', value: 'ChoiceB' }]);
    qtiTest.updateItemVariables('ITM-nope', [{ identifier: 'RESPONSE', value: 'x' }]);
    qtiTest.updateItemComment('ITM-text', 'a comment');
    qtiTest.dispatchEvent(
      new CustomEvent('qc-test-update-plugin-state', {
        detail: { plugin: 'bookmark', value: { marked: ['ITM-text'] } },
        bubbles: true,
        composed: true
      })
    );
    expect({ state: stateJson(qtiTest), context: contextJson(qtiTest) }).toMatchSnapshot('set by the host');

    // Outcome processing reads submitted responses only (§7.47, T8d3): the clone's RESPONSE was set
    // by the host, never submitted, so CLONE_RESPONSE is NULL; T8d2's snapshot had ChoiceB.
    qtiTest.submit();
    expect({ state: stateJson(qtiTest), context: contextJson(qtiTest) }).toMatchSnapshot('submitted');

    qtiTest.setOutcomes([{ identifier: 'PLAIN_IS_NULL', value: 'false' }]);
    qtiTest.updateItemComment('ITM-text', null);
    expect({ state: stateJson(qtiTest), context: contextJson(qtiTest) }).toMatchSnapshot(
      'outcome set, comment cleared'
    );

    qtiTest.navigateTo('item', 'ITM-choice#2');
    await item('ITM-choice#2');
    expect({ state: stateJson(qtiTest), context: contextJson(qtiTest) }).toMatchSnapshot('clone on screen');
  });

  it('reads the same with a section on screen', async () => {
    const { qtiTest, item } = await mount(DEMO_TEST, 16, { navigate: 'section', seed: 'demo' });
    await expect.poll(() => qtiTest.state.session.navSectionId, { timeout: 5000 }).toBeTruthy();
    await item('item-1');
    expect({ state: stateJson(qtiTest), context: contextJson(qtiTest) }).toMatchSnapshot('section');
  });

  const records: [string, { testContext: StoredTestContext & { navItemId: string } }][] = [
    ['checkmate-1', checkmate1 as never],
    ['checkmate-2', checkmate2 as never],
    ['checkmate-3', checkmate3 as never]
  ];
  for (const [name, record] of records) {
    it(`reads the same after resuming ${name}`, async () => {
      const stored = record.testContext;
      const { qtiTest, item } = await mount(DEMO_TEST, 16, {
        before: test => {
          test.state = stateFromContexts(stored, { navItemRefId: stored.navItemId });
        }
      });
      await expect.poll(() => qtiTest.state.session.navItemRefId, { timeout: 5000 }).toBe(stored.navItemId);
      await item(stored.navItemId);
      expect({ state: stateJson(qtiTest), context: contextJson(qtiTest) }).toMatchSnapshot(name);
    });
  }
});
