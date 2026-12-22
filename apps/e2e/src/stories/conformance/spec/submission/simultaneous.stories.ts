import { html, render } from 'lit';
import { expect, userEvent, waitFor, within as withinLight } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { getAssessmentItemsFromTestContainer } from '../../../../../../../tools/testing/test-utils';
import { SIMULTANEOUS_TEST } from './submission.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiTest, TestTransformDetail } from '@qti-components/test';

/** Changes the test XML as it loads, before it renders. */
type TestTransform = (event: CustomEvent<TestTransformDetail>) => void;

/**
 * A test part with `submission-mode="simultaneous"` is a paper exam (QTI 3 info model §2.8.2,
 * implementation guide §4.1): "the candidate can take one and only one attempt at each item and
 * feedback cannot be seen during the test", and the responses "are all submitted together" at the
 * end of the part.
 *
 * Ours (decided 2026-12-01, `plans/host-api.md`; results held until submission 2026-12-08,
 * `plans/qti-decisions.md` Q-3): every answer is scored in the background as the candidate changes
 * it, but nothing is published before the part is submitted. The item's outcomes keep their values
 * and the results wait in the saved state as `pendingOutcomes`; submitting the part applies them,
 * counts each opened item's one attempt and closes it. Nothing ends an attempt before then: End
 * Attempt is greyed out.
 */
const meta: Meta = {
  title: 'QTI behaviour/Simultaneous submission',
  tags: ['!autodocs', 'qti-spec']
};
export default meta;

const simultaneousTest = () => html`
  <qti-test src=${SIMULTANEOUS_TEST} navigate="item">
    <test-navigation>
      <test-container></test-container>
      <test-end-attempt>End Attempt</test-end-attempt>
      <test-submit>Submit</test-submit>
      <test-scoring-feedback
        data-text-correct="Well done"
        data-text-incorrect="Not right"
        data-in-progress="Keep going"
      ></test-scoring-feedback>
      <test-item-link item-id="ITM-choice">Question 1</test-item-link>
      <test-item-link item-id="ITM-text_entry">Question 2</test-item-link>
      <test-item-link item-id="ITM-hint">Question 3</test-item-link>
    </test-navigation>
  </qti-test>
`;

const RIGHT = 'You must stay with your luggage at all times.';
const WRONG = 'Remember your luggage when you leave.';

/**
 * What the candidate can do and see. The item elements are looked up only to read their QTI
 * variables and to scope the clicks to the question on screen.
 */
