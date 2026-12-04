import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { html, render } from 'lit';

import '@citolab/qti-components';

import type { QtiTest } from '@qti-components/test';

const navigationTest = html` <qti-test navigate="item">
  <test-navigation>
    <test-container test-url="/assets/qti-test-package/assessment.xml"></test-container>
    <test-prev id="prev-btn">Prev</test-prev>
    <test-next id="next-btn">Next</test-next>
  </test-navigation>
</qti-test>`;

const linearNavigationTest = html` <qti-test navigate="item">
  <test-navigation>
    <test-container test-url="/assets/qti-test-package/assessment-linear.xml"></test-container>
    <test-prev id="prev-btn">Prev</test-prev>
    <test-end-attempt id="end-attempt-btn">End Attempt</test-end-attempt>
    <test-next id="next-btn">Next</test-next>
  </test-navigation>
</qti-test>`;

async function expectNavTo(qtiTest: QtiTest, navItemRefId: string) {
  // Fetching and transforming the test doc can outrun poll's 1s default when
  // the whole suite is running, so allow the same 5s the button polls use.
  await expect.poll(() => qtiTest.sessionContext.navItemRefId, { timeout: 5000 }).toBe(navItemRefId);

  // wait for the item to be loaded
  await new Promise(resolve => setTimeout(resolve, 100));
}

/**
 * The active item ref only exposes its assessmentItem once the item has
 * rendered. test-end-attempt reaches the candidate's item through that
 * reference, so a click before it resolves does nothing at all.
 */
async function endAttempt(qtiTest: QtiTest, endAttemptBtn: HTMLElement) {
  const testContainer = qtiTest.querySelector('test-container');
  await expect
    .poll(() =>
      Boolean(
        testContainer?.shadowRoot?.querySelector<{ assessmentItem?: unknown } & Element>(
          `qti-assessment-item-ref[identifier="${qtiTest.sessionContext.navItemRefId}"]`
        )?.assessmentItem
      )
    )
    .toBe(true);

  endAttemptBtn.click();
}

