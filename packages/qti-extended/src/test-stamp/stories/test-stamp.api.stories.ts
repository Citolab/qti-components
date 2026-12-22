import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';
import { SHOWCASE_TEST } from '../../showcase.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { ItemTransformDetail } from '@qti-components/elements';
import type { QtiTest } from '@qti-components/test';

/**
 * What a `<test-stamp>` template and a host can rely on: `view`, `test.title`,
 * `activeTestpart.items` (every item of the part the candidate is in, in the order they take them),
 * `activeTestpart.sections` and `activeItem`, and the `qc-stamp-context-updated` event with that
 * view as its detail.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Stamp/test-stamp/API',
  component: 'test-stamp'
};
export default meta;

type Story = StoryObj;

/** The part of the stamp's view this story checks (the documented contract). */
type StampContext = {
  test: { title: string };
  activeItem: { index?: number | null };
  activeTestpart: { items: { identifier: string }[]; sections: { identifier: string; title: string }[] };
};

/** What the stamp sent, by event name. */
const received: Record<string, StampContext[]> = {};
const record = (event: Event) => (received[event.type] ??= []).push((event as CustomEvent<StampContext>).detail);

export const TemplateAndEventShowWhereTheCandidateIs: Story = {
  render: () => {
    for (const name of Object.keys(received)) delete received[name];
    return html`<div @qc-stamp-context-updated=${record}>
      <qti-test src=${GETTING_STARTED_TEST} navigate="item">
        <test-navigation>
          <test-container></test-container>
          <test-stamp>
            <template>
              <p>{{ test.title }}: item {{ activeItem.index }} of {{ activeTestpart.items.length }} ({{ view }})</p>
              <template type="repeat" repeat="{{ activeTestpart.items }}">
                <test-item-link item-id="{{ item.instance }}">Item {{ item.index }}</test-item-link>
              </template>
            </template>
          </test-stamp>
        </test-navigation>
      </qti-test>
    </div>`;
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('The test opens on its first item: the stamp shows item 1 of 3, for the candidate', async () => {
      expect(
        await canvas.findByText('Getting started: item 1 of 3 (candidate)', {}, { timeout: 5000 })
      ).toBeInTheDocument();
    });

    await step('The candidate goes to item 3 through the stamped link: the stamp follows', async () => {
      await userEvent.click(await canvas.findByText('Item 3'));
      expect(
        await canvas.findByText('Getting started: item 3 of 3 (candidate)', {}, { timeout: 5000 })
      ).toBeInTheDocument();
    });

    await step('Each update is sent as qc-stamp-context-updated, with the view', async () => {
      await waitFor(() => expect(received['qc-stamp-context-updated']?.at(-1)?.activeItem.index).toBe(3));
      const last = received['qc-stamp-context-updated'].at(-1)!;
      expect(last.test.title).toBe('Getting started');
      expect(last.activeTestpart.items.map(item => item.identifier)).toEqual([
        'GS-photosynthesis',
        'GS-leaf',
        'GS-steps'
      ]);
      expect(last.activeTestpart.sections.map(section => [section.identifier, section.title])).toEqual([
        ['section-1', 'Photosynthesis']
      ]);
    });
  }
};

/**
 * `test.plugins` holds what test plugins keep, by plugin name: here the bookmarks of
 * `<test-bookmark>`, which a template can show next to the items.
 */
export const TemplateShowsWhatPluginsKeep: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-bookmark>Bookmark</test-bookmark>
        <test-stamp>
          <template>
            <p>Bookmarked: {{ test.plugins.bookmarks }}</p>
          </template>
        </test-stamp>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const bookmark = await canvas.findByRole('button', { name: 'Bookmark' }, { timeout: 5000 });
    await waitFor(() => expect(bookmark).toHaveAttribute('aria-disabled', 'false'), { timeout: 5000 });

    await step('Nothing is bookmarked yet: the stamp shows no bookmarks', async () => {
      expect(await canvas.findByText('Bookmarked:')).toBeInTheDocument();
    });

    await step('The candidate bookmarks the first item: the stamp shows its identifier', async () => {
      await userEvent.click(bookmark);
      expect(await canvas.findByText('Bookmarked: GS-photosynthesis', {}, { timeout: 5000 })).toBeInTheDocument();
    });
  }
};

