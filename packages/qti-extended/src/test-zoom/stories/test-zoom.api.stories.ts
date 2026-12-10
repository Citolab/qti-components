import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on from the zoom buttons (`plans/host-api.md`): `<test-zoom-in>`, `<test-zoom-out>`
 * and `<test-zoom-reset>` change the level the items are shown at, the level is kept in the test's state
 * (`session.plugins.zoom`, absent at 100%), and the buttons stop at their `max` and `min`.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Zoom/test-zoom/API',
  component: 'test-zoom-in',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The test, as far as this story reads it: the zoom level the candidate's state keeps. */
type Test = HTMLElement & { state: { session: { plugins?: Record<string, unknown> } } };

/** The zoom level in the candidate's state; absent means 100%. */
const levelOf = (test: Test) => (test.state.session.plugins?.zoom as number | undefined) ?? 1;

/** The first item on screen, as the container renders it: the element the zoom is applied to. */
// query-exception: the rendered item is inside the container's shadow root; it has no role or name.
const renderedItem = (canvasElement: HTMLElement) =>
  canvasElement.querySelector('test-container')?.shadowRoot?.querySelector<HTMLElement>('qti-assessment-item');

export const ZoomInAndOutChangeTheLevelByATenth: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-zoom-out>Zoom out</test-zoom-out>
        <test-zoom-reset></test-zoom-reset>
        <test-zoom-in>Zoom in</test-zoom-in>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<Test>('qti-test')!;
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step('The items are at 100%: the reset button shows 100%', async () => {
      expect(await canvas.findByShadowText('100%')).toBeInTheDocument();
      expect(levelOf(test)).toBe(1);
    });

    await step('The candidate zooms in: the items are at 110%, and the state keeps the level', async () => {
      await userEvent.click(canvas.getByText('Zoom in'));
      await waitFor(() => expect(levelOf(test)).toBeCloseTo(1.1));
      await waitFor(() => expect(Number(renderedItem(canvasElement)?.style.zoom)).toBeCloseTo(1.1));
      expect(await canvas.findByShadowText('110%')).toBeInTheDocument();
    });

    await step('The candidate zooms in again: 120%', async () => {
      await userEvent.click(canvas.getByText('Zoom in'));
      await waitFor(() => expect(levelOf(test)).toBeCloseTo(1.2));
    });

    await step('The candidate zooms out twice: back at 100%, and the state keeps no entry for it', async () => {
      await userEvent.click(canvas.getByText('Zoom out'));
      await waitFor(() => expect(levelOf(test)).toBeCloseTo(1.1));
      await userEvent.click(canvas.getByText('Zoom out'));
      await waitFor(() => expect(test.state.session.plugins?.zoom).toBeUndefined());
      await waitFor(() => expect(renderedItem(canvasElement)?.style.zoom).toBe(''));
    });
  }
};

export const ResetReturnsToOneHundredPercent: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-zoom-reset></test-zoom-reset>
        <test-zoom-in>Zoom in</test-zoom-in>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<Test>('qti-test')!;
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step('The candidate zooms in twice: the reset button shows the level, 120%', async () => {
      await userEvent.click(canvas.getByText('Zoom in'));
      await userEvent.click(canvas.getByText('Zoom in'));
      expect(await canvas.findByShadowText('120%')).toBeInTheDocument();
    });

    await step('The candidate presses reset: the items are back at 100% and the state keeps no level', async () => {
      await userEvent.click(await canvas.findByShadowText('120%'));
      await waitFor(() => expect(test.state.session.plugins?.zoom).toBeUndefined());
      expect(await canvas.findByShadowText('100%')).toBeInTheDocument();
      await waitFor(() => expect(renderedItem(canvasElement)?.style.zoom).toBe(''));
    });
  }
};

export const ZoomInStopsAtItsMaximum: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-zoom-in max="1.2">Zoom in</test-zoom-in>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<Test>('qti-test')!;
    const zoomIn = canvas.getByText('Zoom in');
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step('The candidate zooms in to the maximum, 120%: the button is then disabled', async () => {
      await userEvent.click(zoomIn);
      await userEvent.click(zoomIn);
      await waitFor(() => expect(levelOf(test)).toBeCloseTo(1.2));
      await waitFor(() => expect(zoomIn).toHaveAttribute('disabled'));
    });

    await step('A press on the disabled button changes nothing', async () => {
      await userEvent.click(zoomIn);
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(levelOf(test)).toBeCloseTo(1.2);
    });
  }
};
