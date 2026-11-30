import { afterEach, describe, expect, it } from 'vitest';
import { ContextProvider } from '@lit/context';

import { computedContext } from '@qti-components/base';

import { testHostContext } from '../../internal/test-host.context';
import { QtiAssessmentItemRef } from './qti-assessment-item-ref';

import type { ComputedContext } from '@qti-components/base';
import type { TestHost } from '../../internal/test-host.context';

/**
 * `<template item-ref>` lets a host render its own chrome around every item in
 * a test — a bookmark, an index number, a score badge — without replacing the
 * element.
 *
 * Only this element is registered here, deliberately. An unupgraded `<qti-test>`
 * stands in for the real one and provides what the real one does (below), and
 * registering the real one would drag a navigation mixin (and its fetches)
 * into a test about template resolution.
 */
if (!customElements.get('qti-assessment-item-ref')) {
  customElements.define('qti-assessment-item-ref', QtiAssessmentItemRef);
}

/** An item document, standing in for what the navigation mixin hands over. */
const itemDoc = (): DocumentFragment => {
  const doc = document.createDocumentFragment();
  const item = document.createElement('qti-assessment-item');
  item.textContent = 'ITEM BODY';
  doc.append(item);
  return doc;
};

/** A ref inside `<qti-test>`, optionally one shadow root down. */
async function mount(options: {
  template?: string;
  inShadowRoot?: boolean;
  inTest?: boolean;
  computed?: ComputedContext;
}): Promise<QtiAssessmentItemRef> {
  const test = options.inTest === false ? document.createElement('div') : standInTest();
  document.body.append(test);
  // Stands in for the computed context <qti-test> provides.
  const provider = options.computed
    ? new ContextProvider(test, { context: computedContext, initialValue: options.computed })
    : undefined;
  providers.push(provider);
  if (options.template !== undefined) {
    test.innerHTML = `<template item-ref>${options.template}</template>`;
  }

  const itemRef = document.createElement('qti-assessment-item-ref');
  itemRef.setAttribute('identifier', 'ITEM-1');
  itemRef.setAttribute('href', 'items/item-1.xml');
  itemRef.setAttribute('category', 'reading');
  itemRef.xmlDoc = itemDoc();

  if (options.inShadowRoot) {
    // What <test-container> does: the items live in its shadow root.
    const container = document.createElement('test-container-stub');
    test.append(container);
    container.attachShadow({ mode: 'open' }).append(itemRef);
  } else {
    test.append(itemRef);
  }

  await itemRef.updateComplete;
  return itemRef;
}

const providers: (ContextProvider<typeof computedContext> | undefined)[] = [];
const hostProviders: ContextProvider<typeof testHostContext>[] = [];

/** An unupgraded `<qti-test>` that provides itself, as the real one does. */
const standInTest = (): HTMLElement => {
  const test = document.createElement('qti-test');
  hostProviders.push(new ContextProvider(test, { context: testHostContext, initialValue: test as TestHost }));
  return test;
};

afterEach(() => {
  providers.length = 0;
  hostProviders.length = 0;
  document.body.replaceChildren();
});

/** A computed context with ITEM-1 in it, as index 3 with a score. */
const computedWith = (item: { index: number; score: number }): ComputedContext =>
  ({
    identifier: 'TEST',
    title: 'Test',
    view: 'candidate',
    testParts: [
      {
        active: false,
        identifier: 'part-1',
        navigationMode: 'nonlinear',
        submissionMode: 'individual',
        sections: [
          {
            kind: 'section',
            visible: true,
            completed: false,
            active: false,
            identifier: 'section-1',
            title: 'Section 1',
            content: [
              {
                kind: 'item',
                instance: 'ITEM-1',
                index: null,
                active: false,
                categories: [],
                data: {},
                identifier: 'ITEM-1',
                ...item
              }
            ]
          }
        ]
      }
    ]
  }) as unknown as ComputedContext;