/** `debug` prints the whole view above the template, to see what a template can read while building one. */
export const DebugPrintsTheView: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-stamp debug>
          <template>
            <p>{{ test.title }}</p>
          </template>
        </test-stamp>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('The view is printed, with the test title and the item the candidate is on', async () => {
      const printed = await canvas.findByText(/"title": "Getting started"/, {}, { timeout: 5000 });
      expect(printed.textContent).toContain('"activeItem"');
      expect(printed.textContent).toContain('"identifier": "GS-photosynthesis"');
    });

    await step('Below it, the template renders as usual', async () => {
      expect(canvas.getByText('Getting started', { selector: 'p' })).toBeInTheDocument();
    });
  }
};

/**
 * `<test-section-link section-id="…">` in a repeat over `activeTestpart.sections` makes a section
 * bar: a click takes the candidate to that section, with no script of the host's own.
 */
export const SectionLinksGoToThatSection: Story = {
  render: () => {
    for (const name of Object.keys(received)) delete received[name];
    return html`<div @qc-stamp-context-updated=${record}>
      <qti-test navigate="item" src=${SHOWCASE_TEST}>
        <test-navigation>
          <test-container></test-container>
          <test-stamp>
            <template>
              <p>On {{ activeItem.identifier }}</p>
              <template type="repeat" repeat="{{ activeTestpart.sections }}">
                <test-section-link section-id="{{ item.identifier }}">{{ item.title }}</test-section-link>
              </template>
            </template>
          </test-stamp>
        </test-navigation>
      </qti-test>
    </div>`;
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('The test opens on the first item of the first section, Choosing', async () => {
      expect(await canvas.findByText('On ITEM001', {}, { timeout: 10000 })).toBeInTheDocument();
    });

    await step('The candidate clicks the stamped link Writing: they are on its first item', async () => {
      await userEvent.click(await canvas.findByText('Writing'));
      expect(await canvas.findByText('On ITEM003', {}, { timeout: 10000 })).toBeInTheDocument();
      await waitFor(() => {
        const sections = (received['qc-stamp-context-updated']?.at(-1)?.activeTestpart.sections ?? []) as {
          identifier: string;
          active?: boolean;
        }[];
        expect(sections.filter(section => section.active).map(section => section.identifier)).toEqual(['writing']);
      });
    });
  }
};

/**
 * Every field a template reads of an item in `activeTestpart.items` (`index`, `active`, `instance`,
 * `data`, `numAttempts`, `maxAttempts` on the item's session control, `optimal`, `done`, `score`,
 * `maxScore`, `valid`, `isDefaultResponse`, `changed`, `completionStatus`, `hasCorrectResponse`, `categories`, `title`): the template shows each one per item,
 * and the story follows them while the candidate answers and ends an attempt.
 */
