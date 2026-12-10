import { html } from 'lit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';
import { ADAPTIVE_FIXTURES } from '../adaptive.fixtures';

const ADAPTIVE_TEST = `${ADAPTIVE_FIXTURES}assessment.xml`;

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';
import type { AssessmentResult } from '@qti-components/delivery';
import type { CatEngine } from '../../../types/cat-engine';

/**
 * `catEngine`: a CAT engine selects the items of an adaptive section (`qti-adaptive-selection`,
 * IMS Computer Adaptive Testing 1.0). The engine here is a mock that answers like one would.
 */
const meta: Meta = {
  title: 'API Reference/Test adaptive selection',
  component: 'qti-test',
  parameters: { testTimeout: 60000 }
};
export default meta;

const placeTest = (canvasElement: HTMLElement, engine: CatEngine) => {
  const test = document.createElement('qti-test') as QtiTest;
  test.catEngine = engine;
  test.innerHTML = `
    <test-navigation>
      <test-container test-url="${ADAPTIVE_TEST}"></test-container>
      <test-next>Next</test-next>
    </test-navigation>`;
  const endReached = fn();
  const failed = fn();
  test.addEventListener('qc-test-end-reached', endReached);
  test.addEventListener('qc-test-navigation-failed', failed);
  canvasElement.append(test);
  return { test, endReached, failed };
};

