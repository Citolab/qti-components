import '@citolab/qti-components';
import { getByTestId, userEvent } from 'storybook/test';
import { html, render } from 'lit';

import { Interaction } from '@qti-components/base';

import { ChoicesMixin } from './choices.mixin';

import type { LitElement } from 'lit';
import type { Choice } from './choices.mixin';

class TestElement extends ChoicesMixin(Interaction, 'qti-simple-choice') {
  render() {
    return html`<slot></slot> `;
  }
}
customElements.define('test-element', TestElement);

describe('ChoicesMixin', () => {
  beforeEach(async () => {
    document.getElementsByTagName('html')[0].innerHTML = '';
  }); // MANDATORY

  let element: TestElement;

  /*
   * min-choices: 0 (unlimited)
   * max-choices: 1
   */
  describe('default', () => {
    beforeEach(async () => {
      render(
        html`
          <test-element>
            <qti-simple-choice identifier="A" data-testid="A">Option A</qti-simple-choice>
            <qti-simple-choice identifier="B" data-testid="B">Option B</qti-simple-choice>
            <qti-simple-choice identifier="C" data-testid="C">Option C</qti-simple-choice>
            <qti-simple-choice identifier="D" data-testid="D">Option D</qti-simple-choice>
          </test-element>
        `,
        document.body
      );
      element = document.querySelector('test-element') as TestElement;
      await element.updateComplete;
    });

    it('should have role attribute set to "radio" for the first child element', async () => {
      const choiceA = getByTestId(document.body, 'A') as Choice;

      expect(choiceA.internals.role).toBe('radio');
      expect(element.validate()).toBeTruthy();
      await userEvent.click(element.children[0]);
      expect(element.validate()).toBeTruthy();
    });
  });

  describe('readonly', () => {
    beforeEach(async () => {
      render(
        html`
          <test-element readonly>
            <qti-simple-choice identifier="A" data-testid="A">Option A</qti-simple-choice>
            <qti-simple-choice identifier="B" data-testid="B">Option B</qti-simple-choice>
          </test-element>
        `,
        document.body
      );
      element = document.querySelector('test-element') as TestElement;
      await element.updateComplete;
    });

    it('should propagate readonly to choices and prevent selection', async () => {
      const choiceA = getByTestId(document.body, 'A') as Choice;

      expect(choiceA.readonly).toBe(true);
      await userEvent.click(choiceA);
      expect(choiceA.internals.states.has('checked')).toBe(false);
    });
  });

  describe('disabled before the first update', () => {
    it('passes disabled on to its choices when set after connect, before the first render', async () => {
      // A resumed item whose attempts are used: the item context disables the interaction after it
      // connected, before it first rendered.
      render(
        html`
          <test-element>
            <qti-simple-choice identifier="A" data-testid="A">Option A</qti-simple-choice>
            <qti-simple-choice identifier="B" data-testid="B">Option B</qti-simple-choice>
          </test-element>
        `,
        document.body
      );
      element = document.querySelector('test-element') as TestElement;
      element.disabled = true;
      await element.updateComplete;
      const choiceA = getByTestId(document.body, 'A') as Choice;
      await (choiceA as unknown as LitElement).updateComplete;

      expect(choiceA.disabled).toBe(true);
      expect(choiceA.internals.states.has('disabled')).toBe(true);
      expect(choiceA.tabIndex).toBe(-1);
      await userEvent.click(choiceA);
      expect(element.response).toBe('');
    });

    it('keeps a choice authored disabled in an enabled interaction', async () => {
      render(
        html`
          <test-element>
            <qti-simple-choice identifier="A" data-testid="A" aria-disabled="true">Option A</qti-simple-choice>
            <qti-simple-choice identifier="B" data-testid="B">Option B</qti-simple-choice>
          </test-element>
        `,
        document.body
      );
      element = document.querySelector('test-element') as TestElement;
      await element.updateComplete;
      const choiceA = getByTestId(document.body, 'A') as Choice;
      await (choiceA as unknown as LitElement).updateComplete;

      expect(choiceA.disabled).toBe(true);
      expect(choiceA.internals.states.has('disabled')).toBe(true);
    });
  });

  describe('min-choices = 1', () => {
    beforeEach(async () => {
      render(
        html`
          <test-element max-choices="1">
            <qti-simple-choice identifier="A" data-testid="A">Option A</qti-simple-choice>
            <qti-simple-choice identifier="B" data-testid="B">Option B</qti-simple-choice>
            <qti-simple-choice identifier="C" data-testid="C">Option C</qti-simple-choice>
            <qti-simple-choice identifier="D" data-testid="D">Option D</qti-simple-choice>
          </test-element>
        `,
        document.body
      );
      element = document.querySelector('test-element') as TestElement;
      await element.updateComplete;
    });

    it('should have role attribute set to "radio" for the first child element', async () => {
      const choiceA = getByTestId(document.body, 'A') as Choice;
      const choiceB = getByTestId(document.body, 'B') as Choice;

      expect(choiceA.internals.role).toBe('radio');

      await userEvent.click(choiceA);

      expect(choiceA.internals.states.has('checked')).toBe(true);
      expect(choiceA.internals.ariaChecked).toBe('true');

      await userEvent.click(choiceB);
      expect(choiceB.internals.states.has('checked')).toBe(true);
      expect(choiceB.internals.ariaChecked).toBe('true');
    });
  });

  describe('min-choices = 1, max-choices = 2', () => {
    beforeEach(async () => {
      render(
        html`
          <test-element min-choices="1" max-choices="2">
            <qti-simple-choice identifier="A" data-testid="A">Option A</qti-simple-choice>
            <qti-simple-choice identifier="B" data-testid="B">Option B</qti-simple-choice>
            <qti-simple-choice identifier="C" data-testid="C">Option C</qti-simple-choice>
            <qti-simple-choice identifier="D" data-testid="D">Option D</qti-simple-choice>
          </test-element>
        `,
        document.body
      );
      element = document.querySelector('test-element') as TestElement;
      await element.updateComplete;
    });

    it('should have role attribute set to "checkbox" for the first child element', async () => {
      const choiceA = getByTestId(document.body, 'A') as Choice;
      const choiceB = getByTestId(document.body, 'B') as Choice;

      expect(choiceA.internals.role).toBe('checkbox');
      // expect(element.children[0].getAttribute('role')).toBe('checkbox');
      expect(element.validate()).toBeFalsy();
      await userEvent.click(element.children[0]);
      expect(choiceA.internals.states.has('checked')).toBe(true);
      expect(choiceA.internals.ariaChecked).toBe('true');
      await userEvent.click(element.children[1]);
      expect(choiceB.internals.states.has('checked')).toBe(true);
      expect(choiceB.internals.ariaChecked).toBe('true');
    });

    it('should deselect one choice without clearing the other selections', async () => {
      const choiceA = getByTestId(document.body, 'A') as Choice;
      const choiceB = getByTestId(document.body, 'B') as Choice;
      const choiceC = getByTestId(document.body, 'C') as Choice;

      await userEvent.click(choiceA);
      await userEvent.click(choiceB);
      await userEvent.click(choiceC);
      await userEvent.click(choiceC);

      expect(choiceA.internals.states.has('checked')).toBe(true);
      expect(choiceB.internals.states.has('checked')).toBe(true);
      expect(choiceC.internals.states.has('checked')).toBe(false);
      expect(element.response).toEqual(['A', 'B']);
    });
  });
});
