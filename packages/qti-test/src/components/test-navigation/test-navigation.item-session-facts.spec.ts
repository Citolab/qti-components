import '@citolab/qti-components';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { itemsInOrder } from '../../computed-tree';

import type { ComputedContext, ComputedItem } from '@qti-components/base';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiTestState } from '../../types/qti-test-state';
import type { QtiTest } from '../qti-test/qti-test';

/**
 * What a formative or summative host needs of each item and would otherwise keep itself
 * (`plans/api-extension-kennisnet-wikiwijs.md`): `changed` (the answer changed since the last ended
 * attempt) and `graded` (an externally scored item got its score) are kept per item and saved in
 * `state`; `externalScored` and `completionStatus` come from the item. The items are really loaded:
 * `external-scored` is read from the item's XML as it is fetched.
 */

const NS = 'xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"';

/** A choice scored by match_correct: A is right. */
const CHOICE = `<qti-assessment-item ${NS} identifier="Q-CHOICE" title="Choice" adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>A</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float">
    <qti-default-value><qti-value>0</qti-value></qti-default-value>
  </qti-outcome-declaration>
  <qti-item-body>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-simple-choice identifier="A">A</qti-simple-choice>
      <qti-simple-choice identifier="B">B</qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>
</qti-assessment-item>`;

/** An item a person scores: no response processing, SCORE starts at 0. */
const OPEN = CHOICE.replace('Q-CHOICE', 'Q-OPEN')
  .replace('<qti-outcome-declaration', '<qti-outcome-declaration external-scored="human"')
  .replace(/<qti-response-processing[^>]*>/, '');

const urls: string[] = [];
const file = (xml: string) => {
  const url = URL.createObjectURL(new Blob([xml], { type: 'text/xml' }));
  urls.push(url);
  return url;
};

const testUrl = ({ submission = 'individual', navigation = 'nonlinear', maxAttempts = 0 } = {}) =>
  file(`<qti-assessment-test ${NS} identifier="T1" title="Facts">
    <qti-test-part identifier="P1" navigation-mode="${navigation}" submission-mode="${submission}">
      <qti-item-session-control max-attempts="${maxAttempts}"/>
      <qti-assessment-section identifier="S1" title="S1" visible="true">
        <qti-assessment-item-ref identifier="CHOICE" href="${file(CHOICE)}"/>
        <qti-assessment-item-ref identifier="OPEN" href="${file(OPEN)}"/>
        <qti-assessment-item-ref identifier="LAST" href="${file(CHOICE)}"/>
      </qti-assessment-section>
    </qti-test-part>
  </qti-assessment-test>`);

