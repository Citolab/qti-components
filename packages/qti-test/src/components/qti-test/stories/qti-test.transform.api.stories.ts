import { html } from 'lit';
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { FEEDBACK_AND_RUBRIC_TEST } from '../feedback-and-rubric.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';

/**
 * `qc-test-transform` and `qc-item-transform` on `<qti-test>` (`plans/host-api.md` → Hooks): the XML
 * of the test, and of each item, is loaded and not rendered yet. A listener changes it through
 * `detail.transformer`; `detail.waitUntil(promise)` holds the rendering for work that takes time.
 * Add the listeners before the test loads: in the code that sets `src`.
 */
const meta: Meta = {
  title: 'API Reference/Test transform',
  component: 'qti-test',
  parameters: { testTimeout: 60000 }
};
export default meta;

const LINEAR_TEST = '/assets/qti-test-package/assessment-linear-precondition.xml';
const QUESTION = 'What is the capital of the Netherlands?';

const render = () => html`<div data-testid="host"></div>`;

/** A test made before it is in the page, so `listen` adds its listeners before the XML loads. */
const place = (canvasElement: HTMLElement, src: string, listen: (test: QtiTest) => void) => {
  const test = document.createElement('qti-test');
  test.src = src;
  test.innerHTML = `
    <test-navigation>
      <test-container></test-container>
      <test-end-attempt>Check</test-end-attempt>
    </test-navigation>`;
  listen(test);
  within(canvasElement).getByTestId('host').append(test);
  return test;
};

const promptOf = (xml: XMLDocument) => xml.querySelector('qti-prompt')!;

const findText = (canvasElement: HTMLElement, text: string) =>
  withinShadow(canvasElement).findByShadowText(text, {}, { timeout: 15000 });

/** The test's own XML allows one attempt per question; the host allows as many as the candidate likes. */
export const TheHostSetsTheNavigationAndTheAttempts: StoryObj = {
  render,
  play: async ({ canvasElement, step }) => {
    const test = place(canvasElement, LINEAR_TEST, test =>
      test.addEventListener('qc-test-transform', ({ detail }) =>
        detail.transformer.fn(xml => {
          for (const part of xml.querySelectorAll('qti-test-part')) {
            part.setAttribute('navigation-mode', 'nonlinear');
            part.querySelectorAll('qti-item-session-control').forEach(control => control.remove());
            const control = xml.createElementNS(part.namespaceURI, 'qti-item-session-control');
            control.setAttribute('max-attempts', '0');
            part.prepend(control);
          }
        })
      )
    );
    const ended: unknown[] = [];
    test.addEventListener('qc-item-attempt-ended', event => ended.push(event.detail));

    await step('max-attempts="0" from qc-test-transform: the candidate checks a second answer too', async () => {
      const canvas = withinShadow(canvasElement);
      await userEvent.click(await findText(canvasElement, 'Remember your luggage when you leave.'));
      await userEvent.click(canvas.getByShadowText('Check'));
      await waitFor(() => expect(ended).toHaveLength(1));
      await userEvent.click(canvas.getByShadowText('You must stay with your luggage at all times.'));
      await userEvent.click(canvas.getByShadowText('Check'));
      await waitFor(() => expect(ended).toHaveLength(2));
      expect(ended.at(-1)).toMatchObject({ item: 'ITM-choice', numAttempts: 2 });
    });

    await step('navigation-mode="nonlinear": the host jumps over a question', async () => {
      const navigated = new Promise(resolve => test.addEventListener('qc-test-navigated', resolve, { once: true }));
      test.navigateTo('item', 'ITM-extended_text');
      expect(await navigated).toMatchObject({ detail: { type: 'item', id: 'ITM-extended_text' } });
    });
  }
};

/** Each listener finds the changes of the one before it, so a plugin and the host can both take part. */
export const TwoListenersAddUp: StoryObj = {
  render,
  play: async ({ canvasElement, step }) => {
    const refs: string[] = [];
    place(canvasElement, FEEDBACK_AND_RUBRIC_TEST, test => {
      test.addEventListener('qc-item-transform', ({ detail }) => {
        refs.push(detail.itemRef.identifier!);
        detail.transformer.fn(xml => promptOf(xml).append(' (1 point)'));
      });
      test.addEventListener('qc-item-transform', ({ detail }) =>
        detail.transformer.fn(xml => promptOf(xml).prepend('Question 1: '))
      );
    });

    await step('qc-item-transform: the question shows the changes of both listeners', async () => {
      await findText(canvasElement, `Question 1: ${QUESTION} (1 point)`);
    });

    await step('The event came once, with the item-ref the item was loaded for', async () => {
      expect(refs).toEqual(['capital']);
    });
  }
};

