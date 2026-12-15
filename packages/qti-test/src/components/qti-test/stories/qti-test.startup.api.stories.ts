import { expect, spyOn, waitFor, within } from 'storybook/test';
import { html } from 'lit';

import { asSeed } from '@qti-components/base';

import { LINEAR_TEST, NONLINEAR_TEST, SHUFFLED_TEST, TWO_PART_TEST } from '../test-startup.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';
import type { QtiTestState } from '../../../types/qti-test-state';

/**
 * How a test starts (`plans/host-api-decisions.md` → Decided "Start-up is explicit", #328): the host gives the
 * test its `src` and, to resume, its `state` (a value, or a promise of one), and never navigates
 * itself. The test opens the candidate's saved position with one navigation; `start-at` is a deep
 * link that wins over it; `navigate` defaults to `item`.
 */
const meta: Meta = {
  title: 'API Reference/Test start-up API',
  component: 'qti-test',
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`
};
export default meta;

const FIRST_ITEM = 'ITM-info_start';
const SAVED_ITEM = 'ITM-choice';
const DEEP_LINK = 'ITM-match';

const savedAt = (session: QtiTestState['session']): QtiTestState => ({
  version: 1,
  test: { items: [], outcomes: [] },
  session
});

/**
 * Puts a test in the page the way a host does, and records from the first moment every navigation
 * the test asks for and every item that appears: "item 1 never shows" is a claim about the whole
 * start, not about the end state.
 */
const startTest = (
  canvasElement: HTMLElement,
  { src, attributes = '', before }: { src: string; attributes?: string; before?: (test: QtiTest) => void }
) => {
  const host = within(canvasElement).getByTestId('host');
  host.innerHTML = `<qti-test src="${src}" ${attributes}><test-container></test-container></qti-test>`;
  // query-exception: qti-test is the element under test; it has no accessible role or name.
  const test = host.querySelector<QtiTest>('qti-test')!;
  const navigations: { type: string; id: string }[] = [];
  const shown: string[] = [];
  test.addEventListener('qc-test-navigate', (e: Event) => navigations.push({ ...(e as CustomEvent).detail }));
  test.addEventListener('qti-assessment-item-connected', (e: Event) => {
    // The event is retargeted at the container's shadow boundary; its detail is the item itself.
    const ref = ((e as CustomEvent).detail as Element).closest('qti-assessment-item-ref');
    if (ref) shown.push(ref.getAttribute('identifier')!);
  });
  before?.(test);
  return { test, navigations, shown };
};

const opened = (shown: string[], id: string) =>
  waitFor(
    () => {
      if (!shown.includes(id)) throw new Error(`${id} has not opened (opened: ${shown.join(', ') || 'none'})`);
    },
    { timeout: 15000 }
  );

const settle = () => new Promise(resolve => setTimeout(resolve, 500));

/** The plain markup: no `navigate`, no state. The test opens on its first item. */
export const WithoutStateOpensTheFirstItem: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const { navigations, shown } = startTest(canvasElement, { src: NONLINEAR_TEST });
    await step('The test opens on its first item, by itself', async () => {
      await opened(shown, FIRST_ITEM);
      await settle();
      expect(navigations).toEqual([{ type: 'item', id: FIRST_ITEM }]);
    });
  }
};

/** A saved state assigned before the test loads opens the saved item, with one navigation. */
export const SavedStateOpensTheSavedItem: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const { navigations, shown } = startTest(canvasElement, {
      src: NONLINEAR_TEST,
      before: test => (test.state = savedAt({ navItemRefId: SAVED_ITEM }))
    });
    await step('The candidate is back on the item they were on; item 1 never showed', async () => {
      await opened(shown, SAVED_ITEM);
      await settle();
      expect(navigations).toEqual([{ type: 'item', id: SAVED_ITEM }]);
      expect(shown).not.toContain(FIRST_ITEM);
    });
  }
};

/** A state still being fetched when the test has loaded: the test waits for it, item 1 never shows. */
export const PromisedStateOpensTheSavedItem: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const { test, navigations, shown } = startTest(canvasElement, {
      src: NONLINEAR_TEST,
      before: test =>
        (test.state = new Promise<QtiTestState>(resolve =>
          setTimeout(() => resolve(savedAt({ navItemRefId: SAVED_ITEM })), 1500)
        ))
    });
    await step('The candidate is back on the saved item; item 1 never showed', async () => {
      await opened(shown, SAVED_ITEM);
      await settle();
      expect(navigations).toEqual([{ type: 'item', id: SAVED_ITEM }]);
      expect(shown).not.toContain(FIRST_ITEM);
      expect(test.state.session.navItemRefId).toBe(SAVED_ITEM);
    });
  }
};

/** A promise that resolves to null means "no saved state": a first start. */
export const PromisedNullOpensTheFirstItem: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const { navigations, shown } = startTest(canvasElement, {
      src: NONLINEAR_TEST,
      before: test => (test.state = new Promise<null>(resolve => setTimeout(() => resolve(null), 500)))
    });
    await step('No saved state: the test opens on its first item', async () => {
      await opened(shown, FIRST_ITEM);
      await settle();
      expect(navigations).toEqual([{ type: 'item', id: FIRST_ITEM }]);
    });
  }
};

/** A state that cannot be fetched: the test starts fresh and says the state was refused. */
export const RejectedStateStartsFreshAndIsRefused: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    const refused: unknown[] = [];
    try {
      const { shown } = startTest(canvasElement, {
        src: NONLINEAR_TEST,
        before: test => {
          test.addEventListener('qc-test-state-refused', e => refused.push((e as CustomEvent).detail));
          test.state = Promise.reject(new Error('the server is down'));
        }
      });
      await step('The test opens on its first item, and reports the refused state once', async () => {
        await opened(shown, FIRST_ITEM);
        expect(refused).toHaveLength(1);
      });
    } finally {
      warn.mockRestore();
    }
  }
};

/** `start-at` is a deep link: it wins over the saved position. */
export const StartAtWinsOverTheSavedItem: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const { navigations, shown } = startTest(canvasElement, {
      src: NONLINEAR_TEST,
      attributes: `start-at="${DEEP_LINK}"`,
      before: test => (test.state = savedAt({ navItemRefId: SAVED_ITEM }))
    });
    await step('The test opens on the linked item, with one navigation', async () => {
      await opened(shown, DEEP_LINK);
      await settle();
      expect(navigations).toEqual([{ type: 'item', id: DEEP_LINK }]);
    });
  }
};

/**
 * In a linear part the candidate cannot jump: `start-at` to an item further on is refused with a
 * warning, and the test opens where the candidate may be (here the first item).
 */
export const StartAtRespectsALinearPart: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const { navigations, shown } = startTest(canvasElement, {
        src: LINEAR_TEST,
        attributes: `start-at="${DEEP_LINK}"`
      });
      await step('The test opens on the first item, not the linked one, and warns', async () => {
        await opened(shown, FIRST_ITEM);
        await settle();
        expect(navigations).toEqual([{ type: 'item', id: FIRST_ITEM }]);
        expect(warn.mock.calls.some(call => String(call[0]).includes('start-at'))).toBe(true);
      });
    } finally {
      warn.mockRestore();
    }
  }
};

/**
 * Test parts are taken in order: a candidate in the second part cannot be sent back to the first
 * with `start-at`. It is refused with a warning, and the test opens where the candidate was.
 */
export const StartAtStaysInTheCandidatesTestPart: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const { navigations, shown } = startTest(canvasElement, {
        src: TWO_PART_TEST,
        attributes: 'start-at="item-2"',
        before: test => (test.state = savedAt({ navItemRefId: 'item-5' }))
      });
      await step(
        'The candidate is back on their item in the second part, not in the first, and a warning says why',
        async () => {
          await opened(shown, 'item-5');
          await settle();
          expect(navigations).toEqual([{ type: 'item', id: 'item-5' }]);
          expect(warn.mock.calls.some(call => String(call[0]).includes('another test part'))).toBe(true);
        }
      );
    } finally {
      warn.mockRestore();
    }
  }
};

/** With `navigate="section"` a saved state reopens the candidate's section. */
export const SavedStateRestoresTheSection: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const { navigations, shown } = startTest(canvasElement, {
      src: NONLINEAR_TEST,
      attributes: 'navigate="section"',
      before: test => (test.state = savedAt({ navSectionId: 'basic' }))
    });
    await step('The candidate is back in the section they were in', async () => {
      await opened(shown, 'ITM-text_entry');
      await settle();
      expect(navigations).toEqual([{ type: 'section', id: 'basic' }]);
      expect(shown).not.toContain(FIRST_ITEM);
    });
  }
};

/** With `navigate="section"`, `start-at` names an item and the test opens the section that holds it. */
export const StartAtOpensItsSection: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const { navigations, shown } = startTest(canvasElement, {
      src: NONLINEAR_TEST,
      attributes: `navigate="section" start-at="${DEEP_LINK}"`
    });
    await step('The test opens the section with the linked item', async () => {
      await opened(shown, DEEP_LINK);
      await settle();
      expect(navigations).toEqual([{ type: 'section', id: 'advanced' }]);
    });
  }
};

/** The state carries the seed the test was shuffled with, also when the host gave none. */
export const TheStateCarriesTheSeed: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const { test, shown } = startTest(canvasElement, { src: SHUFFLED_TEST });
    await step('Without a seed from the host, the state names the test URL as its seed', async () => {
      await opened(shown, FIRST_ITEM);
      expect(test.state.session.seed).toBe(SHUFFLED_TEST);
    });
  }
};

/** A resumed state shuffles with its own seed, not with a different one the host passes. */
export const ASavedSeedKeepsTheOrder: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const order = (test: QtiTest) => test.testContext.items.map(item => item.identifier);
    const qtiContext = (seed: string) => ({
      QTI_CONTEXT: { testIdentifier: '', candidateIdentifier: '', environmentIdentifier: 'default', seed: asSeed(seed) }
    });

    const first = startTest(canvasElement, { src: SHUFFLED_TEST, before: test => (test.qtiContext = qtiContext('a')) });
    await opened(first.shown, FIRST_ITEM);
    const saved = first.test.state;
    const orderSeen = order(first.test);
    expect(saved.session.seed).toBe('a');

    await step('A fresh start with another seed gives another order (the control)', async () => {
      const fresh = startTest(canvasElement, {
        src: SHUFFLED_TEST,
        before: test => (test.qtiContext = qtiContext('another-seed'))
      });
      await opened(fresh.shown, FIRST_ITEM);
      expect(order(fresh.test)).not.toEqual(orderSeen);
    });

    await step('Resumed with another seed from the host: the saved seed decides, the order is the same', async () => {
      const resumed = startTest(canvasElement, {
        src: SHUFFLED_TEST,
        before: test => {
          test.qtiContext = qtiContext('another-seed');
          test.state = Promise.resolve(saved);
        }
      });
      await opened(resumed.shown, FIRST_ITEM);
      expect(order(resumed.test)).toEqual(orderSeen);
      expect(resumed.test.state.session.seed).toBe('a');
    });
  }
};

/** `navigate = null` is the deprecated "do not start": it still holds the test back, and warns. */
export const NavigateNullStillDoesNotStart: StoryObj = {
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const { test, navigations } = startTest(canvasElement, {
        src: NONLINEAR_TEST,
        before: test => (test.navigate = null)
      });
      await step('The test loads but opens no item, and warns that null is deprecated', async () => {
        await waitFor(() => expect(test.testContext.items.length).toBeGreaterThan(0), { timeout: 15000 });
        await settle();
        expect(navigations).toEqual([]);
        expect(warn.mock.calls.some(call => String(call[0]).includes('navigate'))).toBe(true);
      });
    } finally {
      warn.mockRestore();
    }
  }
};
