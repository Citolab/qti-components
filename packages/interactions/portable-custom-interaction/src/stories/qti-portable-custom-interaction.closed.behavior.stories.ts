import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiPortableCustomInteraction } from '../qti-portable-custom-interaction';
import type { QtiAssessmentItem } from '@qti-components/elements';

const meta: Meta<QtiPortableCustomInteraction> = {
  component: 'qti-portable-custom-interaction',
  title: 'Interactions/Portable custom/Closed',
  tags: ['behavior', 'specific']
};
export default meta;

const pciOf = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<QtiPortableCustomInteraction>('qti-portable-custom-interaction')!;

const iframeOf = (canvasElement: HTMLElement) => pciOf(canvasElement).querySelector('iframe')!;

const settle = () => new Promise(resolve => setTimeout(resolve, 200));

/**
 * What the PCI's own iframe reports when the candidate answers: its `interactionChanged` message on
 * the bridge, with the response in QTI's JSON form.
 */
const reportAnswer = async (canvasElement: HTMLElement, value: string) => {
  window.dispatchEvent(
    new MessageEvent('message', {
      data: { source: 'qti-pci-iframe', method: 'interactionChanged', params: { value: { base: { string: value } } } },
      source: iframeOf(canvasElement).contentWindow,
      origin: window.location.origin
    })
  );
  await settle();
};

const template = (closed: boolean) => html`
  <qti-assessment-item identifier="pci-closed">
    <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"></qti-response-declaration>
    <qti-item-body>
      <qti-portable-custom-interaction
        response-identifier="RESPONSE"
        custom-interaction-type-identifier="closed-test"
        module="closed-test"
        .disabled=${closed}
      ></qti-portable-custom-interaction>
    </qti-item-body>
  </qti-assessment-item>
`;

/** The item arrives closed: the PCI's iframe is inert, and an answer its iframe reports is not kept. */
export const ClosedFromTheStartTakesNoAnswer: StoryObj = {
  render: () => template(true),
  play: async ({ canvasElement, step }) => {
    const answers: CustomEvent[] = [];
    pciOf(canvasElement).addEventListener('qti-interaction-response', e => answers.push(e as CustomEvent));

    await step('The PCI reports an answer while closed: it is not published', async () => {
      await reportAnswer(canvasElement, 'B');
      expect(answers).toHaveLength(0);
    });

    await step('The item is closed: the PCI surface is inert', async () => {
      await waitFor(() => expect(iframeOf(canvasElement).inert).toBe(true));
    });
  }
};

/** The candidate answered, then the item is closed: a later report from the PCI changes nothing. */
export const ClosedAfterAnswerTakesNoMoreAnswers: StoryObj = {
  render: () => template(false),
  play: async ({ canvasElement, step }) => {
    const pci = pciOf(canvasElement);
    const answers: CustomEvent[] = [];
    pci.addEventListener('qti-interaction-response', e => answers.push(e as CustomEvent));

    await step('Candidate answers A: it is published', async () => {
      await reportAnswer(canvasElement, 'A');
      expect(answers).toHaveLength(1);
    });

    await step('The item is closed (submitted)', async () => {
      pci.disabled = true;
      await waitFor(() => expect(iframeOf(canvasElement).inert).toBe(true));
    });

    await step('The PCI reports B: nothing is published', async () => {
      await reportAnswer(canvasElement, 'B');
      expect(answers).toHaveLength(1);
    });
  }
};

/** Reopened, the PCI takes answers again. */
export const ReopenedTakesAnswers: StoryObj = {
  render: () => template(true),
  play: async ({ canvasElement, step }) => {
    const pci = pciOf(canvasElement);
    const answers: CustomEvent[] = [];
    pci.addEventListener('qti-interaction-response', e => answers.push(e as CustomEvent));

    await step('The item is reopened: the surface is no longer inert', async () => {
      pci.disabled = false;
      await waitFor(() => expect(iframeOf(canvasElement).inert).toBe(false));
    });

    await step('The PCI reports an answer: it is published', async () => {
      await reportAnswer(canvasElement, 'A');
      expect(answers).toHaveLength(1);
    });
  }
};

/** The item arrives closed with a restored answer A: the PCI keeps A, and a report of B changes nothing. */
export const ClosedWithRestoredResponseKeepsIt: StoryObj = {
  render: () => html`
    <qti-assessment-item identifier="pci-closed-restored" .disabled=${true}>
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string">
        <qti-default-value><qti-value>A</qti-value></qti-default-value>
      </qti-response-declaration>
      <qti-item-body>
        <qti-portable-custom-interaction
          response-identifier="RESPONSE"
          custom-interaction-type-identifier="closed-test"
          module="closed-test"
          .disabled=${true}
        ></qti-portable-custom-interaction>
      </qti-item-body>
    </qti-assessment-item>
  `,
  play: async ({ canvasElement, step }) => {
    const item = canvasElement.querySelector('qti-assessment-item') as QtiAssessmentItem;
    const answers: CustomEvent[] = [];
    pciOf(canvasElement).addEventListener('qti-interaction-response', e => answers.push(e as CustomEvent));

    await step('The restored answer A is the response', async () => {
      await settle();
      expect(item.variables.find(v => v.identifier === 'RESPONSE')?.value).toBe('A');
    });

    await step('The PCI reports B while closed: the response stays A, nothing is published', async () => {
      await reportAnswer(canvasElement, 'B');
      expect(answers).toHaveLength(0);
      expect(item.variables.find(v => v.identifier === 'RESPONSE')?.value).toBe('A');
    });
  }
};