const candidate = async (canvasElement: HTMLElement) => {
  const screen = within(canvasElement);
  const endAttemptButton = await screen.findByShadowText('End Attempt');
  const submitButton = await screen.findByShadowText('Submit');
  // query-exception: the host element whose public `testContext` holds the variables of every item.
  const test = canvasElement.querySelector<QtiTest>('qti-test')!;
  let item: QtiAssessmentItem;

  /** A variable of any item-ref, as the test holds it (also for an item not on screen). */
  const variableOf = (itemRef: string, identifier: string) =>
    test.state.test.items.find(i => i.identifier === itemRef)?.variables.find(v => v.identifier === identifier)?.value;
  /** A result the background run holds for an item until the part is submitted, as the saved state has it. */
  const pendingOf = (itemRef: string, identifier: string) =>
    test.state.test.items.find(i => i.identifier === itemRef)?.pendingOutcomes?.find(v => v.identifier === identifier)
      ?.value;
  /** The outcome events items sent, which a host listens to. */
  const outcomeEvents: string[] = [];
  test.addEventListener('qc-item-outcomes-changed', () => outcomeEvents.push('qc-item-outcomes-changed'));
  return {
    test,
    pendingOf,
    outcomeEvents,
    open: async (itemRef: string, link?: string) => {
      await getAssessmentItemsFromTestContainer(canvasElement);
      if (link) await userEvent.click(await screen.findByShadowText(link));
      item = await waitFor(
        () => {
          // query-exception: the item-ref names which question is on screen.
          const ref = canvasElement
            .querySelector('test-container')
            ?.shadowRoot?.querySelector<
              HTMLElement & { assessmentItem?: QtiAssessmentItem }
            >(`qti-assessment-item-ref[identifier="${itemRef}"]`);
          if (!ref?.assessmentItem?.itemContext) throw new Error(`${itemRef} is not on screen yet`);
          return ref.assessmentItem;
        },
        { timeout: 15000 }
      );
      await item.updateComplete;
    },
    choose: async (text: string) => {
      await userEvent.click(withinLight(item).getByText(text));
      await item.updateComplete;
    },
    type: async (text: string) => {
      const input = await within(item).findByShadowRole('textbox');
      await userEvent.type(input, text);
      await userEvent.tab();
      await item.updateComplete;
    },
    submit: async () => {
      await userEvent.click(submitButton);
    },
    endAttemptButton,
    variableOf,
    testOutcome: (identifier: string) => test.getOutcome(identifier)?.value,
    /** Whether the text is on screen in the item: hidden feedback has no layout box. */
    sees: (text: string) => {
      const node = withinLight(item).queryByText(text);
      if (!node) return false;
      const range = document.createRange();
      range.selectNodeContents(node);
      return range.getClientRects().length > 0;
    },
    disabled: () => item.disabled,
    /** The button an end-attempt interaction in the item shows. */
    itemButton: () => within(item).findByShadowRole('button'),
    /** The line the scoring feedback plugin shows about the question on screen. */
    scoringFeedback: async (text: string) => {
      await waitFor(() => expect(screen.getByShadowText(text)).toBeTruthy());
    }
  };
};

/**
 * Before the part is submitted the candidate can change every answer and sees no feedback; the
 * answers are scored in the background, without ending an attempt.
 */
export const ChangeAnswersUntilSubmitted: StoryObj = {
  name: 'I can change my answers until I submit, and see no feedback',
  render: simultaneousTest,
  play: async ({ canvasElement, step }) => {
    const {
      open,
      choose,
      type,
      endAttemptButton,
      variableOf,
      pendingOf,
      outcomeEvents,
      sees,
      disabled,
      scoringFeedback,
      itemButton
    } = await candidate(canvasElement);

    await step('Answer question 1 right', async () => {
      await open('ITM-choice');
      await choose(RIGHT);
    });

    await step('End Attempt is greyed out: the part is submitted as a whole', async () => {
      await waitFor(() => expect(endAttemptButton).toBeDisabled());
    });

    await step('The answer is scored in the background and held: no score yet, no attempt ended', async () => {
      await waitFor(() => expect(Number(pendingOf('ITM-choice', 'SCORE'))).toBe(1));
      expect(Number(variableOf('ITM-choice', 'SCORE') ?? 0)).toBe(0);
      expect(variableOf('ITM-choice', 'numAttempts')).toBe('0');
      expect(variableOf('ITM-choice', 'completionStatus')).not.toBe('completed');
    });

    await step('The scoring feedback does not tell me whether it is right', () => scoringFeedback('Keep going'));

    await step('I change it to a wrong answer: the score follows, the item is not locked', async () => {
      await choose(WRONG);
      expect(disabled()).toBeFalsy();
      await waitFor(() => expect(Number(pendingOf('ITM-choice', 'SCORE'))).toBe(0));
      expect(variableOf('ITM-choice', 'numAttempts')).toBe('0');
    });

    await step('Answer question 2 right: its feedback stays hidden', async () => {
      await open('ITM-text_entry', 'Question 2');
      await type('York');
      await waitFor(() => expect(pendingOf('ITM-text_entry', 'FEEDBACK')).toBe('correct'));
      expect(variableOf('ITM-text_entry', 'FEEDBACK')).not.toBe('correct');
      expect(sees('Correct')).toBe(false);
      expect(variableOf('ITM-text_entry', 'numAttempts')).toBe('0');
    });

    await step('Question 3 asks for a hint by ending the attempt: that button is greyed out too', async () => {
      await open('ITM-hint', 'Question 3');
      await waitFor(async () => expect(await itemButton()).toBeDisabled());
      expect(variableOf('ITM-hint', 'numAttempts')).toBe('0');
    });

    await step('No item announced a change of outcomes before the part is submitted', () => {
      expect(outcomeEvents).toEqual([]);
    });
  }
};

