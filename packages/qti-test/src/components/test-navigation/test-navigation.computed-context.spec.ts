import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { itemsInOrder, sectionsInOrder } from '../../computed-tree';

import type { ComputedContext } from '@qti-components/base';
import type { TestNavigation } from './test-navigation';
import type { QtiTest } from '../qti-test/qti-test';

/**
 * `test-navigation` builds the structure and the session-control cascade of `computedContext` from
 * the test's markup (`buildTestModel`): nested sections are listed once each, with only their own
 * item-refs, and every session-control attribute comes from the closest level that declares it.
 */

const testMarkup = html`
  <qti-test>
    <test-navigation>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="Model">
          <qti-test-part identifier="P" navigation-mode="nonlinear" submission-mode="individual">
            <qti-assessment-section identifier="OUTER" title="Outer" visible="true">
              <qti-item-session-control max-attempts="3" allow-skipping="false"></qti-item-session-control>
              <qti-assessment-item-ref identifier="I1" href="items/i1.xml"></qti-assessment-item-ref>
              <qti-assessment-section identifier="INNER" title="Inner" visible="true">
                <qti-assessment-item-ref identifier="I2" href="items/i2.xml">
                  <qti-item-session-control show-feedback="true"></qti-item-session-control>
                </qti-assessment-item-ref>
                <qti-assessment-item-ref identifier="I3" href="items/i3.xml"></qti-assessment-item-ref>
              </qti-assessment-section>
            </qti-assessment-section>
          </qti-test-part>
        </qti-assessment-test>
      </test-container>
    </test-navigation>
  </qti-test>
`;

/** OUTER holds a subsection first (I1), then a subsection between, then its own item-ref (I3). */
const interleavedMarkup = html`
  <qti-test>
    <test-navigation>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="Order">
          <qti-test-part identifier="P" navigation-mode="nonlinear" submission-mode="individual">
            <qti-assessment-section identifier="OUTER" title="Outer" visible="true">
              <qti-assessment-section identifier="A" title="A" visible="true">
                <qti-assessment-item-ref identifier="I1" href="items/i1.xml"></qti-assessment-item-ref>
              </qti-assessment-section>
              <qti-assessment-section identifier="B" title="B" visible="true">
                <qti-assessment-item-ref identifier="I2" href="items/i2.xml"></qti-assessment-item-ref>
              </qti-assessment-section>
              <qti-assessment-item-ref identifier="I3" href="items/i3.xml"></qti-assessment-item-ref>
            </qti-assessment-section>
          </qti-test-part>
        </qti-assessment-test>
      </test-container>
    </test-navigation>
  </qti-test>
`;

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

