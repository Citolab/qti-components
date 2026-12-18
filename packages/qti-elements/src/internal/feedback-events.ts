import { dispatchPublic } from '../public-events';

import type { FeedbackEventDetail } from '../public-events';

interface FeedbackElement extends Element {
  outcomeIdentifier: string;
}

/**
 * Send `qc-item-feedback-show` just before a feedback element shows, or `qc-item-feedback-hidden`
 * once it is hidden. Only the first is cancelable: this returns `false` when the host cancels it,
 * i.e. takes over.
 */
export function dispatchFeedback(
  element: FeedbackElement,
  name: 'qc-item-feedback-show' | 'qc-item-feedback-hidden',
  kind: FeedbackEventDetail['kind'],
  identifier: string
): boolean {
  const detail: FeedbackEventDetail = {
    kind,
    identifier,
    outcomeIdentifier: element.outcomeIdentifier,
    element,
    item: element.closest('qti-assessment-item')?.getAttribute('identifier') ?? ''
  };
  return dispatchPublic(element, name, detail, name === 'qc-item-feedback-show');
}