/**
 * Submitting the part ends each opened item's one attempt and closes it; an item never opened is
 * closed without one. Then `show-feedback` decides: here it is on.
 */
export const SubmitThePart: StoryObj = {
  name: 'When I submit, every answer counts once and is locked',
  render: simultaneousTest,
  play: async ({ canvasElement, step }) => {
    const { open, choose, type, submit, variableOf, pendingOf, testOutcome, sees, disabled, scoringFeedback } =
      await candidate(canvasElement);

    await step('Answer both questions right', async () => {
      await open('ITM-choice');
      await choose(RIGHT);
      await open('ITM-text_entry', 'Question 2');
      await type('York');
    });

    await step('Submit', () => submit());

    await step('Each opened item has its one attempt, completed', async () => {
      await waitFor(() => expect(variableOf('ITM-choice', 'numAttempts')).toBe('1'));
      expect(variableOf('ITM-text_entry', 'numAttempts')).toBe('1');
      expect(variableOf('ITM-choice', 'completionStatus')).toBe('completed');
      expect(variableOf('ITM-text_entry', 'completionStatus')).toBe('completed');
    });

    await step('The item never opened counts no attempt', async () => {
      expect(Number(variableOf('ITM-unopened', 'numAttempts') ?? 0)).toBe(0);
      expect(variableOf('ITM-unopened', 'completionStatus')).toBe('not_attempted');
    });

    await step('The scores are there, and the test outcome sums them', async () => {
      expect(Number(variableOf('ITM-choice', 'SCORE'))).toBe(1);
      expect(Number(variableOf('ITM-text_entry', 'SCORE'))).toBe(1);
      expect(Number(testOutcome('TEST_SCORE'))).toBe(2);
    });

    await step('Nothing is held any more', () => {
      expect(pendingOf('ITM-choice', 'SCORE')).toBeUndefined();
      expect(pendingOf('ITM-text_entry', 'SCORE')).toBeUndefined();
    });

    await step('The item on screen is locked and shows its feedback', async () => {
      await waitFor(() => expect(disabled()).toBe(true));
      await waitFor(() => expect(sees('Correct')).toBe(true));
      await scoringFeedback('Well done');
    });
  }
};

/**
 * An item the candidate opens and leaves blank is scored too: its response processing runs once in
 * the background when it is first shown, so its outcomes are what the item says about no answer,
 * not just their defaults.
 */
export const OpenedButLeftBlank: StoryObj = {
  name: 'A question I opened but left blank is scored as unanswered',
  render: simultaneousTest,
  play: async ({ canvasElement, step }) => {
    const { open, submit, variableOf, pendingOf, sees } = await candidate(canvasElement);

    await step('Open question 2 and leave it blank', async () => {
      await open('ITM-text_entry', 'Question 2');
    });

    await step('It is scored in the background and held, and no attempt has ended', async () => {
      await waitFor(() => expect(pendingOf('ITM-text_entry', 'FEEDBACK')).toBe('incorrect'));
      expect(variableOf('ITM-text_entry', 'FEEDBACK')).not.toBe('incorrect');
      expect(variableOf('ITM-text_entry', 'numAttempts')).toBe('0');
      expect(sees('Incorrect')).toBe(false);
    });

    await step('Submit: it counts its one attempt and shows it was not right', async () => {
      await submit();
      await waitFor(() => expect(variableOf('ITM-text_entry', 'numAttempts')).toBe('1'));
      expect(variableOf('ITM-text_entry', 'FEEDBACK')).toBe('incorrect');
      expect(Number(variableOf('ITM-text_entry', 'SCORE'))).toBe(0);
      await waitFor(() => expect(sees('Incorrect')).toBe(true));
    });
  }
};