describe('navigation-mode', () => {
  describe('Nonlinear', () => {
    let container: HTMLDivElement;
    beforeEach(async () => {
      container = document.createElement('div');
      document.body.appendChild(container);
      render(navigationTest, container);
      // Ensure we're showing the first question before proceeding
      const qtiTest = container.querySelector('qti-test');
      await expectNavTo(qtiTest, 'ITM-info_start');
    });

    afterEach(() => {
      container.remove();
    });

    test('should initially be on the first item and disable Prev button', async () => {
      expect(container.querySelector('#prev-btn')).toBeDisabled();
      expect(container.querySelector('#next-btn')).toBeEnabled();
    });

    test('should allow moving to next item and enable Prev button in nonlinear mode', async () => {
      const qtiTest = container.querySelector('qti-test');
      const nextBtn = container.querySelector<HTMLAnchorElement>('#next-btn');
      const prevBtn = container.querySelector<HTMLAnchorElement>('#prev-btn');

      // Next should be enabled
      expect(nextBtn).toBeEnabled();

      // Click next
      nextBtn.click();

      // After the next question is loaded
      await expectNavTo(qtiTest, 'ITM-text_entry');

      // In nonlinear mode, Prev should be enabled on item 2
      expect(prevBtn).toBeEnabled();
    });

    test('should allow jumping to item 3 from item 1', async () => {
      const qtiTest = container.querySelector('qti-test');

      // Manually request navigation to ITM-choice
      qtiTest.dispatchEvent(
        new CustomEvent('qc-test-navigate', {
          bubbles: true,
          composed: true,
          detail: { type: 'item', id: 'ITM-choice' }
        })
      );

      // Should be on ITM-choice because jumping is allowed in nonlinear
      await expectNavTo(qtiTest, 'ITM-choice');
    });

    test('ignores navigation-mode on a section: QTI sets it on the test part only', async () => {
      // The XSD has no navigation-mode on qti-assessment-section, so the nonlinear part decides.
      const sectionModeTest = html` <qti-test navigate="item">
        <test-navigation>
          <qti-assessment-test identifier="test-section-mode" title="Section Mode Test">
            <qti-test-part identifier="part-1" navigation-mode="nonlinear" submission-mode="individual">
              <qti-assessment-section identifier="section-1" title="Section 1" navigation-mode="linear">
                <qti-assessment-item-ref identifier="item-1" href="item-1.xml"></qti-assessment-item-ref>
                <qti-assessment-item-ref identifier="item-2" href="item-2.xml"></qti-assessment-item-ref>
                <qti-assessment-item-ref identifier="item-3" href="item-3.xml"></qti-assessment-item-ref>
              </qti-assessment-section>
            </qti-test-part>
          </qti-assessment-test>
          <test-prev id="prev-btn-section-mode">Prev</test-prev>
        </test-navigation>
      </qti-test>`;

      const sectionModeContainer = document.createElement('div');
      document.body.appendChild(sectionModeContainer);
      render(sectionModeTest, sectionModeContainer);

      const qtiTest = sectionModeContainer.querySelector('qti-test');
      const prevBtn = sectionModeContainer.querySelector('#prev-btn-section-mode');
      let errorReceived = false;
      qtiTest.addEventListener('qc-test-navigation-failed', () => {
        errorReceived = true;
      });

      await expectNavTo(qtiTest, 'item-1');

      // A jump past the next item is allowed in a nonlinear part.
      qtiTest.dispatchEvent(
        new CustomEvent('qc-test-navigate', {
          bubbles: true,
          composed: true,
          detail: { type: 'item', id: 'item-3' }
        })
      );
      await expectNavTo(qtiTest, 'item-3');
      expect(errorReceived).toBe(false);

      // ...and so is going back.
      await expect.poll(() => prevBtn, { timeout: 5000 }).toBeEnabled();

      sectionModeContainer.remove();
    });
  });

  describe('Linear', () => {
    let container: HTMLDivElement;
    beforeEach(async () => {
      container = document.createElement('div');
      document.body.appendChild(container);
      render(linearNavigationTest, container);
      // Ensure we're showing the first question before proceeding
      const qtiTest = container.querySelector('qti-test');
      await expectNavTo(qtiTest, 'ITM-info_start');
    });

    afterEach(() => {
      container.remove();
    });

    test('starts on the first item: Previous disabled, Next enabled (skipping is allowed, Next ends the attempt)', async () => {
      expect(container.querySelector('#prev-btn')).toBeDisabled();
      await expect.poll(() => container.querySelector('#next-btn'), { timeout: 5000 }).toBeEnabled();
    });

    test('should allow moving to next item but still disable Prev button', async () => {
      const qtiTest = container.querySelector('qti-test');
      const nextBtn = container.querySelector<HTMLAnchorElement>('#next-btn');
      const prevBtn = container.querySelector<HTMLAnchorElement>('#prev-btn');
      const endAttemptBtn = container.querySelector<HTMLAnchorElement>('#end-attempt-btn');

      // 1. In linear/individual mode Next ends the attempt itself; End Attempt still works first
      await endAttempt(qtiTest, endAttemptBtn);
      await expect.poll(() => nextBtn, { timeout: 5000 }).toBeEnabled();

      nextBtn.click();
      await expectNavTo(qtiTest, 'ITM-text_entry');

      expect(prevBtn).toBeDisabled();
      await expect.poll(() => nextBtn, { timeout: 5000 }).toBeEnabled();

      // answer the question
      qtiTest.updateItemVariables('ITM-text_entry', [{ identifier: 'RESPONSE', value: 'York' }]);
      await endAttempt(qtiTest, endAttemptBtn);

      expect(prevBtn).toBeDisabled();
      await expect.poll(() => nextBtn, { timeout: 5000 }).toBeEnabled();
    });

    test('should restrict jumping to item 3 from item 1 and dispatch navigation-error', async () => {
      const qtiTest = container.querySelector('qti-test');
      let errorReceived = false;
      qtiTest.addEventListener('qc-test-navigation-failed', () => {
        errorReceived = true;
      });

      // Manually request navigation to ITM-choice
      qtiTest.dispatchEvent(
        new CustomEvent('qc-test-navigate', {
          bubbles: true,
          composed: true,
          detail: { type: 'item', id: 'ITM-choice' }
        })
      );

      // Ensure it DOES NOT change from ITM-info_start
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(qtiTest.sessionContext.navItemRefId).toBe('ITM-info_start');
      expect(errorReceived).toBe(true);
    });
  });
});