/** The item on screen, by its title. */
const shown = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not on screen yet`);
      return item;
    },
    { timeout: 15000 }
  );

/** The engine's view of what the candidate did: each item's identifier, status and score. */
const reported = (results: AssessmentResult) =>
  (results.itemResult ?? []).map(item => ({
    identifier: item.identifier,
    sessionStatus: item.sessionStatus,
    score: item.outcomeVariables?.find(v => v.identifier === 'SCORE')?.value?.[0]?.value
  }));

const next = (canvasElement: HTMLElement) => userEvent.click(within(canvasElement).getByText('Next'));

/** The engine's estimate of the candidate's ability, as a `testResult` outcome. */
const theta = (value: string): AssessmentResult => ({
  context: {},
  testResult: {
    identifier: 'adaptive-test',
    datestamp: '2026-12-10T12:00:00.000Z',
    outcomeVariables: [{ identifier: 'THETA', cardinality: 'single', baseType: 'float', value: [{ value }] }]
  }
});

export const TheEngineSelectsEachItemUntilItEndsTheSection: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    /** THETA and SCORE_TOTAL as the test holds them when the engine is asked. */
    const outcomesWhenAsked: [string | undefined, string | undefined][] = [];
    const engine = {
      nextItems: fn(async (_section: string, results: AssessmentResult) => {
        outcomesWhenAsked.push([
          placed.test.getOutcome('THETA')?.value as string | undefined,
          placed.test.getOutcome('SCORE_TOTAL')?.value as string | undefined
        ]);
        const [last] = reported(results).slice(-1);
        if (!last) return { itemIdentifiers: ['medium'] };
        if (last.score === '1') return { itemIdentifiers: ['hard'], assessmentResult: theta('0.2') };
        return { itemIdentifiers: [], assessmentResult: theta('0.5') };
      })
    };
    const placed = placeTest(canvasElement, engine);
    const { test } = placed;

    await step('The test starts: the engine is asked for the adaptive section and selects Medium', async () => {
      await shown(canvasElement, 'Medium');
      expect(engine.nextItems).toHaveBeenCalledTimes(1);
      const [section, results] = engine.nextItems.mock.calls[0];
      expect(section).toBe('adaptive');
      expect(results.itemResult).toBeUndefined();
    });

    await step(
      'Candidate answers 12 (correct) and goes Next: the engine gets the score, estimates THETA 0.2 and selects Hard',
      async () => {
        await userEvent.click(within(await shown(canvasElement, 'Medium')).getByText('12'));
        await next(canvasElement);
        // Hard has a pre-condition that is false; the engine selected it, so it is presented.
        await shown(canvasElement, 'Hard');
        expect(engine.nextItems).toHaveBeenCalledTimes(2);
        expect(reported(engine.nextItems.mock.calls[1][1])).toEqual([
          { identifier: 'medium', sessionStatus: 'final', score: '1' }
        ]);
        expect(test.getOutcome('THETA')?.value).toBe('0.2');
      }
    );

    await step(
      'Candidate answers 16 (wrong) and goes Next: the test outcomes are processed, THETA stays 0.2, and the engine gets only Hard and ends the section',
      async () => {
        await userEvent.click(within(await shown(canvasElement, 'Hard')).getByText('16'));
        await next(canvasElement);
        await waitFor(() => expect(placed.endReached).toHaveBeenCalledTimes(1));
        // Outcome processing ran for Hard (SCORE_TOTAL 1 + 0) and did not reset the engine's THETA.
        expect(outcomesWhenAsked[2]).toEqual(['0.2', '1']);
        expect(reported(engine.nextItems.mock.calls[2][1])).toEqual([
          { identifier: 'hard', sessionStatus: 'final', score: '0' }
        ]);
      }
    );

    await step(
      'The engine ended with THETA 0.5: the results report it as scored by a machine outside the test',
      async () => {
        expect(test.getOutcome('THETA')?.value).toBe('0.5');
        expect(test.assessmentResult().testResult?.outcomeVariables?.find(v => v.identifier === 'THETA')).toEqual({
          identifier: 'THETA',
          cardinality: 'single',
          baseType: 'float',
          externalScored: 'externalMachine',
          value: [{ value: '0.5' }]
        });
      }
    );

    await step('Easy was never selected: the test has only the items the engine gave', async () => {
      expect(test.assessmentResult().itemResult?.map(item => item.identifier)).toEqual(['medium', 'hard']);
    });
  }
};

/** An engine call that fails does not leave the candidate stuck: the item stays and Next tries again. */
export const AFailedEngineCallKeepsTheItem: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const engine = {
      nextItems: fn()
        .mockResolvedValueOnce({ itemIdentifiers: ['easy'] })
        .mockRejectedValueOnce(new Error('The engine is down'))
        .mockResolvedValueOnce({ itemIdentifiers: ['medium'] })
    };
    const { failed } = placeTest(canvasElement, engine);
    const easy = await shown(canvasElement, 'Easy');

    await step(
      'Candidate answers and goes Next while the engine is down: the navigation fails, Easy stays',
      async () => {
        await userEvent.click(within(easy).getByText('4'));
        await next(canvasElement);
        await waitFor(() => expect(failed).toHaveBeenCalledTimes(1));
        expect(await shown(canvasElement, 'Easy')).toBe(easy);
      }
    );

    await step('Candidate goes Next again: the engine answers and selects Medium', async () => {
      await next(canvasElement);
      await shown(canvasElement, 'Medium');
      expect(engine.nextItems).toHaveBeenCalledTimes(3);
    });
  }
};

/**
 * The test is submitted while the candidate is still in the adaptive section: the engine's
 * `endSection` gets the results it has not had, and its last outcomes are taken.
 */
export const SubmittingTheTestEndsTheAdaptiveSection: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const engine = {
      nextItems: fn(async () => ({ itemIdentifiers: ['medium'] })),
      endSection: fn(async (_section: string, _results: AssessmentResult) => ({ assessmentResult: theta('0.3') }))
    };
    const { test } = placeTest(canvasElement, engine);

    await step(
      "Candidate answers 12 on Medium and the test is submitted: the engine gets Medium's response",
      async () => {
        await userEvent.click(within(await shown(canvasElement, 'Medium')).getByText('12'));
        test.submit();
        await waitFor(() => expect(engine.endSection).toHaveBeenCalledTimes(1));
        const [section, results] = engine.endSection.mock.calls[0];
        expect(section).toBe('adaptive');
        expect(results.itemResult?.map(item => item.identifier)).toEqual(['medium']);
        expect(
          results.itemResult?.[0].responseVariables?.find(v => v.identifier === 'RESPONSE')?.candidateResponse
        ).toEqual({
          value: [{ value: 'twelve' }]
        });
      }
    );

    await step("The engine's last estimate is the test outcome THETA", async () => {
      await waitFor(() => expect(test.getOutcome('THETA')?.value).toBe('0.3'));
    });

    await step('A second submit does not end the section again', async () => {
      test.submit();
      expect(engine.endSection).toHaveBeenCalledTimes(1);
    });
  }
};

/** Without a `catEngine` nothing selects for the adaptive section: its item-refs come in order, as before. */
export const WithoutAnEngineTheItemsComeInOrder: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const test = document.createElement('qti-test') as QtiTest;
    test.innerHTML = `
      <test-navigation>
        <test-container test-url="${ADAPTIVE_TEST}"></test-container>
        <test-next>Next</test-next>
      </test-navigation>`;
    canvasElement.append(test);

    await step('The test starts on Easy, the first item-ref, and Next goes to Medium', async () => {
      await userEvent.click(within(await shown(canvasElement, 'Easy')).getByText('4'));
      await next(canvasElement);
      await shown(canvasElement, 'Medium');
    });
  }
};