/**
 * A host whose converter makes a new document puts it back with `parse()`, and then sets the item's
 * folder with `path()`, so the images still load.
 */
export const AConverterReplacesTheDocument: StoryObj = {
  render,
  play: async ({ canvasElement, step }) => {
    const convert = (xml: string) =>
      xml.replace('the Netherlands?', 'Holland? <img src="../../qti-test-package/img/castle.png" alt="A castle" />');
    place(canvasElement, FEEDBACK_AND_RUBRIC_TEST, test =>
      test.addEventListener('qc-item-transform', ({ detail: { transformer, itemRef } }) =>
        transformer.parse(convert(transformer.xml())).path(itemRef.href!.slice(0, itemRef.href!.lastIndexOf('/')))
      )
    );

    await step('The question is the converted one', async () => {
      await findText(canvasElement, 'What is the capital of Holland?');
    });

    await step('Its image comes from the folder of the item', async () => {
      const image = withinShadow(canvasElement).getByShadowAltText<HTMLImageElement>('A castle');
      expect(new URL(image.src).pathname).toBe('/assets/qti-test-package/img/castle.png');
      await waitFor(() => expect(image.naturalWidth).toBeGreaterThan(0));
    });
  }
};

/** `waitUntil` takes a promise: nothing renders before it has settled. */
export const WaitUntilHoldsTheRendering: StoryObj = {
  render,
  play: async ({ canvasElement, step }) => {
    const { promise: titleReady, resolve: sendTitle } = Promise.withResolvers<string>();
    const { promise: pointsReady, resolve: sendPoints } = Promise.withResolvers<string>();
    let itemLoaded = false;
    const test = place(canvasElement, FEEDBACK_AND_RUBRIC_TEST, test => {
      test.addEventListener('qc-test-transform', ({ detail }) =>
        detail.waitUntil(
          titleReady.then(title => detail.transformer.fn(xml => xml.documentElement.setAttribute('title', title)))
        )
      );
      test.addEventListener('qc-item-transform', ({ detail }) => {
        itemLoaded = true;
        detail.waitUntil(
          pointsReady.then(points => detail.transformer.fn(xml => promptOf(xml).append(` (${points})`)))
        );
      });
    });
    let loadedTitle: string | null = null;
    test.addEventListener('qc-test-loaded', event => (loadedTitle = event.detail.title));
    /** Give a rendering that should not happen the time to happen. */
    const pause = () => new Promise(resolve => setTimeout(resolve, 500));

    await step('qc-test-transform waits: the test is not there yet', async () => {
      await pause();
      expect(loadedTitle).toBeNull();
      expect(itemLoaded).toBe(false);
    });

    await step('The title arrives: the test loads with it', async () => {
      sendTitle('Capitals of Europe');
      await waitFor(() => expect(loadedTitle).toBe('Capitals of Europe'), { timeout: 15000 });
    });

    await step('qc-item-transform waits: the question is not there yet', async () => {
      await waitFor(() => expect(itemLoaded).toBe(true), { timeout: 15000 });
      await pause();
      expect(withinShadow(canvasElement).queryByShadowText(QUESTION, { exact: false })).toBeNull();
    });

    await step('The points arrive: the question shows with them', async () => {
      sendPoints('2 points');
      await findText(canvasElement, `${QUESTION} (2 points)`);
    });
  }
};

