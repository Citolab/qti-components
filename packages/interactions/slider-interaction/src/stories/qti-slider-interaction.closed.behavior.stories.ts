import { html } from 'lit';
import { expect, fireEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import drag from '../../../../../tools/testing/drag';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiSliderInteraction } from '../qti-slider-interaction';

const meta: Meta<QtiSliderInteraction> = {
  component: 'qti-slider-interaction',
  title: 'Interactions/Slider/Closed',
  tags: ['behavior', 'specific']
};
export default meta;

/** An item with a slider from 1 to 5 that starts at 3, closed or open. */
const item = (closed: boolean) => html`
  <qti-assessment-item identifier="slider-closed" .disabled=${closed}>
    <qti-response-declaration identifier="VERTROUWEN" cardinality="single" base-type="integer">
      <qti-default-value><qti-value>3</qti-value></qti-default-value>
    </qti-response-declaration>
    <qti-item-body>
      <qti-slider-interaction response-identifier="VERTROUWEN" lower-bound="1" upper-bound="5" step="1">
        <qti-prompt>How confident are you? (1 = not sure, 5 = very sure)</qti-prompt>
      </qti-slider-interaction>
    </qti-item-body>
  </qti-assessment-item>
`;

const responseOf = (canvasElement: HTMLElement) =>
  (canvasElement.querySelector('qti-assessment-item') as QtiAssessmentItem).variables.find(
    v => v.identifier === 'VERTROUWEN'
  )?.value;

const knobAndRail = (slider: QtiSliderInteraction) => ({
  knob: slider.shadowRoot?.querySelector('#knob') as HTMLElement,
  rail: slider.shadowRoot?.querySelector('#rail') as HTMLElement
});

/** Lets a mistaken input reach the slider before the play function looks at it. */
const settle = () => new Promise(resolve => setTimeout(resolve, 200));

/** The item arrives closed (a restored state): the candidate drags the knob to the end, nothing moves. */
export const ClosedFromTheStartTakesNoDrag: StoryObj = {
  render: () => item(true),
  play: async ({ canvasElement, step }) => {
    const slider = within(canvasElement).getByShadowRole<QtiSliderInteraction>('slider');
    await waitFor(() => expect(slider.internals.ariaValueNow).toBe('3'));

    await step('The item is closed, so the slider is disabled', async () => {
      expect(slider.disabled).toBe(true);
    });

    await step('Candidate drags the knob to the upper bound: the slider stays at 3', async () => {
      const { knob, rail } = knobAndRail(slider);
      await drag(knob, { delta: { x: rail.getBoundingClientRect().width, y: 0 }, duration: 100 });
      await settle();
      expect(slider.internals.ariaValueNow).toBe('3');
      expect(slider.response).toBe('3');
      expect(responseOf(canvasElement)).toBe('3');
    });
  }
};

/** The candidate answered, then the item is closed: a drag afterwards leaves the answer as it was. */
export const ClosedAfterAnswerKeepsIt: StoryObj = {
  render: () => item(false),
  play: async ({ canvasElement, step }) => {
    const slider = within(canvasElement).getByShadowRole<QtiSliderInteraction>('slider');
    const { knob, rail } = knobAndRail(slider);
    const assessmentItem = canvasElement.querySelector('qti-assessment-item') as QtiAssessmentItem;

    await step('Candidate drags the knob to 5', async () => {
      await drag(knob, { delta: { x: rail.getBoundingClientRect().width, y: 0 }, duration: 100 });
      await waitFor(() => expect(responseOf(canvasElement)).toBe('5'));
    });

    await step('The item is closed (submitted)', async () => {
      assessmentItem.disabled = true;
      await waitFor(() => expect(slider.disabled).toBe(true));
    });

    await step('Candidate drags the knob to 1: the slider stays at 5', async () => {
      await drag(knob, { delta: { x: -rail.getBoundingClientRect().width, y: 0 }, duration: 100 });
      await settle();
      expect(slider.internals.ariaValueNow).toBe('5');
      expect(responseOf(canvasElement)).toBe('5');
    });
  }
};

/** Reopened, the slider takes input again. */
export const ReopenedTakesDrag: StoryObj = {
  render: () => item(true),
  play: async ({ canvasElement, step }) => {
    const slider = within(canvasElement).getByShadowRole<QtiSliderInteraction>('slider');
    const assessmentItem = canvasElement.querySelector('qti-assessment-item') as QtiAssessmentItem;
    await waitFor(() => expect(slider.disabled).toBe(true));

    await step('The item is reopened: the slider is enabled', async () => {
      assessmentItem.disabled = false;
      await waitFor(() => expect(slider.disabled).toBe(false));
    });

    await step('Candidate drags the knob to the upper bound: the response is 5', async () => {
      const { knob, rail } = knobAndRail(slider);
      await drag(knob, { delta: { x: rail.getBoundingClientRect().width, y: 0 }, duration: 100 });
      await waitFor(() => expect(responseOf(canvasElement)).toBe('5'));
    });
  }
};

/**
 * The item closes while the candidate holds the knob: the moves that follow change nothing, and the
 * drag's end publishes no change either.
 */
export const ClosedMidDragStopsTheDrag: StoryObj = {
  render: () => item(false),
  play: async ({ canvasElement, step }) => {
    const slider = within(canvasElement).getByShadowRole<QtiSliderInteraction>('slider');
    const assessmentItem = canvasElement.querySelector('qti-assessment-item') as QtiAssessmentItem;
    const { knob, rail } = knobAndRail(slider);
    const changes: Event[] = [];
    slider.addEventListener('change', e => changes.push(e));
    const box = rail.getBoundingClientRect();
    const at = (fraction: number) => box.left + box.width * fraction;

    await step('Candidate presses on the rail and moves to 4: the response is 4', async () => {
      fireEvent.mouseDown(knob, { clientX: at(0.25), clientY: box.top + box.height / 2 });
      fireEvent.mouseMove(document, { clientX: at(0.75), clientY: box.top + box.height / 2 });
      await waitFor(() => expect(responseOf(canvasElement)).toBe('4'));
    });

    await step('The item closes while the candidate still holds the knob', async () => {
      assessmentItem.disabled = true;
      await waitFor(() => expect(slider.disabled).toBe(true));
    });

    await step('Candidate moves on to the upper bound: the slider stays at 4', async () => {
      fireEvent.mouseMove(document, { clientX: at(1), clientY: box.top + box.height / 2 });
      await settle();
      expect(slider.internals.ariaValueNow).toBe('4');
      expect(responseOf(canvasElement)).toBe('4');
    });

    await step('Candidate lets go: no change is published', async () => {
      const before = changes.length;
      fireEvent.mouseUp(document, { clientX: at(1), clientY: box.top + box.height / 2 });
      await settle();
      expect(changes.length).toBe(before);
    });
  }
};
