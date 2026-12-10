import { html } from 'lit';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { assessmentResultXml } from '@qti-components/delivery';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiContext } from '@qti-components/base';
import type { QtiTest } from '../qti-test';

/**
 * `assessmentResult()`: the candidate's results as QTI 3 Results Reporting, for a scoring backend or
 * a CAT engine (`plans/host-api.md` → `<qti-test>`).
 */
const meta: Meta = {
  title: 'API Reference/Test results',
  component: 'qti-test',
  parameters: { testTimeout: 60000 }
};
export default meta;

const ITEM_1 = 'T1 - Test Entry - Item 1';

const CANDIDATE: QtiContext = {
  QTI_CONTEXT: { testIdentifier: '', candidateIdentifier: 'candidate-7', environmentIdentifier: 'default' }
};

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

/** An item's variable in the report, by kind and identifier. */
const reported = (test: QtiTest, sequenceIndex: number) => {
  const item = test.assessmentResult().itemResult?.find(result => result.sequenceIndex === sequenceIndex);
  return {
    item,
    response: (id: string) => item?.responseVariables?.find(v => v.identifier === id),
    outcome: (id: string) => item?.outcomeVariables?.find(v => v.identifier === id)
  };
};

export const AssessmentResultReportsEachItemSession: StoryObj = {
  render: () => html`
    <qti-test navigate="item" .qtiContext=${CANDIDATE}>
      <test-navigation>
        <test-container test-url="/assets/qti-conformance/Basic/T4-T7/assessment.xml"></test-container>
        <test-end-attempt>End attempt</test-end-attempt>
      </test-navigation>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    // query-exception: qti-test is the host element under test; it has no accessible role or name.
    const test = canvasElement.querySelector<QtiTest>('qti-test')!;
    const item = await loadedItem(canvasElement, ITEM_1);

    await step('The first item is on screen: its results are pending submission, the others initial', async () => {
      const result = test.assessmentResult();
      expect(result.context).toEqual({ sourcedId: 'candidate-7' });
      expect(result.testResult).toMatchObject({ identifier: 't1-test-entry' });
      expect(result.itemResult?.map(r => [r.identifier, r.sequenceIndex, r.sessionStatus])).toEqual([
        ['t1-test-entry-item1', 1, 'pendingSubmission'],
        ['t1-test-entry-item2', 2, 'initial'],
        ['t1-test-entry-item3', 3, 'initial'],
        ['t1-test-entry-item4', 4, 'initial']
      ]);
    });

    await step('Candidate selects Correct: the result carries the response, still pending submission', async () => {
      await userEvent.click(within(item).getByText('Correct'));
      await waitFor(() =>
        expect(reported(test, 1).response('RESPONSE')).toEqual({
          identifier: 'RESPONSE',
          cardinality: 'single',
          baseType: 'identifier',
          candidateResponse: { value: [{ value: 'correct' }] }
        })
      );
      expect(reported(test, 1).item?.sessionStatus).toBe('pendingSubmission');
    });

    await step('Candidate ends the attempt: the result is final, with the attempt and the score', async () => {
      await userEvent.click(within(canvasElement).getByText('End attempt'));
      await waitFor(() => expect(reported(test, 1).item?.sessionStatus).toBe('final'));
      const { response, outcome } = reported(test, 1);
      expect(response('numAttempts')?.candidateResponse).toEqual({ value: [{ value: '1' }] });
      expect(outcome('SCORE')).toMatchObject({ cardinality: 'single', baseType: 'float', value: [{ value: '1' }] });
      expect(outcome('completionStatus')?.value).toEqual([{ value: 'completed' }]);
    });

    await step('assessmentResultXml writes the same result as a Results Reporting document', async () => {
      const xml = assessmentResultXml(test.assessmentResult());
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      expect(doc.documentElement.namespaceURI).toBe('http://www.imsglobal.org/xsd/imsqti_result_v3p0');
      expect(doc.querySelector('context')?.getAttribute('sourcedId')).toBe('candidate-7');
      expect([...doc.querySelectorAll('itemResult')].map(r => r.getAttribute('sessionStatus'))).toEqual([
        'final',
        'initial',
        'initial',
        'initial'
      ]);
    });
  }
};