/** The callbacks the events replace keep working until 11: they run last, and warn once. */
export const TheDeprecatedCallbacksRunAfterTheListeners: StoryObj = {
  render,
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    const test = place(canvasElement, FEEDBACK_AND_RUBRIC_TEST, test => {
      const order = (title: string | null, next: string) => [title, next].filter(Boolean).join(', ');
      test.postLoadTestTransformCallback = transformer =>
        transformer.fn(({ documentElement: root }) =>
          root.setAttribute('title', order(root.getAttribute('title'), 'callback'))
        );
      test.postLoadTransformCallback = transformer => transformer.fn(xml => promptOf(xml).append(', callback'));
      test.addEventListener('qc-test-transform', ({ detail }) =>
        detail.transformer.fn(({ documentElement: root }) => root.setAttribute('title', 'listener'))
      );
      test.addEventListener('qc-item-transform', ({ detail }) =>
        detail.transformer.fn(xml => (promptOf(xml).textContent = 'listener'))
      );
    });
    let loadedTitle: string | null = null;
    test.addEventListener('qc-test-loaded', event => (loadedTitle = event.detail.title));

    await step('Each callback finds what the listener changed', async () => {
      await findText(canvasElement, 'listener, callback');
      expect(loadedTitle).toBe('listener, callback');
    });

    await step('Each callback warned once and names its event', async () => {
      test.navigateTo('item', 'capital');
      await findText(canvasElement, 'listener, callback');
      const warnings = warn.mock.calls.map(([message]) => String(message)).filter(text => text.includes('postLoad'));
      expect(warnings).toEqual([
        expect.stringMatching(/`postLoadTestTransformCallback`.*`qc-test-transform`/),
        expect.stringMatching(/`postLoadTransformCallback`.*`qc-item-transform`/)
      ]);
      warn.mockRestore();
    });
  }
};

/**
 * Work that fails stops the loading, as a file that is not there does: the question does not show
 * without the change the host meant to make.
 */
export const FailedWorkKeepsTheQuestionFromShowing: StoryObj = {
  render,
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    place(canvasElement, FEEDBACK_AND_RUBRIC_TEST, test =>
      test.addEventListener('qc-item-transform', ({ detail }) =>
        detail.waitUntil(Promise.reject(new Error('No connection')))
      )
    );

    await step('The promise of qc-item-transform rejects: the failure is in the console', async () => {
      await waitFor(
        () =>
          expect(warn).toHaveBeenCalledWith(
            expect.stringContaining('capital'),
            expect.objectContaining({ message: 'No connection' })
          ),
        { timeout: 15000 }
      );
      warn.mockRestore();
    });

    await step('The question is not shown', async () => {
      expect(withinShadow(canvasElement).queryByShadowText(QUESTION)).toBeNull();
    });
  }
};

/** The same for the test: nothing loads when the work of `qc-test-transform` fails. */
export const FailedWorkKeepsTheTestFromLoading: StoryObj = {
  render,
  play: async ({ canvasElement, step }) => {
    const error = spyOn(console, 'error').mockImplementation(() => {});
    let loaded = false;
    place(canvasElement, FEEDBACK_AND_RUBRIC_TEST, test => {
      test.addEventListener('qc-test-loaded', () => (loaded = true));
      test.addEventListener('qc-test-transform', ({ detail }) =>
        detail.waitUntil(Promise.reject(new Error('No connection')))
      );
    });

    await step('The promise of qc-test-transform rejects: the failure is in the console', async () => {
      await waitFor(
        () =>
          expect(error).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ message: 'No connection' })),
        { timeout: 15000 }
      );
      error.mockRestore();
    });

    await step('The test is not loaded', async () => {
      expect(loaded).toBe(false);
    });
  }
};

/** A candidate who answers and checks: the changes of the listener are what the engine runs on. */
export const ResponseProcessingRunsOnTheChangedItem: StoryObj = {
  render,
  play: async ({ canvasElement, step }) => {
    place(canvasElement, FEEDBACK_AND_RUBRIC_TEST, test =>
      test.addEventListener('qc-item-transform', ({ detail }) =>
        detail.transformer.fn(xml => {
          const value = xml.createElementNS(xml.documentElement.namespaceURI, 'qti-base-value');
          value.setAttribute('base-type', 'identifier');
          value.textContent = 'the-hague';
          xml.querySelector('qti-set-outcome-value > qti-variable')!.replaceWith(value);
        })
      )
    );
    await findText(canvasElement, QUESTION);

    await step('The candidate chooses Amsterdam and checks: the feedback is the one the listener set', async () => {
      await userEvent.click(withinShadow(canvasElement).getByShadowText('Amsterdam'));
      await userEvent.click(withinShadow(canvasElement).getByShadowText('Check'));
      const feedback = withinShadow(canvasElement).getByShadowText(/The government sits there/);
      await waitFor(() => expect(feedback.checkVisibility()).toBe(true));
    });
  }
};