/**
 * The held result is part of the saved state: a candidate who answers, moves on, closes the browser
 * and comes back without opening that question again still gets it scored when the part is
 * submitted.
 */
export const RestoreMidPart: StoryObj = {
  name: 'An answer given before the browser closed is scored after a restore',
  render: simultaneousTest,
  play: async ({ canvasElement, step }) => {
    const first = await candidate(canvasElement);

    await step('Answer question 1 right', async () => {
      await first.open('ITM-choice');
      await first.choose(RIGHT);
      await waitFor(() => expect(Number(first.pendingOf('ITM-choice', 'SCORE'))).toBe(1));
    });

    await step('Move on to question 2', async () => {
      await first.open('ITM-text_entry', 'Question 2');
    });

    const saved = JSON.parse(JSON.stringify(first.test.state));

    await step('Close the browser and open the test again with the saved state', async () => {
      canvasElement.replaceChildren();
      const page = document.createElement('div');
      canvasElement.append(page);
      render(simultaneousTest(), page);
      // query-exception: the host assigns the saved state on the host element.
      canvasElement.querySelector<QtiTest>('qti-test')!.state = saved;
    });

    const second = await candidate(canvasElement);

    await step('Submit from question 2, without opening question 1 again', async () => {
      await second.open('ITM-text_entry');
      await second.submit();
    });

    await step('The answer counts, with its score', async () => {
      await waitFor(() => expect(second.variableOf('ITM-choice', 'numAttempts')).toBe('1'));
      expect(Number(second.variableOf('ITM-choice', 'SCORE'))).toBe(1);
      expect(Number(second.testOutcome('TEST_SCORE'))).toBe(1);
    });
  }
};

/** The test's clock, moved by the story: a minute passes in an instant. */
let now = 0;
const clock = { now: () => now };

/** The part gets a one-minute `qti-time-limits` as the test loads, where the XSD puts it. */
const oneMinutePart: TestTransform = ({ detail: { transformer } }) =>
  transformer.fn(xml => {
    const part = xml.getElementsByTagName('qti-test-part')[0];
    const limits = xml.createElementNS(part.namespaceURI, 'qti-time-limits');
    limits.setAttribute('max-time', '60');
    part.insertBefore(limits, part.firstElementChild);
  });

/**
 * When the part's time runs out, the part is submitted as with Submit (`plans/qti-decisions.md`
 * Q-8), and the test's outcome processing runs after it: it runs "each time the candidate submits"
 * (QTI 3 info model §2.9; roadmap 1 T8d3).
 */
export const TimeUpSubmitsAndScoresThePart: StoryObj = {
  name: "When the part's time runs out, my answers count and the test is scored",
  render: () => {
    now = 1_000_000;
    return html`
      <qti-test src=${SIMULTANEOUS_TEST} navigate="item" .clock=${clock} @qc-test-transform=${oneMinutePart}>
        <test-navigation>
          <test-container></test-container>
          <test-end-attempt>End Attempt</test-end-attempt>
          <test-submit>Submit</test-submit>
        </test-navigation>
      </qti-test>
    `;
  },
  play: async ({ canvasElement, step }) => {
    const { open, choose, variableOf, pendingOf, testOutcome } = await candidate(canvasElement);

    await step('Answer question 1 right; nothing is scored yet', async () => {
      await open('ITM-choice');
      await choose(RIGHT);
      await waitFor(() => expect(Number(pendingOf('ITM-choice', 'SCORE'))).toBe(1));
      expect(Number(variableOf('ITM-choice', 'SCORE') ?? 0)).toBe(0);
      expect(Number(testOutcome('TEST_SCORE'))).toBe(0);
    });

    await step('A minute passes: the answer counts its one attempt, and the test outcome has it', async () => {
      now += 61_000;
      await waitFor(() => expect(variableOf('ITM-choice', 'numAttempts')).toBe('1'), { timeout: 5000 });
      expect(Number(variableOf('ITM-choice', 'SCORE'))).toBe(1);
      await waitFor(() => expect(Number(testOutcome('TEST_SCORE'))).toBe(1));
    });
  }
};
