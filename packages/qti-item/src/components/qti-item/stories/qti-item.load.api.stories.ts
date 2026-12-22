import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiItem } from '../qti-item';

/**
 * How `<qti-item>` loads its item (`plans/host-api.md` → `<qti-item>`): `src` or `xml`, the
 * `qc-item-transform` event to change the item before it renders (an inline choice's prompt
 * included), and what it sends when it is loaded or could not be.
 */
const meta: Meta = {
  title: 'API Reference/Item host API/Loading',
  component: 'qti-item',
  parameters: { testTimeout: 30000 }
};
export default meta;

const CHOICE_ITEM = '/assets/qti-item/example-choice-item.xml';
// Built, not written out: the fixture-references spec checks every written path exists.
const MISSING_ITEM = `/assets/qti-item/${'no-such-item'}.xml`;

/** An item by its XML; its title and one choice, enough to tell items apart. */
const itemXml = (identifier: string, choice: string) => `<qti-assessment-item
  xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${identifier}"
  adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/>
  <qti-item-body>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-simple-choice identifier="A">${choice}</qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
</qti-assessment-item>`;

/** Mounts a `qti-item`; `before` runs before it connects, as a host sets it up. */
const mount = (canvasElement: HTMLElement, before: (qtiItem: QtiItem) => void): QtiItem => {
  // query-exception: the story's own mount point.
  const host = canvasElement.querySelector<HTMLElement>('[data-testid="host"]')!;
  const qtiItem = document.createElement('qti-item') as QtiItem;
  qtiItem.append(document.createElement('item-container'));
  before(qtiItem);
  host.append(qtiItem);
  return qtiItem;
};

const shows = (canvasElement: HTMLElement, text: string | RegExp) =>
  withinShadow(canvasElement).findByShadowText(text, {}, { timeout: 10000 });

/** `xml`: the item XML itself, when the host has it in hand. It wins over `src`. */
export const XmlRendersTheItemAndWinsOverSrc: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const qtiItem = mount(canvasElement, i => {
      i.src = CHOICE_ITEM;
      i.xml = itemXml('FROM-XML', 'From the XML');
    });

    await step('src and xml are both set: the item from xml shows', async () => {
      await shows(canvasElement, 'From the XML');
      expect(qtiItem.item?.identifier).toBe('FROM-XML');
    });

    await step('xml changes: the new item replaces it', async () => {
      qtiItem.xml = itemXml('NEXT', 'The next item');
      await shows(canvasElement, 'The next item');
      await waitFor(() => expect(qtiItem.item?.identifier).toBe('NEXT'));
    });
  }
};

/** `src` changing loads another item into the same `qti-item`. */
export const ChangingSrcLoadsAnotherItem: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const qtiItem = mount(canvasElement, i => (i.xml = itemXml('FIRST', 'The first item')));
    await shows(canvasElement, 'The first item');

    await step('xml cleared and src set: the item at src shows', async () => {
      qtiItem.xml = null;
      qtiItem.src = CHOICE_ITEM;
      await shows(canvasElement, /stay with your luggage/);
      await waitFor(() => expect(qtiItem.item?.identifier).not.toBe('FIRST'));
    });
  }
};

/**
 * `qc-item-transform` comes after the XML loaded and before it renders: a listener changes the item
 * through `detail.transformer`, and `detail.waitUntil(promise)` holds the rendering for work that
 * takes time. On a `qti-item` there is no item-ref: `detail.itemRef` is absent.
 */