describe('qti-assessment-item-ref template hook', () => {
  it.each([undefined, '<div class="badge">{{ identifier }}</div>{{ xmlDoc }}'])(
    'handles connecting, loading, clearing and reloading with template %s',
    async template => {
      const test = standInTest();
      if (template) test.innerHTML = `<template item-ref>${template}</template>`;
      document.body.append(test);

      const itemRef = document.createElement('qti-assessment-item-ref');
      itemRef.identifier = 'ITEM-1';
      const connected = new Promise<void>(resolve => {
        itemRef.addEventListener('qc-item-ref-connected', () => resolve(), { once: true });
      });
      test.append(itemRef);
      await itemRef.updateComplete;
      await connected;
      expect(itemRef.textContent).toBe('');

      const doc = itemDoc();
      itemRef.xmlDoc = doc;
      await itemRef.updateComplete;
      expect(itemRef.assessmentItem?.textContent).toBe('ITEM BODY');
      expect(doc.childNodes).toHaveLength(1);
      if (template) expect(itemRef.querySelector('.badge')?.textContent).toBe('ITEM-1');

      itemRef.xmlDoc = null;
      await itemRef.updateComplete;
      expect(itemRef.assessmentItem).toBeNull();
      expect(itemRef.textContent).toBe('');

      itemRef.xmlDoc = doc;
      await itemRef.updateComplete;
      expect(itemRef.assessmentItem?.textContent).toBe('ITEM BODY');
      if (template) expect(itemRef.querySelector('.badge')?.textContent).toBe('ITEM-1');
    }
  );

  it('renders the item on its own when no template is provided', async () => {
    const itemRef = await mount({});

    expect(itemRef.myTemplate).toBeNull();
    expect(itemRef.querySelector('qti-assessment-item')?.textContent).toBe('ITEM BODY');
  });

  it('renders the template, with the item where the template puts it', async () => {
    const itemRef = await mount({
      template: '<div class="badge">{{ identifier }}</div>{{ xmlDoc }}'
    });

    const badge = itemRef.querySelector('.badge');
    expect(badge?.textContent).toBe('ITEM-1');
    expect(itemRef.querySelector('qti-assessment-item')?.textContent).toBe('ITEM BODY');
    // Chrome first, item after: the template decides the order.
    expect(badge?.compareDocumentPosition(itemRef.querySelector('qti-assessment-item')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  });

  it('passes the ref attributes and the element itself in the model', async () => {
    const itemRef = await mount({
      template: '<i>{{ href }}</i><b>{{ category }}</b><u>{{ itemRef.tagName }}</u>'
    });

    expect(itemRef.querySelector('i')?.textContent).toBe('items/item-1.xml');
    expect(itemRef.querySelector('b')?.textContent).toBe('reading');
    expect(itemRef.querySelector('u')?.textContent).toBe('QTI-ASSESSMENT-ITEM-REF');
  });

  it('finds the template from inside a shadow root, as test-container renders it', async () => {
    const itemRef = await mount({
      template: '<div class="badge">{{ identifier }}</div>{{ xmlDoc }}',
      inShadowRoot: true
    });

    expect(itemRef.querySelector('.badge')?.textContent).toBe('ITEM-1');
  });

  it('renders the item when there is no enclosing qti-test', async () => {
    const itemRef = await mount({ template: '<div class="badge">x</div>', inTest: false });

    expect(itemRef.myTemplate).toBeNull();
    expect(itemRef.querySelector('qti-assessment-item')?.textContent).toBe('ITEM BODY');
  });

  it('drops the old template when reconnected under a test without one', async () => {
    const itemRef = await mount({
      template: '<div class="badge">{{ identifier }}</div>{{ xmlDoc }}'
    });

    const nextTest = standInTest();
    document.body.append(nextTest);
    nextTest.append(itemRef);
    await itemRef.updateComplete;

    expect(itemRef.myTemplate).toBeNull();
    expect(itemRef.querySelector('.badge')).toBeNull();
    expect(itemRef.querySelector('qti-assessment-item')?.textContent).toBe('ITEM BODY');
  });

  it("forgets its test, and that test's template, when it is moved out of it", async () => {
    const itemRef = await mount({
      template: '<div class="badge">{{ identifier }}</div>{{ xmlDoc }}'
    });
    expect(itemRef.myTemplate).not.toBeNull();

    // Somewhere with no test at all: a context consumer would otherwise keep its last value.
    document.body.append(itemRef);
    await itemRef.updateComplete;

    expect(itemRef.myTemplate).toBeNull();
    expect(itemRef.querySelector('.badge')).toBeNull();
  });

  it('re-renders the template when the item document changes', async () => {
    const itemRef = await mount({
      template: '<div class="badge">{{ identifier }}</div>{{ xmlDoc }}'
    });

    const next = document.createDocumentFragment();
    const item = document.createElement('qti-assessment-item');
    item.textContent = 'SECOND ITEM';
    next.append(item);
    itemRef.xmlDoc = next;
    await itemRef.updateComplete;

    expect(itemRef.querySelector('.badge')?.textContent).toBe('ITEM-1');
    expect(itemRef.querySelector('qti-assessment-item')?.textContent).toBe('SECOND ITEM');
  });

  it('passes the computed item, and re-renders when the context changes', async () => {
    const itemRef = await mount({
      template: '<span class="index">{{ item.index }}</span><span class="score">{{ item.score }}</span>',
      computed: computedWith({ index: 3, score: 0 })
    });

    expect(itemRef.querySelector('.index')?.textContent).toBe('3');
    expect(itemRef.querySelector('.score')?.textContent).toBe('0');

    providers[0]!.setValue(computedWith({ index: 3, score: 2 }));
    await itemRef.updateComplete;

    expect(itemRef.querySelector('.score')?.textContent).toBe('2');
  });
});
