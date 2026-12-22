import '@citolab/qti-components';
import { html, render } from 'lit';

import type { FeedbackEventDetail, QtiAssessmentItem, QtiFeedbackBlock } from '@qti-components/elements';

/** One item with a block, an inline and a modal feedback on FEEDBACK = 'incorrect', and a `hide` block. */
const item = html`<qti-assessment-item identifier="feedback-events">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>ChoiceA</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier">
    <qti-default-value><qti-value>empty</qti-value></qti-default-value>
  </qti-outcome-declaration>
  <qti-item-body>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-simple-choice identifier="ChoiceA">Choice A</qti-simple-choice>
      <qti-simple-choice identifier="ChoiceB">Choice B</qti-simple-choice>
    </qti-choice-interaction>
    <qti-feedback-block outcome-identifier="FEEDBACK" identifier="incorrect" show-hide="show">
      <qti-content-body>Block incorrect</qti-content-body>
    </qti-feedback-block>
    <p>
      <qti-feedback-inline outcome-identifier="FEEDBACK" identifier="incorrect" show-hide="show"
        >Inline incorrect</qti-feedback-inline
      >
    </p>
    <qti-feedback-block outcome-identifier="FEEDBACK" identifier="correct" show-hide="hide">
      Not correct
    </qti-feedback-block>
  </qti-item-body>
  <qti-response-processing>
    <qti-response-condition>
      <qti-response-if>
        <qti-match>
          <qti-variable identifier="RESPONSE"></qti-variable>
          <qti-correct identifier="RESPONSE"></qti-correct>
        </qti-match>
        <qti-set-outcome-value identifier="FEEDBACK">
          <qti-base-value base-type="identifier">correct</qti-base-value>
        </qti-set-outcome-value>
      </qti-response-if>
      <qti-response-else>
        <qti-set-outcome-value identifier="FEEDBACK">
          <qti-base-value base-type="identifier">incorrect</qti-base-value>
        </qti-set-outcome-value>
      </qti-response-else>
    </qti-response-condition>
  </qti-response-processing>
  <qti-modal-feedback outcome-identifier="FEEDBACK" identifier="incorrect" show-hide="show">
    Modal incorrect
  </qti-modal-feedback>
</qti-assessment-item>`;