describe('what computedContext says of each item session', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;

  const computed = (id: string): ComputedItem =>
    (host.querySelector('test-navigation') as unknown as { computedContext: ComputedContext }).computedContext.testParts
      .flatMap(itemsInOrder)
      .find(item => item.instance === id)!;
  const saved = (id: string) => qtiTest.state.test.items.find(item => item.identifier === id)!;
  const item = (id: string) => qtiTest.item(id) as unknown as QtiAssessmentItem;

  const onScreen = async (id: string) => {
    await vi.waitFor(() => {
      expect(qtiTest.state.session.navItemRefId).toBe(id);
      expect(item(id)?.querySelector('qti-simple-choice')).toBeTruthy();
      expect(computed(id).externalScored).not.toBeUndefined();
    });
  };
  const open = async (id: string) => {
    qtiTest.navigateTo('item', id);
    await onScreen(id);
  };
  const answer = async (id: string, choice: string) => {
    item(id).querySelector<HTMLElement>(`qti-simple-choice[identifier="${choice}"]`)!.click();
    await vi.waitFor(() => expect(item(id).variables.find(v => v.identifier === 'RESPONSE')?.value).toBe(choice));
  };
  const check = async (id: string) => {
    const before = computed(id).numAttempts ?? 0;
    host.querySelector<HTMLElement>('test-end-attempt')!.click();
    await vi.waitFor(() => expect(computed(id).numAttempts).toBe(before + 1));
  };
  const mount = async (src: string, state?: QtiTestState) => {
    host?.remove();
    host = document.createElement('div');
    host.innerHTML =
      '<qti-test navigate="item"><test-navigation><test-container></test-container><test-end-attempt></test-end-attempt><test-next></test-next></test-navigation></qti-test>';
    qtiTest = host.querySelector('qti-test') as QtiTest;
    if (state) qtiTest.state = JSON.parse(JSON.stringify(state)) as QtiTestState;
    qtiTest.src = src;
    document.body.append(host);
    await onScreen(state?.session.navItemRefId ?? 'CHOICE');
  };

  afterEach(() => {
    host?.remove();
    urls.splice(0).forEach(url => URL.revokeObjectURL(url));
  });

  describe('changed', () => {
    it('is on once the answer changes, off when an attempt ends, and on again after the next change', async () => {
      await mount(testUrl());
      expect(computed('CHOICE').changed).toBe(false);
      await answer('CHOICE', 'B');
      await vi.waitFor(() => expect(computed('CHOICE').changed).toBe(true));
      await check('CHOICE');
      expect(computed('CHOICE').changed).toBe(false);
      await answer('CHOICE', 'A');
      await vi.waitFor(() => expect(computed('CHOICE').changed).toBe(true));
      expect(computed('CHOICE').numAttempts).toBe(1);
      expect(computed('LAST').changed).toBe(false);
    });

    it('stays on when the candidate puts the checked answer back', async () => {
      await mount(testUrl());
      await answer('CHOICE', 'B');
      await check('CHOICE');
      await answer('CHOICE', 'A');
      await answer('CHOICE', 'B');
      await vi.waitFor(() => expect(computed('CHOICE').changed).toBe(true));
    });

    it('is saved in the state and restored, also while the item is not on screen', async () => {
      const src = testUrl();
      await mount(src);
      await answer('CHOICE', 'B');
      await check('CHOICE');
      expect(saved('CHOICE')).not.toHaveProperty('changed');
      await answer('CHOICE', 'A');
      await open('LAST');
      const state = qtiTest.state;
      expect(state.test.items.find(i => i.identifier === 'CHOICE')?.changed).toBe(true);
      await mount(src, state);
      expect(computed('CHOICE').changed).toBe(true);
      expect(computed('LAST').changed).toBe(false);
    });

    it('makes Next in a linear part score the changed answer, also after a restore', async () => {
      const src = testUrl({ navigation: 'linear' });
      await mount(src);
      await answer('CHOICE', 'B');
      await check('CHOICE');
      await answer('CHOICE', 'A');
      await mount(src, qtiTest.state);
      host.querySelector<HTMLElement>('test-next')!.click();
      await onScreen('OPEN');
      expect(computed('CHOICE').score).toBe(1);
      expect(computed('CHOICE').numAttempts).toBe(2);
    });

    it('is off after a simultaneous part is handed in, and stays on in an individual part that is submitted', async () => {
      await mount(testUrl({ submission: 'simultaneous', maxAttempts: 1 }));
      await answer('CHOICE', 'A');
      await vi.waitFor(() => expect(computed('CHOICE').changed).toBe(true));
      qtiTest.submit();
      await vi.waitFor(() => expect(computed('CHOICE').numAttempts).toBe(1));
      expect(computed('CHOICE').changed).toBe(false);

      await mount(testUrl());
      await answer('CHOICE', 'A');
      qtiTest.submit();
      await vi.waitFor(() => expect(computed('CHOICE').done).toBe(true));
      expect(computed('CHOICE').changed).toBe(true);
    });

    it('is cleared by a state without it', async () => {
      await mount(testUrl());
      const fresh = qtiTest.state;
      await answer('CHOICE', 'B');
      await vi.waitFor(() => expect(computed('CHOICE').changed).toBe(true));
      qtiTest.state = fresh;
      await vi.waitFor(() => expect(computed('CHOICE').changed).toBe(false));
    });
  });

  describe('graded', () => {
    it('is unset for an item that scores itself, false for one still to grade, true once its SCORE is set', async () => {
      await mount(testUrl());
      expect(computed('CHOICE').graded).toBeUndefined();
      await open('OPEN');
      expect(computed('OPEN').graded).toBe(false);
      await answer('OPEN', 'A');
      await check('OPEN');
      expect(computed('OPEN').graded).toBe(false);
      // A 0 is a grade too: SCORE alone could not tell.
      qtiTest.setOutcomes([{ identifier: 'SCORE', value: '0' }], 'OPEN');
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(true));
    });

    it('is on when the score is set on the item itself, not for another outcome, off when the score is cleared', async () => {
      await mount(testUrl());
      await open('OPEN');
      item('OPEN').setOutcomes([{ identifier: 'completionStatus', value: 'completed' }]);
      await vi.waitFor(() => expect(computed('OPEN').completionStatus).toBe('completed'));
      expect(computed('OPEN').graded).toBe(false);
      item('OPEN').setOutcomes([{ identifier: 'SCORE', value: '1' }]);
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(true));
      item('OPEN').setOutcomes([{ identifier: 'SCORE', value: null }]);
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(false));
    });

    it('stays unset on an item that scores itself when a host sets its score', async () => {
      await mount(testUrl());
      qtiTest.setOutcomes([{ identifier: 'SCORE', value: '1' }], 'CHOICE');
      await vi.waitFor(() => expect(computed('CHOICE').score).toBe(1));
      expect(computed('CHOICE').graded).toBeUndefined();
    });

    it('goes off when the answer changes and when a new attempt ends', async () => {
      await mount(testUrl());
      await open('OPEN');
      await answer('OPEN', 'A');
      await check('OPEN');
      qtiTest.setOutcomes([{ identifier: 'SCORE', value: '1' }], 'OPEN');
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(true));
      await answer('OPEN', 'B');
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(false));
      qtiTest.setOutcomes([{ identifier: 'SCORE', value: '1' }], 'OPEN');
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(true));
      await check('OPEN');
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(false));
    });

    it('is saved in the state: after a restore the test still knows what is graded and what is not', async () => {
      const src = testUrl();
      await mount(src);
      await open('OPEN');
      await open('LAST');
      const ungraded = qtiTest.state;
      // Not on screen: the score goes to the test's state.
      qtiTest.setOutcomes([{ identifier: 'SCORE', value: '1' }], 'OPEN');
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(true));
      const graded = qtiTest.state;

      await mount(src, ungraded);
      // The item has not been fetched again, so its `external-scored` is not known yet.
      expect(computed('OPEN').externalScored).toBeUndefined();
      expect(computed('OPEN').graded).toBe(false);
      await mount(src, graded);
      expect(computed('OPEN').graded).toBe(true);
      expect(computed('OPEN').score).toBe(1);
    });

    it('can be set after a simultaneous part was handed in', async () => {
      await mount(testUrl({ submission: 'simultaneous', maxAttempts: 1 }));
      await open('OPEN');
      await answer('OPEN', 'A');
      qtiTest.submit();
      await vi.waitFor(() => expect(computed('OPEN').numAttempts).toBe(1));
      expect(computed('OPEN').graded).toBe(false);
      qtiTest.setOutcomes([{ identifier: 'SCORE', value: '1' }], 'OPEN');
      await vi.waitFor(() => expect(computed('OPEN').graded).toBe(true));
    });
  });

  it('externalScored says who scores the item, once it is fetched', async () => {
    await mount(testUrl());
    expect(computed('CHOICE').externalScored).toBeNull();
    expect(computed('OPEN').externalScored).toBeUndefined();
    await open('OPEN');
    expect(computed('OPEN').externalScored).toBe('human');
  });

  it('completionStatus is not_attempted until the candidate opens the item, also after a restore', async () => {
    const src = testUrl();
    await mount(src);
    await open('OPEN');
    const reached = () => ['CHOICE', 'OPEN', 'LAST'].filter(id => computed(id).completionStatus !== 'not_attempted');
    await vi.waitFor(() => expect(reached()).toEqual(['CHOICE', 'OPEN']));
    await mount(src, qtiTest.state);
    expect(reached()).toEqual(['CHOICE', 'OPEN']);
  });
});
