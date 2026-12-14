import { html, render } from 'lit';
import { expect, fn, waitFor, within } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { STIMULUS_PLACE_TEST } from '../stimulus-place.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { StimulusPlaceDetail } from '@qti-components/elements';
import type { QtiTest } from '../qti-test';

/**
 * `qc-item-stimulus-place` on `<qti-test>` (`plans/host-api.md` → Hooks): a stimulus an item refers
 * to (`qti-assessment-stimulus-ref`) is about to be loaded. A host that cancels it loads and places
 * the text itself, such as in a column beside the questions; one that does not gets the text in
 * the item's `data-stimulus-idref` slot.
 *
 * The test is a section of two questions about one text, each with a slot of its own for it.
 */
const meta: Meta = {
  title: 'API Reference/Test stimulus placement',
  component: 'qti-test',
  parameters: { testTimeout: 60000 }
};
export default meta;

/**
 * The test, made before it is in the page so `listen` hears its first navigation. Resolves with the
 * test and every `qc-item-stimulus-place` and `qc-test-navigated` it sends.
 */
const placeTest = (
  canvasElement: HTMLElement,
  navigate: 'item' | 'section',
  listen: (test: QtiTest) => void = () => {}
) => {
  const host = within(canvasElement).getByTestId('host');
  const container = document.createElement('div');
  render(
    html`<qti-test navigate=${navigate}>
      <test-navigation>
        <test-container test-url=${STIMULUS_PLACE_TEST}></test-container>
      </test-navigation>
    </qti-test>`,
    container
  );
  const test = container.querySelector<QtiTest>('qti-test')!;
  const placed = fn<(event: CustomEvent<StimulusPlaceDetail>) => void>();
  const navigated = fn<(event: CustomEvent) => void>();
  test.addEventListener('qc-item-stimulus-place', placed as unknown as EventListener);
  test.addEventListener('qc-test-navigated', navigated as unknown as EventListener);
  listen(test);
  host.append(container);
  return { test, placed, navigated };
};

/** The slot each item has for the text. */
const slotsIn = (canvasElement: HTMLElement) =>
  // query-exception: the slot is an empty div with only `data-stimulus-idref`; no role or text names it
  [...canvasElement.querySelector('test-container')!.shadowRoot!.querySelectorAll('[data-stimulus-idref]')];

/**
 * The host cancels the event and puts the text in a column of its own, once per `href`: both
 * questions refer to the same text, so it shows once. The items' own slots stay empty, and the
 * test does not wait for the host's text to finish its navigation.
 */
export const CancelledTheTextGoesInAColumnOfItsOwn: StoryObj = {
  render: () =>
    html`<div data-testid="host"></div>
      <aside aria-label="Reading text"></aside>`,
  play: async ({ canvasElement, step }) => {
    const column = within(canvasElement).getByRole('complementary', { name: 'Reading text' });
    const loaded = new Set<string>();
    const { placed, navigated } = placeTest(canvasElement, 'section', test =>
      test.addEventListener('qc-item-stimulus-place', event => {
        event.preventDefault();
        const { href, element } = event.detail;
        if (loaded.has(href)) return;
        loaded.add(href);
        element.updateStimulusRef(column);
      })
    );

    await step('Both questions are shown, and the test reports the navigation done', async () => {
      await withinShadow(canvasElement).findByShadowText('When did the keeper light the lamp?', {}, { timeout: 15000 });
      await withinShadow(canvasElement).findByShadowText('How many steps did the keeper climb?');
      await waitFor(() => expect(navigated).toHaveBeenCalled(), { timeout: 15000 });
    });

    await step(
      'qc-item-stimulus-place: each question asks where its text goes, with the text it refers to',
      async () => {
        const details = placed.mock.calls.map(([event]) => event.detail);
        expect(details.map(detail => detail.item)).toEqual(['keeper', 'storm']);
        for (const detail of details) {
          expect(detail.identifier).toBe('Passage');
          expect(detail.href).toMatch(/\/stimulus-place\/items\/passage\.xml$/);
          expect(detail.element.localName).toBe('qti-assessment-stimulus-ref');
          expect(detail.element.closest('qti-assessment-item')?.identifier).toBe(detail.item);
        }
      }
    );

    await step('The text shows once, in the column beside the questions; their own slots stay empty', async () => {
      await within(column).findByRole('heading', { name: 'The lighthouse' });
      // The whole stimulus is placed, so the text keeps its language.
      expect(
        within(column)
          .getByText(/hundred steps/)
          .closest('[lang]')
      ).toHaveAttribute('lang', 'en');
      expect(withinShadow(canvasElement).queryAllByShadowRole('heading', { name: 'The lighthouse' })).toHaveLength(1);
      const slots = slotsIn(canvasElement);
      expect(slots).toHaveLength(2);
      for (const slot of slots) expect(slot).toBeEmptyDOMElement();
    });
  }
};

/** Nobody cancels the event: the text goes in the slot of the question it belongs to, as without a listener. */
export const NotCaughtTheTextGoesInTheItemSlot: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const { placed } = placeTest(canvasElement, 'item');

    await step('The first question shows the text in its own slot', async () => {
      const heading = await withinShadow(canvasElement).findByShadowRole(
        'heading',
        { name: 'The lighthouse' },
        { timeout: 15000 }
      );
      const [slot] = slotsIn(canvasElement);
      expect(slot).toContainElement(heading);
    });

    await step('qc-item-stimulus-place: the question asked once, and the text was not taken', async () => {
      expect(placed).toHaveBeenCalledTimes(1);
      const [[event]] = placed.mock.calls;
      expect(event.detail.item).toBe('keeper');
      expect(event.defaultPrevented).toBe(false);
    });
  }
};