export const ItemFieldsFollowTheCandidate: Story = {
  render: () =>
    html`<qti-test
      navigate="item"
      src=${GETTING_STARTED_TEST}
      .itemData=${[{ identifier: 'GS-leaf', colour: 'green' }]}
    >
      <test-navigation>
        <test-container></test-container>
        <test-end-attempt>End attempt</test-end-attempt>
        <test-stamp>
          <template>
            <template type="repeat" repeat="{{ activeTestpart.items }}">
              <p>
                <span>{{ item.identifier }}</span>
                <span>index {{ item.index }}</span>
                <span>active {{ item.active }}</span>
                <span>instance {{ item.instance }}</span>
                <span>data {{ item.data.colour }}</span>
                <span>numAttempts {{ item.numAttempts }}</span>
                <span>maxAttempts {{ item.sessionControl.maxAttempts }}</span>
                <span>optimal {{ item.optimal }}</span>
                <span>done {{ item.done }}</span>
                <span>score {{ item.score }}</span>
                <span>maxScore {{ item.maxScore }}</span>
                <span>valid {{ item.valid }}</span>
                <span>isDefaultResponse {{ item.isDefaultResponse }}</span>
                <span>changed {{ item.changed }}</span>
                <span>completionStatus {{ item.completionStatus }}</span>
                <span>hasCorrectResponse {{ item.hasCorrectResponse }}</span>
                <span>categories {{ item.categories }}</span>
                <span>title {{ item.title }}</span>
              </p>
            </template>
          </template>
        </test-stamp>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    /** The value the stamp shows for one field of one item (`index` for the line of the item). */
    const shown = (item: string, field: string) => {
      // The item's line: its identifier is the first span, the fields follow in the same paragraph.
      const line = (canvas.getByText(item).parentElement?.textContent ?? '').replace(/\s+/g, ' ').trim();
      return new RegExp(`${field} (\\S*)`).exec(line)?.[1];
    };

    await step('Nothing answered: the first item is active with no attempt and a default response', async () => {
      await waitFor(() => expect(shown('GS-photosynthesis', 'active')).toBe('true'));
      expect(shown('GS-photosynthesis', 'numAttempts')).toBe('0');
      expect(shown('GS-photosynthesis', 'maxAttempts')).toBe('0');
      expect(shown('GS-photosynthesis', 'isDefaultResponse')).toBe('true');
      expect(shown('GS-photosynthesis', 'changed')).toBe('false');
      // Opened, so no longer `not_attempted`; the next item was not reached.
      expect(shown('GS-photosynthesis', 'completionStatus')).toBe('unknown');
      expect(shown('GS-leaf', 'completionStatus')).toBe('not_attempted');
      // The item declares a correct response for its choice, so it can be marked.
      expect(shown('GS-photosynthesis', 'hasCorrectResponse')).toBe('true');
      expect(shown('GS-leaf', 'active')).toBe('false');
      expect(shown('GS-leaf', 'data')).toBe('green');
    });

    await step(
      'The candidate chooses Light: the response is valid and no longer the default, still no attempt',
      async () => {
        await userEvent.click(await canvas.findByShadowText('Light'));
        await waitFor(() => expect(shown('GS-photosynthesis', 'isDefaultResponse')).toBe('false'));
        expect(shown('GS-photosynthesis', 'changed')).toBe('true');
        expect(shown('GS-photosynthesis', 'numAttempts')).toBe('0');
      }
    );

    await step(
      'The candidate ends the attempt: one attempt, scored 1 of 1 and optimal, still open (no limit on attempts)',
      async () => {
        await userEvent.click(canvas.getByText('End attempt'));
        await waitFor(() => expect(shown('GS-photosynthesis', 'numAttempts')).toBe('1'));
        expect(shown('GS-photosynthesis', 'changed')).toBe('false');
        expect(shown('GS-photosynthesis', 'completionStatus')).toBe('completed');
        // `done` is the session closed: this item has no maxAttempts, so the candidate may attempt again.
        expect(shown('GS-photosynthesis', 'done')).toBe('false');
        expect(shown('GS-photosynthesis', 'score')).toBe('1');
        expect(shown('GS-photosynthesis', 'maxScore')).toBe('1');
        expect(shown('GS-photosynthesis', 'optimal')).toBe('true');
        expect(shown('GS-leaf', 'numAttempts')).toBe('0');
      }
    );
  }
};

/** Marks the item as scored by hand, the QTI way: `external-scored` on its `SCORE` declaration. */
const markScoredByHand = ({ detail }: CustomEvent<ItemTransformDetail>) =>
  detail.transformer.fn(xml =>
    [...xml.getElementsByTagName('qti-outcome-declaration')]
      .find(declaration => declaration.getAttribute('identifier') === 'SCORE')
      ?.setAttribute('external-scored', 'human')
  );

/**
 * `externalScored` says who scores the item (`human`, from `external-scored` on its `SCORE`), and
 * `graded` whether that happened. A score of 0 cannot tell "wrong" from "still to grade"; `graded`
 * can. Changing the answer asks for a new grade.
 */
export const GradedSaysWhetherAPersonScoredTheItem: Story = {
  render: () =>
    html`<qti-test id="graded" navigate="item" src=${GETTING_STARTED_TEST} @qc-item-transform=${markScoredByHand}>
      <test-navigation>
        <test-container></test-container>
        <test-stamp>
          <template>
            <p>Scored by {{ activeItem.externalScored }}</p>
            <template type="if" if="{{ activeItem.graded === false }}"><p>Still to grade</p></template>
            <template type="if" if="{{ activeItem.graded }}"><p>Graded: {{ activeItem.score }}</p></template>
          </template>
        </test-stamp>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<QtiTest>('#graded')!;

    await step('A person scores this item: the stamp says it is still to grade', async () => {
      expect(await canvas.findByText('Scored by human', {}, { timeout: 10000 })).toBeInTheDocument();
      expect(await canvas.findByText('Still to grade')).toBeInTheDocument();
    });

    await step('The candidate answers and the scorer gives 0: graded, with a score of 0', async () => {
      await userEvent.click(await canvas.findByShadowText('Light'));
      test.setOutcomes([{ identifier: 'SCORE', value: '0' }], 'GS-photosynthesis');
      expect(await canvas.findByText('Graded: 0')).toBeInTheDocument();
      expect(canvas.queryByText('Still to grade')).not.toBeInTheDocument();
    });

    await step('The candidate changes the answer: that one is still to grade', async () => {
      await userEvent.click(await canvas.findByShadowText('Sound'));
      expect(await canvas.findByText('Still to grade')).toBeInTheDocument();
    });
  }
};

