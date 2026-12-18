import { property } from 'lit/decorators.js';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import { listenPublic } from '../public-events';

import type { PropertyValues } from 'lit';
import type { View } from '@qti-components/base';
import type { QtiAssessmentItemRef } from '../components/qti-assessment-item-ref/qti-assessment-item-ref';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { TestBaseInterface } from './test-base';

type Constructor<T = {}> = abstract new (...args: any[]) => T;

declare class TestViewInterface {
  view: View;
  updateAssessmentItemView(assessmentItem: QtiAssessmentItem, view: View): void;
}

export const TestViewMixin = <T extends Constructor<TestBaseInterface>>(superClass: T) => {
  abstract class TestViewClass extends superClass implements TestViewInterface {
    /**
     * Who looks at the test: `candidate` (the default), `scorer`, `tutor`, … It shows the
     * matching `[view]` content and feedback, and reaches plugins as `computedContext.view`. An
     * input, as on `qti-item`: never stored in `state`, and the `qc-test-switch-view` request sets
     * it. Not reflected: `[view]` in the test stylesheet marks content, and a `view` attribute
     * written onto the host would read as one.
     *
     * The internal `sessionContext.view` follows it and is never read back.
     */
    @property({ type: String }) view: View = 'candidate';

    constructor(...args: any[]) {
      super(...args);
      this[SESSION_CONTEXT] = { ...this[SESSION_CONTEXT], view: this.view };

      listenPublic(this, 'qc-test-switch-view', e => {
        this.view = e.detail;
      });
      listenPublic(this, 'qc-test-loaded', () => {
        this._updateElementView();
      });
      this.addEventListener('qti-assessment-item-connected', (e: CustomEvent) => {
        this._updateElementView();
        this.updateAssessmentItemView(e.detail as QtiAssessmentItem, this.view);
      });
    }

    willUpdate(changedProperties: PropertyValues) {
      // Before the base, so everything this update derives from the session context sees the view.
      if (this[SESSION_CONTEXT].view !== this.view) {
        this[SESSION_CONTEXT] = { ...this[SESSION_CONTEXT], view: this.view };
      }
      super.willUpdate(changedProperties);
      if (changedProperties.has(SESSION_CONTEXT) || changedProperties.has('view')) {
        this._updateElementView();
      }
    }

    // Method to handle view updates for elements based on the current context view
    private _updateElementView() {
      if (this._testElement) {
        const viewElements = Array.from(this._testElement.querySelectorAll('[view]'));

        viewElements.forEach((element: HTMLElement) => {
          // A declaration's `view` says who may read its value, not who may see it: it never shows.
          const isDeclaration =
            element.localName === 'qti-outcome-declaration' || element.localName === 'qti-response-declaration';
          element.classList.toggle('show', !isDeclaration && element.getAttribute('view') === this.view);
        });

        const assessmentItemRef = this._testElement.querySelector<QtiAssessmentItemRef>(
          `qti-assessment-item-ref[identifier="${this[SESSION_CONTEXT].navItemRefId}"]`
        );
        const assessmentItem = assessmentItemRef?.assessmentItem;

        if (assessmentItem) this.updateAssessmentItemView(assessmentItem, this.view);
      }
    }

    /** Extension point for packages that add view-dependent assessment presentation. */
    public updateAssessmentItemView(_assessmentItem: QtiAssessmentItem, _view: View): void {}
  }

  return TestViewClass as Constructor<TestViewInterface> & T;
};