describe('qc-item-feedback-show / qc-item-feedback-hidden', () => {
  let host: HTMLDivElement;
  let root: ShadowRoot;
  let shown: FeedbackEventDetail[];
  let hidden: FeedbackEventDetail[];

  /** The item sits in a shadow root, as in a test: the listeners are on the host outside it. */
  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = host.attachShadow({ mode: 'open' });
    shown = [];
    hidden = [];
    host.addEventListener('qc-item-feedback-show', e => shown.push(e.detail));
    host.addEventListener('qc-item-feedback-hidden', e => hidden.push(e.detail));
  });

  afterEach(() => host.remove());

  const setup = async () => {
    render(item, root as unknown as HTMLElement);
    const assessmentItem = root.querySelector('qti-assessment-item') as QtiAssessmentItem;
    await assessmentItem.updateComplete;
    const answer = async (choice: string) => {
      assessmentItem.updateResponseVariable('RESPONSE', choice);
      assessmentItem.processResponse();
      await Promise.all(
        [
          ...root.querySelectorAll<HTMLElement & { updateComplete: Promise<unknown> }>(
            'qti-feedback-block, qti-feedback-inline, qti-modal-feedback'
          )
        ].map(f => f.updateComplete)
      );
    };
    return {
      answer,
      block: root.querySelector<QtiFeedbackBlock>('qti-feedback-block[identifier="incorrect"]')!,
      hideBlock: root.querySelector<QtiFeedbackBlock>('qti-feedback-block[identifier="correct"]')!,
      inline: root.querySelector('qti-feedback-inline')!,
      modal: root.querySelector('qti-modal-feedback')!
    };
  };

  const dialogOf = (el: Element) => el.shadowRoot!.querySelector('dialog')!;

  it('without a listener that cancels, feedback shows as before', async () => {
    const { answer, block, inline, modal, hideBlock } = await setup();
    await answer('ChoiceB');

    expect(block.showStatus).toBe('on');
    expect(inline.showStatus).toBe('on');
    expect(modal.showStatus).toBe('on');
    expect(dialogOf(modal).open).toBe(true);
    expect(hideBlock.showStatus).toBe('on');
    expect(block.shadowRoot!.querySelector('slot')!.getAttribute('part')).toBe('feedback');

    expect(shown.map(d => [d.kind, d.identifier])).toEqual(
      expect.arrayContaining([
        ['block', 'incorrect'],
        ['inline', 'incorrect'],
        ['modal', 'incorrect'],
        ['block', 'correct']
      ])
    );
    expect(shown).toHaveLength(4);
    const blockDetail = shown.find(d => d.element === block)!;
    expect(blockDetail).toMatchObject({ outcomeIdentifier: 'FEEDBACK', item: 'feedback-events' });
  });

  it('preventDefault keeps a block, inline and modal feedback hidden, with its content in the DOM', async () => {
    host.addEventListener('qc-item-feedback-show', e => e.preventDefault());
    const { answer, block, inline, modal, hideBlock } = await setup();
    await answer('ChoiceB');

    for (const el of [block, inline, modal, hideBlock]) expect(el.showStatus, el.localName).toBe('off');
    expect(dialogOf(modal).open).toBe(false);
    expect(getComputedStyle(block.shadowRoot!.querySelector('slot')!).display).toBe('none');
    expect(getComputedStyle(inline.shadowRoot!.querySelector('slot')!).display).toBe('none');
    expect(block.querySelector('qti-content-body')!.textContent).toContain('Block incorrect');
    expect(shown).toHaveLength(4);
  });

  it('hide comes when the condition turns false, show when it turns true again', async () => {
    const { answer, block } = await setup();
    await answer('ChoiceB');
    expect(shown.filter(d => d.element === block)).toHaveLength(1);

    await answer('ChoiceA');
    expect(block.showStatus).toBe('off');
    // block, inline, modal and the `hide` block all turn off.
    expect(hidden.map(d => d.kind).sort()).toEqual(['block', 'block', 'inline', 'modal']);

    await answer('ChoiceB');
    expect(shown.filter(d => d.element === block)).toHaveLength(2);
  });

  it('a repeat attempt with the same outcome changes nothing: no hide, no second show', async () => {
    const { answer, block } = await setup();
    await answer('ChoiceB');
    await answer('ChoiceB');
    // The item publishes once per attempt, with the final values: FEEDBACK goes from 'incorrect' to
    // 'incorrect' and never passes through the reset to its default in between.
    expect(shown.filter(d => d.element === block)).toHaveLength(1);
    expect(hidden.filter(d => d.element === block)).toHaveLength(0);
    expect(block.showStatus).toBe('on');
  });

  it('hidden comes once the feedback is off, and cannot be cancelled', async () => {
    const seen: [string, boolean][] = [];
    host.addEventListener('qc-item-feedback-hidden', e => {
      e.preventDefault();
      if (e.detail.kind !== 'block' || e.detail.identifier !== 'incorrect') return;
      seen.push([(e.detail.element as QtiFeedbackBlock).showStatus, e.defaultPrevented]);
    });
    const { answer, block } = await setup();
    await answer('ChoiceB');
    await answer('ChoiceA');
    expect(seen).toEqual([['off', false]]);
    expect(block.showStatus).toBe('off');
  });

  it('closing a modal hides it, so hidden comes', async () => {
    const { answer, modal } = await setup();
    await answer('ChoiceB');
    expect(hidden).toHaveLength(0);

    modal.shadowRoot!.querySelector('button')!.click();
    expect(dialogOf(modal).open).toBe(false);
    expect(hidden.map(d => d.element)).toEqual([modal]);
  });

  it('a closed modal stays closed when the answer changes, and shows again after the next attempt', async () => {
    const { answer, modal } = await setup();
    const assessmentItem = root.querySelector('qti-assessment-item') as QtiAssessmentItem;
    const ofModal = (details: FeedbackEventDetail[]) => details.filter(d => d.element === modal).length;
    await answer('ChoiceB');
    modal.shadowRoot!.querySelector('button')!.click();

    assessmentItem.updateResponseVariable('RESPONSE', 'ChoiceA');
    await modal.updateComplete;
    expect(dialogOf(modal).open).toBe(false);
    expect([ofModal(shown), ofModal(hidden)]).toEqual([1, 1]);

    await answer('ChoiceB');
    expect(dialogOf(modal).open).toBe(true);
    expect([ofModal(shown), ofModal(hidden)]).toEqual([2, 1]);
  });

  describe('a modal opens its dialog right after response processing only, and shows inline otherwise (Q-74)', () => {
    /** The item comes back on screen with the values of an earlier attempt, as a test or `<qti-item>` restores it. */
    const restore = async () => {
      const parts = await setup();
      const assessmentItem = root.querySelector('qti-assessment-item') as QtiAssessmentItem;
      assessmentItem.variables = [
        { identifier: 'RESPONSE', type: 'response', value: 'ChoiceB' },
        { identifier: 'numAttempts', type: 'response', value: '1' },
        { identifier: 'FEEDBACK', type: 'outcome', value: 'incorrect' }
      ];
      await parts.modal.updateComplete;
      return { ...parts, assessmentItem };
    };
    const shows = (el: Element) => el.shadowRoot!.querySelector('[part="feedback"]')!.checkVisibility();
    const ofModal = (details: FeedbackEventDetail[]) => details.filter(d => d.kind === 'modal').length;

    it('restored feedback shows inline, without a dialog or a close button', async () => {
      const { modal } = await restore();
      expect(modal.showStatus).toBe('on');
      expect(modal.shadowRoot!.querySelector('dialog')).toBeNull();
      expect(modal.shadowRoot!.querySelector('button')).toBeNull();
      expect(shows(modal)).toBe(true);
      expect(modal.shadowRoot!.querySelectorAll('[part="feedback"]')).toHaveLength(1);
      expect(ofModal(shown)).toBe(1);
    });

    it('the host is asked for restored feedback too, and can take it over', async () => {
      host.addEventListener('qc-item-feedback-show', e => e.preventDefault());
      const { modal } = await restore();
      expect(modal.showStatus).toBe('off');
      expect(shows(modal)).toBe(false);
      expect(ofModal(shown)).toBe(1);
    });

    it('the next attempt opens the dialog, also with the same outcome', async () => {
      const { modal, answer } = await restore();
      await answer('ChoiceB');
      expect(dialogOf(modal).open).toBe(true);
      expect([ofModal(shown), ofModal(hidden)]).toEqual([1, 0]);
    });

    it('response processing that does not count an attempt opens the dialog', async () => {
      const { modal } = await setup();
      const assessmentItem = root.querySelector('qti-assessment-item') as QtiAssessmentItem;
      assessmentItem.updateResponseVariable('RESPONSE', 'ChoiceB');
      assessmentItem.processResponse(false);
      await modal.updateComplete;
      expect(dialogOf(modal).open).toBe(true);
    });

    it('an attempt submitted with its test part opens the dialog', async () => {
      const { modal } = await setup();
      const assessmentItem = root.querySelector('qti-assessment-item') as QtiAssessmentItem;
      // The part applies the scores it held, then reports the end of the attempt.
      assessmentItem.variables = [
        { identifier: 'numAttempts', type: 'response', value: '1' },
        { identifier: 'FEEDBACK', type: 'outcome', value: 'incorrect' }
      ];
      assessmentItem.reportAttemptEnded();
      await modal.updateComplete;
      expect(dialogOf(modal).open).toBe(true);
    });

    it('inline feedback goes when its condition turns false', async () => {
      const { modal, answer } = await restore();
      await answer('ChoiceA');
      expect(modal.showStatus).toBe('off');
      expect(shows(modal)).toBe(false);
      expect(ofModal(hidden)).toBe(1);
    });

    it('an item that leaves the page and comes back shows it inline', async () => {
      const { modal, answer } = await setup();
      const assessmentItem = root.querySelector('qti-assessment-item') as QtiAssessmentItem;
      await answer('ChoiceB');
      expect(dialogOf(modal).open).toBe(true);
      const parent = assessmentItem.parentNode!;
      assessmentItem.remove();
      parent.appendChild(assessmentItem);
      await modal.updateComplete;
      expect(modal.shadowRoot!.querySelector('dialog')).toBeNull();
      expect(shows(modal)).toBe(true);
    });
  });

  it.each(['qc-feedback-show', 'cito-feedback-show', 'qc-feedback-hide', 'cito-feedback-hide'])(
    '%s, a removed name, is not sent',
    async old => {
      let heard = 0;
      host.addEventListener(old, () => heard++);
      const { answer } = await setup();
      await answer('ChoiceB');
      await answer('ChoiceA');
      expect(heard).toBe(0);
    }
  );

  describe('feedback the host took over (it cancelled qc-item-feedback-show)', () => {
    beforeEach(() => host.addEventListener('qc-item-feedback-show', e => e.preventDefault()));
    const of = (details: FeedbackEventDetail[], el: Element) => details.filter(d => d.element === el).length;

    it('stays off; hidden comes when its condition turns false, show when it turns true again', async () => {
      const { answer, block, inline, modal } = await setup();
      await answer('ChoiceB');
      for (const el of [block, inline, modal]) expect(el.showStatus, el.localName).toBe('off');
      expect(dialogOf(modal).open).toBe(false);

      await answer('ChoiceA');
      for (const el of [block, inline, modal]) expect([of(shown, el), of(hidden, el)], el.localName).toEqual([1, 1]);

      await answer('ChoiceB');
      for (const el of [block, inline, modal]) expect([of(shown, el), of(hidden, el)], el.localName).toEqual([2, 1]);
      expect(modal.showStatus).toBe('off');
    });

    it('a repeat attempt with the same outcome changes nothing: the host still has it', async () => {
      const { answer, block } = await setup();
      await answer('ChoiceB');
      await answer('ChoiceB');
      expect([of(shown, block), of(hidden, block)]).toEqual([1, 0]);
    });

    it('hidden comes when the item is reset', async () => {
      const { answer, block } = await setup();
      await answer('ChoiceB');
      const assessmentItem = root.querySelector('qti-assessment-item') as QtiAssessmentItem;
      assessmentItem.resetResponses();
      await block.updateComplete;
      expect([of(shown, block), of(hidden, block)]).toEqual([1, 1]);
    });
  });
});
