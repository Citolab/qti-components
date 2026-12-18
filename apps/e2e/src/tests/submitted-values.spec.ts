import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { WITH_REPLACEMENT_LOOKUPS_TEST } from '../stories/conformance/spec/selection/selection.fixtures';

import type { QtiTest, QtiTestState, TestTransformDetail } from '@qti-components/test';

/** Changes the test XML as it loads, before it renders. */
type TestTransform = (event: CustomEvent<TestTransformDetail>) => void;

/**
 * A resumed test's outcome processing reads the answers that were submitted before, not the ones
 * the candidate only gave (QTI 3 info model §7.47: "unsubmitted responses are not available during
 * expression evaluation"; roadmap 1 T8d3). A stored state does not say what was submitted, so an
 * item with an attempt counted (`numAttempts` above 0) gets its stored values as submitted (T8
 * decision 6); an item without one has none.
 *
 * Host: CitoTestUit, the host that stores state: it assigns the stored `state` before the test is
 * in the page and passes the same seed in `qtiContext`. The test is the with-replacement lookups
 * test: `ITM-choice` and its clone `ITM-choice#2` in an individual part, with outcome processing
 * that copies each instance's `RESPONSE`.
 */
describe('a resumed test reads the submitted answers (CitoTestUit)', () => {
  let host: HTMLDivElement;
  afterEach(() => host?.remove());

  /**
   * The part with `max-attempts="0"`, as a package would carry it: the fixture has no
   * `qti-item-session-control`, so QTI's default of one attempt closes an item with one counted.
   */
  const unlimitedAttempts: TestTransform = ({ detail: { transformer } }) =>
    transformer.fn(xml => {
      const part = xml.querySelector('qti-test-part')!;
      const control = xml.createElementNS(part.namespaceURI, 'qti-item-session-control');
      control.setAttribute('max-attempts', '0');
      part.prepend(control);
    });

  const mount = async (state: QtiTestState, transform?: TestTransform): Promise<QtiTest> => {
    host = document.createElement('div');
    render(
      html`<qti-test
        src=${WITH_REPLACEMENT_LOOKUPS_TEST}
        navigate="item"
        .qtiContext=${{ QTI_CONTEXT: { seed: 'with-replacement' } }}
        @qc-test-transform=${transform}
      >
        <test-navigation>
          <test-container></test-container>
        </test-navigation>
      </qti-test>`,
      host
    );
    const qtiTest = host.querySelector('qti-test') as QtiTest;
    qtiTest.state = state;
    document.body.append(host);
    await expect.poll(() => qtiTest.state.session.navItemRefId, { timeout: 5000 }).toBe('ITM-choice');
    return qtiTest;
  };

  const stored: QtiTestState = {
    version: 1,
    test: {
      items: [
        {
          identifier: 'ITM-choice',
          variables: [
            { identifier: 'RESPONSE', type: 'response', value: 'ChoiceA' },
            { identifier: 'numAttempts', type: 'response', value: '1' }
          ]
        },
        {
          identifier: 'ITM-choice#2',
          variables: [
            { identifier: 'RESPONSE', type: 'response', value: 'ChoiceB' },
            { identifier: 'numAttempts', type: 'response', value: '0' }
          ]
        }
      ],
      outcomes: []
    },
    session: { navItemRefId: 'ITM-choice' }
  };

  it('reads the answer of an item with an attempt counted, and NULL for one without', async () => {
    const qtiTest = await mount(stored);

    expect(qtiTest.outcomeProcessing()).toBe(true);
    expect(qtiTest.getOutcome('FIRST_RESPONSE').value).toBe('ChoiceA');
    expect(qtiTest.getOutcome('CLONE_RESPONSE').value).toBeNull();
  });

  // A state turned from a 9.x test context (`stateFromContexts`) often has no `type`: the item's own
  // declarations say which variable is a response once the item reports its values.
  it('reads the submitted answer of a state stored without variable kinds', { timeout: 30000 }, async () => {
    const untyped: QtiTestState = {
      ...stored,
      test: {
        ...stored.test,
        items: stored.test.items.map(item => ({
          ...item,
          variables: item.variables.map(({ identifier, value }) => ({ identifier, value }))
        }))
      }
    };
    // Attempts left, so the item with one counted is still open to a new answer.
    const qtiTest = await mount(untyped, unlimitedAttempts);

    // The candidate changes the answer without a new submission: the item reports its typed values.
    const otherChoice = page.getByText('Do not let someone else look after your luggage.');
    await expect.element(otherChoice, { timeout: 15000 }).toBeVisible();
    // Clicked in the page, not through Playwright: when the `stories` project runs alongside (the
    // pre-commit hook's `vitest run --changed`), Playwright's lookup in the test iframe never
    // resolves this locator, although the element is there, connected and visible.
    (otherChoice.element() as HTMLElement).click();
    await expect
      .poll(() => qtiTest.state.test.items[0].variables.find(v => v.identifier === 'RESPONSE')?.value, {
        timeout: 5000
      })
      .not.toBe('ChoiceA');
    await expect
      .poll(() => qtiTest.state.test.items[0].variables.find(v => v.identifier === 'RESPONSE')?.type, {
        timeout: 5000
      })
      .toBe('response');

    expect(qtiTest.outcomeProcessing()).toBe(true);
    expect(qtiTest.getOutcome('FIRST_RESPONSE').value).toBe('ChoiceA');
  });

  it('keeps the unsubmitted answer in the state', async () => {
    const qtiTest = await mount(stored);

    const clone = qtiTest.state.test.items.find(item => item.identifier === 'ITM-choice#2');
    expect(clone?.variables.find(v => v.identifier === 'RESPONSE')?.value).toBe('ChoiceB');
  });
});
