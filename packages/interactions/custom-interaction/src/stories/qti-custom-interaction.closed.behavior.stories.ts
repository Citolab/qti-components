import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import { CUSTOM_INTERACTION_FIXTURES } from '../qti-custom-interaction.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiCustomInteraction } from '../qti-custom-interaction';

const meta: Meta<QtiCustomInteraction> = {
  component: 'qti-custom-interaction',
  title: 'Interactions/Custom/Closed',
  tags: ['behavior', 'specific']
};
export default meta;

const interactionOf = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<QtiCustomInteraction>('qti-custom-interaction')!;

/** The manifest is in, then the iframe is built and its bridge listens; a report before that is lost. */
const manifestLoads = async (canvasElement: HTMLElement) => {
  await waitFor(() => expect(interactionOf(canvasElement).manifest).toBeTruthy(), { timeout: 5000 });
  await new Promise(resolve => setTimeout(resolve, 500));
};

/** The interaction's iframe, where the candidate's input happens. */
const surfaceOf = (canvasElement: HTMLElement) =>
  interactionOf(canvasElement).shadowRoot?.querySelector<HTMLIFrameElement>('#pciContainer');

/** The candidate's answer as the interaction's own iframe reports it, on the bridge the CES API uses. */
const reportAnswer = async (answer: string[]) => {
  window.postMessage({ type: 'setResponse', data: answer }, '*');
  await new Promise(resolve => setTimeout(resolve, 200));
};

const template = (closed: boolean) => html`
  <qti-custom-interaction
    response-identifier="RESPONSE"
    id="closed-custom"
    height="370"
    width="467"
    data="../ref/6047-BiKB-bmi_467x370_29/json/manifest.json"
    data-base-item="${CUSTOM_INTERACTION_FIXTURES}items/"
    data-base-ref=${CUSTOM_INTERACTION_FIXTURES}
    .disabled=${closed}
  >
  </qti-custom-interaction>
`;

/** The item arrives closed: the interaction's iframe is inert and an answer it reports is not kept. */
export const ClosedFromTheStartTakesNoAnswer: StoryObj = {
  render: () => template(true),
  play: async ({ canvasElement, step }) => {
    await manifestLoads(canvasElement);
    const answers: unknown[] = [];
    interactionOf(canvasElement).addEventListener('qti-interaction-response', e =>
      answers.push((e as CustomEvent).detail ?? e)
    );

    await step('The item is closed: the interaction surface is inert', async () => {
      await waitFor(() => expect(surfaceOf(canvasElement)?.inert).toBe(true));
    });

    await step('The interaction reports an answer: it is not published', async () => {
      await reportAnswer(['A']);
      expect(answers).toHaveLength(0);
    });
  }
};

/** The candidate answered, then the item is closed: a later report from the iframe changes nothing. */
export const ClosedAfterAnswerTakesNoMoreAnswers: StoryObj = {
  render: () => template(false),
  play: async ({ canvasElement, step }) => {
    await manifestLoads(canvasElement);
    const interaction = interactionOf(canvasElement);
    const answers: string[] = [];
    interaction.addEventListener('qti-interaction-response', () => answers.push('published'));

    await step('Candidate answers A: it is published', async () => {
      await reportAnswer(['A']);
      expect(answers).toHaveLength(1);
    });

    await step('The item is closed (submitted)', async () => {
      interaction.disabled = true;
      await waitFor(() => expect(surfaceOf(canvasElement)?.inert).toBe(true));
    });

    await step('The interaction reports B: nothing is published', async () => {
      await reportAnswer(['B']);
      expect(answers).toHaveLength(1);
    });
  }
};

/** Reopened, the interaction takes answers again. */
export const ReopenedTakesAnswers: StoryObj = {
  render: () => template(true),
  play: async ({ canvasElement, step }) => {
    await manifestLoads(canvasElement);
    const interaction = interactionOf(canvasElement);
    const answers: string[] = [];
    interaction.addEventListener('qti-interaction-response', () => answers.push('published'));

    await step('The item is reopened: the surface is no longer inert', async () => {
      interaction.disabled = false;
      await waitFor(() => expect(surfaceOf(canvasElement)?.inert).toBe(false));
    });

    await step('The interaction reports an answer: it is published', async () => {
      await reportAnswer(['A']);
      expect(answers).toHaveLength(1);
    });
  }
};