export const TransformChangesTheItemBeforeItRenders: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    let itemRef: unknown = 'not sent';
    const qtiItem = mount(canvasElement, i => {
      i.addEventListener('qc-item-transform', e => {
        itemRef = e.detail.itemRef;
        const { transformer } = e.detail;
        e.detail.waitUntil(
          new Promise<void>(resolve =>
            setTimeout(() => {
              const choice = transformer.xmlDoc().querySelector('qti-simple-choice')!;
              choice.textContent = 'Changed by the host';
              resolve();
            }, 50)
          )
        );
      });
      i.xml = itemXml('TRANSFORMED', 'As authored');
    });

    await step('The item shows the choice as the listener changed it, not as authored', async () => {
      await shows(canvasElement, 'Changed by the host');
      expect(withinShadow(canvasElement).queryByShadowText('As authored')).toBeNull();
      expect(qtiItem.item?.identifier).toBe('TRANSFORMED');
    });

    await step('The event names no item-ref: the item is not in a test', async () => {
      expect(itemRef).toBeUndefined();
    });
  }
};

/** `qc-item-loaded` names the item once it is parsed; `qc-item-load-failed` says why nothing shows. */
export const LoadedAndLoadFailedReachTheHost: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const loaded: unknown[] = [];
    const failed: { src: string | null; message: string }[] = [];
    const qtiItem = mount(canvasElement, i => {
      i.addEventListener('qc-item-loaded', e => loaded.push(e.detail));
      i.addEventListener('qc-item-load-failed', e => failed.push(e.detail));
      i.xml = itemXml('LOADED', 'Loaded');
    });

    await step('The item loads: qc-item-loaded names it', async () => {
      await waitFor(() => expect(loaded).toEqual([{ identifier: 'LOADED' }]));
    });

    await step('src points at no item: qc-item-load-failed names the src and a reason', async () => {
      qtiItem.xml = null;
      qtiItem.src = MISSING_ITEM;
      await waitFor(() => expect(failed).toHaveLength(1), { timeout: 10000 });
      expect(failed[0].src).toBe(MISSING_ITEM);
      expect(failed[0].message).not.toBe('');
    });
  }
};

/** An item with two inline choices; the second has a `data-prompt` of its own. */
const inlineChoiceXml = `<qti-assessment-item
  xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="INLINE" title="INLINE"
  adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="R1" cardinality="single" base-type="identifier"/>
  <qti-response-declaration identifier="R2" cardinality="single" base-type="identifier"/>
  <qti-item-body>
    <p>Rome is in
      <qti-inline-choice-interaction response-identifier="R1">
        <qti-inline-choice identifier="IT">Italy</qti-inline-choice>
        <qti-inline-choice identifier="FR">France</qti-inline-choice>
      </qti-inline-choice-interaction>,
      Paris in
      <qti-inline-choice-interaction response-identifier="R2" data-prompt="the author's prompt">
        <qti-inline-choice identifier="IT">Italy</qti-inline-choice>
        <qti-inline-choice identifier="FR">France</qti-inline-choice>
      </qti-inline-choice-interaction>.
    </p>
  </qti-item-body>
</qti-assessment-item>`;

/**
 * An inline choice's prompt is the item's `data-prompt` (QTI), else `select`. A host that wants a
 * prompt of its own for every inline choice sets `data-prompt` in `qc-item-transform`, where the
 * item has none; there is no delivery option for it.
 */
export const TransformSetsTheInlineChoicePrompt: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    mount(canvasElement, i => {
      i.addEventListener('qc-item-transform', ({ detail }) =>
        detail.transformer.fn(xml => {
          for (const el of xml.querySelectorAll('qti-inline-choice-interaction:not([data-prompt])')) {
            el.setAttribute('data-prompt', 'kies…');
          }
        })
      );
      i.xml = inlineChoiceXml;
    });

    await step('The inline choice without a prompt of its own shows the host prompt', async () => {
      // the prompt shows on the closed field and as the first row of its menu
      expect(await withinShadow(canvasElement).findAllByShadowText('kies…', {}, { timeout: 10000 })).not.toHaveLength(
        0
      );
    });
    await step("The inline choice with the author's prompt keeps it", async () => {
      // the prompt shows on the closed field and as the first row of its menu
      expect(
        await withinShadow(canvasElement).findAllByShadowText("the author's prompt", {}, { timeout: 10000 })
      ).not.toHaveLength(0);
    });
  }
};