describe('test-navigation computedContext from the test model', () => {
  let host: HTMLDivElement;

  const mount = async (markup = testMarkup): Promise<ComputedContext> => {
    host = document.createElement('div');
    render(markup, host);
    document.body.append(host);
    await settle();
    return (host.querySelector('test-navigation') as TestNavigation & { computedContext: ComputedContext })
      .computedContext;
  };

  afterEach(() => host?.remove());

  it('nests sections as the test does, item-refs and subsections in document order', async () => {
    const [part] = (await mount()).testParts;
    const shape = (node: (typeof part.sections)[number]['content'][number]): unknown =>
      node.kind === 'item' ? node.identifier : { [node.identifier]: node.content.map(shape) };
    expect(part.sections.map(shape)).toEqual([{ OUTER: ['I1', { INNER: ['I2', 'I3'] }] }]);
  });

  it('numbers items in document order where a subsection comes first or between item-refs', async () => {
    const context = await mount(interleavedMarkup);
    // The items in the order the candidate takes them, numbered in that order.
    expect(itemsInOrder(context.testParts[0]).map(item => [item.identifier, item.index])).toEqual([
      ['I1', 1],
      ['I2', 2],
      ['I3', 3]
    ]);
  });

  it('keeps the titles the upgraded elements move to data-title', async () => {
    const context = await mount();
    expect(context.title).toBe('Model');
    expect(sectionsInOrder(context.testParts[0]).map(section => section.title)).toEqual(['Outer', 'Inner']);
  });

  it('inherits session control per attribute, through the enclosing sections', async () => {
    const items = itemsInOrder((await mount()).testParts[0]);
    const byId = Object.fromEntries(items.map(item => [item.identifier, item]));
    // I2 declares only show-feedback: max-attempts and allow-skipping still come from OUTER.
    expect(byId.I2.sessionControl).toMatchObject({ maxAttempts: 3, allowSkipping: false, showFeedback: true });
    // I3 declares nothing: INNER declares nothing, so it inherits from OUTER, not from the part.
    expect(byId.I3.sessionControl).toMatchObject({ maxAttempts: 3, allowSkipping: false, showFeedback: false });
  });

  it('carries all seven session-control attributes under sessionControl, not as flat fields', async () => {
    const items = itemsInOrder((await mount()).testParts[0]);
    const i2 = items.find(item => item.identifier === 'I2')!;
    // Every attribute resolved; the ones no level declares take QTI's defaults.
    expect(i2.sessionControl).toEqual({
      maxAttempts: 3,
      showFeedback: true,
      allowReview: true,
      showSolution: false,
      allowComment: false,
      allowSkipping: false,
      validateResponses: false
    });
    for (const flat of ['maxAttempts', 'showFeedback', 'showSolution', 'allowSkipping']) {
      expect(i2).not.toHaveProperty(flat);
    }
  });

  it('is derived anew on every update, so nothing survives from the previous context', async () => {
    await mount();
    const navigation = host.querySelector('test-navigation') as TestNavigation & { computedContext: ComputedContext };
    const i1 = () => itemsInOrder(navigation.computedContext.testParts[0])[0] as Record<string, unknown>;

    host.querySelector<QtiTest>('qti-test')!.itemData = [{ identifier: 'I1', note: 'first' }];
    await settle();
    expect(i1().data).toEqual({ note: 'first' });

    // The host takes its field away again: the context no longer carries it.
    host.querySelector<QtiTest>('qti-test')!.itemData = [];
    await settle();
    expect(i1().data).toEqual({});
  });
});

/** One item, fetched by the navigation mixin like any host's: its facts come from this XML. */
const fetchedItem = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="ITEM-XML" title="Fetched"
  label="L1" adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>A</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" external-scored="human"/>
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>
  <qti-item-body>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-simple-choice identifier="A">A</qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
</qti-assessment-item>`;

describe('test-navigation computedContext item facts', () => {
  let host: HTMLDivElement;

  afterEach(() => {
    host?.remove();
    vi.unstubAllGlobals();
  });

  it('reads the facts from the fetched item XML, external-scored included', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(fetchedItem, { status: 200 }))
    );
    host = document.createElement('div');
    render(
      html`
        <qti-test navigate="item">
          <test-navigation>
            <test-container>
              <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="Facts">
                <qti-test-part identifier="P" navigation-mode="nonlinear" submission-mode="individual">
                  <qti-assessment-section identifier="S" title="S" visible="true">
                    <qti-assessment-item-ref identifier="I1" href="items/i1.xml"></qti-assessment-item-ref>
                  </qti-assessment-section>
                </qti-test-part>
              </qti-assessment-test>
            </test-container>
          </test-navigation>
        </qti-test>
      `,
      host
    );
    document.body.append(host);
    const navigation = host.querySelector('test-navigation') as TestNavigation & { computedContext: ComputedContext };
    const item = () =>
      (navigation.computedContext && itemsInOrder(navigation.computedContext.testParts[0])[0]) as Record<
        string,
        unknown
      >;

    await vi.waitFor(() => expect(item()?.hasResponseProcessing).toBe(true));
    expect(item()).toMatchObject({
      identifier: 'I1',
      assessmentItemIdentifier: 'ITEM-XML',
      title: 'Fetched',
      label: 'L1',
      adaptive: false,
      timeDependent: false,
      hasCorrectResponse: true,
      hasResponseProcessing: true,
      // QTI 3 spells it `external-scored`; the connected listener read `externalScored`, never set.
      externalScored: 'human'
    });
  });
});
