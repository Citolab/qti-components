import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import { stateFromContexts } from '../../state-from-contexts';
import { itemsInOrder } from '../../computed-tree';

import type { ComputedContext, ComputedItem } from '@qti-components/base';
import type { QtiTest } from '../qti-test/qti-test';
import type { QtiAssessmentItemRef } from '../qti-assessment-item-ref/qti-assessment-item-ref';
import type { TestEndAttempt } from '../test-end-attempt/test-end-attempt';
import type { QtiTestState } from '../../types/qti-test-state';

/**
 * `allow-comment` is carried, not rendered (decided 2026-11-27, roadmap 1 T3c): a host or plugin
 * sends `qc-test-update-comment`; `test-navigation` sets the comment when the item's session allows
 * it (`rules.mayComment`: `allow-comment`, while interacting), and it is kept in the item's state, in
 * `computedContext` and in `QtiTestState`.
 */

const testMarkup = (allowComment: boolean) => html`
  <qti-test>
    <test-navigation>
      <test-end-attempt id="end-1" item="ITEM-1">Nakijken</test-end-attempt>
      <span id="plugin"></span>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Comments">
          <qti-test-part identifier="P1" navigation-mode="nonlinear" submission-mode="individual">
            <qti-assessment-section identifier="S1" title="S1" visible="true">
              <qti-item-session-control allow-comment=${allowComment ? 'true' : 'false'}></qti-item-session-control>
              <qti-assessment-item-ref identifier="ITEM-1" href="items/item-1.xml"></qti-assessment-item-ref>
            </qti-assessment-section>
          </qti-test-part>
        </qti-assessment-test>
      </test-container>
    </test-navigation>
  </qti-test>
`;

const itemDoc = (): DocumentFragment =>
  document.createRange().createContextualFragment(`
    <qti-assessment-item identifier="Q-1" title="Q-1" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"></qti-response-declaration>
      <qti-item-body>
        <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
          <qti-simple-choice identifier="A">A</qti-simple-choice>
        </qti-choice-interaction>
      </qti-item-body>
    </qti-assessment-item>
  `);

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

describe('test-navigation carries the candidate comment', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;

  const computed = (): ComputedItem =>
    itemsInOrder(
      (host.querySelector('test-navigation') as unknown as { computedContext: ComputedContext }).computedContext
        .testParts[0]
    )[0];
  const comment = async (value: string | null) => {
    host.querySelector('#plugin')!.dispatchEvent(
      new CustomEvent('qc-test-update-comment', {
        bubbles: true,
        composed: true,
        detail: { itemId: 'ITEM-1', comment: value }
      })
    );
    await settle();
  };

  const mount = async (allowComment: boolean, state?: QtiTestState) => {
    host = document.createElement('div');
    render(testMarkup(allowComment), host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    if (state) qtiTest.state = state;
    document.body.append(host);
    await settle();
    qtiTest.querySelector<QtiAssessmentItemRef>('qti-assessment-item-ref')!.xmlDoc = itemDoc();
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: 'P1',
      navSectionId: 'S1',
      navItemRefId: 'ITEM-1'
    };
    await settle();
  };

  afterEach(() => {
    host?.remove();
    vi.restoreAllMocks();
  });

  it('sets the comment with allow-comment, in computedContext and in the state; null clears it', async () => {
    await mount(true);
    expect(computed().rules?.mayComment).toBe(true);

    await comment('The picture does not load.');
    expect(computed().comment).toBe('The picture does not load.');
    expect(qtiTest.state.test.items.find(item => item.identifier === 'ITEM-1')?.comment).toBe(
      'The picture does not load.'
    );

    await comment(null);
    expect(computed().comment).toBeUndefined();
    expect(qtiTest.state.test.items.find(item => item.identifier === 'ITEM-1')).not.toHaveProperty('comment');
  });

  it('refuses a comment without allow-comment', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount(false);

    await comment('Hello');

    expect(computed().comment).toBeUndefined();
    expect(warn).toHaveBeenCalled();
  });

  it('refuses a comment once the item is closed', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount(true);
    host.querySelector<TestEndAttempt>('#end-1')!.click();
    await settle();
    expect(computed().lifecycle).toBe('closed');

    await comment('Too late');

    expect(computed().comment).toBeUndefined();
  });

  it('restores a stored comment', async () => {
    await mount(true, {
      version: 1,
      test: { items: [{ identifier: 'ITEM-1', variables: [], comment: 'Stored' }], outcomes: [] },
      session: { navItemRefId: 'ITEM-1' }
    });

    expect(computed().comment).toBe('Stored');
  });

  it('keeps a 9.x context comment through stateFromContexts', () => {
    expect(stateFromContexts({ items: [{ identifier: 'ITEM-1', variables: [], comment: 'Old' }] }).test.items).toEqual([
      { identifier: 'ITEM-1', variables: [], comment: 'Old' }
    ]);
  });
});