/**
 * `valid` says whether the responses meet the interactions' constraints, `isDefaultResponse` whether
 * anything was answered. This item has a choice and a text entry and asks for neither, so it is valid
 * from the start and answered once one of them is.
 */
export const ValidIsAboutConstraintsNotAboutAnswers: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-stamp>
          <template>
            <template type="repeat" repeat="{{ activeTestpart.items }}">
              <p>{{ item.identifier }} valid {{ item.valid }}, answered {{ !item.isDefaultResponse }}</p>
            </template>
          </template>
        </test-stamp>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    /** What the stamp shows for the item. */
    const shown = () => canvas.getByText(/^GS-photosynthesis valid/).textContent;

    await step('Nothing answered yet: the item asks for no minimum, so it is valid', async () => {
      await waitFor(() => expect(shown()).toMatch(/valid true, answered false/));
    });

    await step('The candidate chooses Light and leaves the text entry empty: answered, and still valid', async () => {
      await userEvent.click(await canvas.findByShadowText('Light'));
      await waitFor(() => expect(shown()).toMatch(/valid true, answered true/));
    });
  }
};

/**
 * `activeTestpart.submitted` is the stamp's answer to "was this part handed in?": false until the
 * candidate hands in a simultaneous part, true after, so a template reads it instead of counting
 * attempts (issue #558).
 */
export const HandInFlagSaysSubmitted: Story = {
  render: () => html`
    <qti-test id="hand-in" src="/assets/qti-test-package/assessment-simultaneous.xml" navigate="item">
      <test-navigation>
        <test-stamp>
          <template>
            <p>{{ activeTestpart.submitted ? 'Ingeleverd' : 'Inleveren' }}</p>
          </template>
        </test-stamp>
        <test-container></test-container>
      </test-navigation>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const test = canvasElement.querySelector('#hand-in') as HTMLElement & { submit(): boolean };

    await step('Before the hand-in the stamp says the part can still be handed in', async () => {
      expect(await canvas.findByText('Inleveren', {}, { timeout: 15000 })).toBeInTheDocument();
    });

    await step('The candidate hands the part in: the stamp says it was handed in', async () => {
      await waitFor(() => expect(test.submit()).toBe(true));
      expect(await canvas.findByText('Ingeleverd', {}, { timeout: 5000 })).toBeInTheDocument();
    });
  }
};
