import { html } from 'lit';
import { expect, userEvent, waitFor, within as withinLight } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { getAssessmentItemsFromTestContainer } from '../../../../../../../tools/testing/test-utils';
import { SESSION_CONTROL_RULES_TEST } from './session-control.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiAssessmentItem } from '@qti-components/elements';

/**
 * Two attributes of `qti-item-session-control` (QTI 3 info model §7.19), as a candidate meets them
 * in a test with individual submission:
 *
 * - `validate-responses="true"`: the candidate may not submit the item until every interaction's
 *   response is valid. Here the item asks for two choices (`min-choices="2"`).
 * - `allow-skipping="false"`: the candidate must give a response; whether it is valid is
 *   `validate-responses`' business, not this attribute's.
 * - `allow-comment="true"`: the candidate may leave a comment on the item. QTI leaves capturing it to
 *   the delivery; the player keeps it with the item, and the host shows the comment box (here a
 *   small one in the story).
 */
const meta: Meta = {
  title: 'QTI behaviour/Session control in a test',
  tags: ['!autodocs', 'qti-spec']
};
export default meta;

const sessionControlTest = () => html`
  <qti-test navigate="item">
    <test-navigation>
      <test-container test-url=${SESSION_CONTROL_RULES_TEST}></test-container>
      <test-end-attempt>End Attempt</test-end-attempt>
      <test-item-link item-id="ITM-validate">Validate</test-item-link>
      <test-item-link item-id="ITM-noskip">No skipping</test-item-link>
      <test-item-link item-id="ITM-comment">Question with comments</test-item-link>
      <label>My comment <input id="comment" /></label>
      <button
        id="save-comment"
        @click=${(event: Event) => {
          const button = event.currentTarget as HTMLElement;
          const input = button.parentElement!.querySelector<HTMLInputElement>('#comment')!;
          button.dispatchEvent(
            new CustomEvent('qc-test-update-comment', {
              bubbles: true,
              composed: true,
              detail: { itemId: 'ITM-comment', comment: input.value || null }
            })
          );
        }}
      >
        Save comment
      </button>
    </test-navigation>
  </qti-test>
`;

/** Opens a question through its link and waits until it is on screen. */
const open = async (canvasElement: HTMLElement, itemRef: string, link: string): Promise<QtiAssessmentItem> => {
  await getAssessmentItemsFromTestContainer(canvasElement);
  await userEvent.click(await within(canvasElement).findByShadowText(link));
  return waitFor(
    () => {
      // query-exception: the item lives in the test container's shadow root, found by its item-ref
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
};

export const ValidateResponsesWaitsForAValidAnswer: StoryObj = {
  name: 'With validate-responses, I can submit only a valid answer',
  render: sessionControlTest,
  play: async ({ canvasElement, step }) => {
    const endAttempt = await within(canvasElement).findByShadowText('End Attempt');
    const item = await open(canvasElement, 'ITM-validate', 'Validate');

    await step('The question asks for two elements: End Attempt is greyed out', async () => {
      await waitFor(() => expect(endAttempt).toBeDisabled());
    });

    await step('Choose Hydrogen only: one choice is not a valid answer, End Attempt stays greyed out', async () => {
      await userEvent.click(withinLight(item).getByText('Hydrogen'));
      await waitFor(() => expect(item.itemContext.valid).toBe(false));
      expect(endAttempt).toBeDisabled();
    });

    await step('Also choose Oxygen: the answer is valid, End Attempt is enabled', async () => {
      await userEvent.click(withinLight(item).getByText('Oxygen'));
      await waitFor(() => expect(endAttempt).toBeEnabled());
    });
  }
};

export const AllowSkippingFalseNeedsAnAnswerNotAValidOne: StoryObj = {
  name: 'Without skipping, I must answer, but my answer need not be valid',
  render: sessionControlTest,
  play: async ({ canvasElement, step }) => {
    const endAttempt = await within(canvasElement).findByShadowText('End Attempt');
    const item = await open(canvasElement, 'ITM-noskip', 'No skipping');

    await step('No answer yet: End Attempt is greyed out', async () => {
      await waitFor(() => expect(endAttempt).toBeDisabled());
    });

    await step('Choose Hydrogen only: an answer, though not a valid one, so End Attempt is enabled', async () => {
      await userEvent.click(withinLight(item).getByText('Hydrogen'));
      await waitFor(() => expect(item.itemContext.valid).toBe(false));
      await waitFor(() => expect(endAttempt).toBeEnabled());
    });
  }
};

export const AllowCommentKeepsMyComment: StoryObj = {
  name: 'With allow-comment, my comment is kept with the question',
  render: sessionControlTest,
  play: async ({ canvasElement, step }) => {
    const screen = withinLight(canvasElement);
    await open(canvasElement, 'ITM-comment', 'Question with comments');
    // query-exception: the test's saved state is not on screen; it is what a host stores
    const qtiTest = canvasElement.querySelector('qti-test') as unknown as {
      state: { test: { items: { identifier: string; comment?: string }[] } };
    };
    const saved = () => qtiTest.state.test.items.find(item => item.identifier === 'ITM-comment')?.comment;

    await step('Type a comment and save it: the test keeps it with the question', async () => {
      await userEvent.type(screen.getByLabelText('My comment'), 'The picture is too small.');
      await userEvent.click(screen.getByRole('button', { name: 'Save comment' }));
      await waitFor(() => expect(saved()).toBe('The picture is too small.'));
    });

    await step('Clear the comment and save: the comment is gone', async () => {
      await userEvent.clear(screen.getByLabelText('My comment'));
      await userEvent.click(screen.getByRole('button', { name: 'Save comment' }));
      await waitFor(() => expect(saved()).toBeUndefined());
    });
  }
};
