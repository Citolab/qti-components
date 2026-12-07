import { expect, describe, it, beforeEach, afterEach, vi } from 'vitest';

import '../../register';

import type { TestEndAttempt } from './test-end-attempt';
import type { ComputedContext, SessionControl } from '@qti-components/base';

/** QTI's defaults for `qti-item-session-control`; each context below overrides what it tests. */
const SESSION_CONTROL: SessionControl = {
  maxAttempts: 1,
  showFeedback: false,
  allowReview: true,
  showSolution: false,
  allowComment: false,
  allowSkipping: true,
  validateResponses: false
};

describe('TestEndAttempt', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
  });

  it('should be disabled when allowSkipping is false and isDefault is true', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: true,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: false }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeDisabled();
  });

  it('should be enabled when allowSkipping is false and isDefault is false', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: false,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: false }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeEnabled();
  });

  it('should be disabled while the response is invalid with validate-responses', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: false,
                  isDefaultResponse: false,
                  sessionControl: { ...SESSION_CONTROL, validateResponses: true }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeDisabled();
  });

  it('allow-skipping="false" does not refuse an invalid response that is not the default', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: false,
                  isDefaultResponse: false,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: false }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).not.toBeDisabled();
  });

  it('should be enabled when allowSkipping is true even if isDefault is true', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: true,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: true }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeEnabled();
  });

  it('should be disabled when non-adaptive item has numAttempts >= maxAttempts', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: false,
                  adaptive: false,
                  numAttempts: 1,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: true, maxAttempts: 1 }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeDisabled();
  });

  it('should default maxAttempts to 1 for non-adaptive items when not set', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: false,
                  adaptive: false,
                  numAttempts: 1,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: true }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeDisabled();
  });

  it('should be enabled when non-adaptive item has numAttempts < maxAttempts', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: false,
                  adaptive: false,
                  numAttempts: 1,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: true, maxAttempts: 3 }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeEnabled();
  });

  it('should not disable for adaptive items even when numAttempts >= maxAttempts', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: false,
                  adaptive: true,
                  numAttempts: 3,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: true, maxAttempts: 1 }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeEnabled();
  });

  it('should be disabled for an adaptive item once it is completed', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: false,
                  adaptive: true,
                  completionStatus: 'completed',
                  numAttempts: 2,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: true, maxAttempts: 1 }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeDisabled();
  });

  it('should not disable when maxAttempts is 0 (unlimited)', async () => {
    const el = document.createElement('test-end-attempt') as TestEndAttempt;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'nonlinear',
          submissionMode: 'individual',
          sections: [
            {
              kind: 'section',
              visible: true,
              completed: false,
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              content: [
                {
                  kind: 'item',
                  instance: 'item1',
                  index: null,
                  categories: [],
                  data: {},
                  identifier: 'item1',
                  active: true,
                  valid: true,
                  isDefaultResponse: false,
                  adaptive: false,
                  numAttempts: 5,
                  sessionControl: { ...SESSION_CONTROL, allowSkipping: true, maxAttempts: 0 }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    (el as any).computedContext = context;
    await el.updateComplete;

    expect(el).toBeEnabled();
  });

  describe('for an item of its own', () => {
    /** ITEM-1 can still be checked; ITEM-2 has used its one attempt. `active` is on screen (ITEM-1 by default). */
    const context = (active = 'ITEM-1'): ComputedContext =>
      ({
        view: 'candidate',
        identifier: 'test',
        title: 'Test',
        testParts: [
          {
            active: true,
            identifier: 'part1',
            sections: [
              {
                kind: 'section',
                visible: true,
                completed: false,
                title: '',
                active: true,
                identifier: 'section1',
                content: [
                  {
                    kind: 'item',
                    instance: 'ITEM-1',
                    index: null,
                    categories: [],
                    data: {},
                    identifier: 'ITEM-1',
                    active: active === 'ITEM-1',
                    adaptive: false,
                    numAttempts: 0,
                    sessionControl: { ...SESSION_CONTROL, maxAttempts: 1 }
                  },
                  {
                    kind: 'item',
                    instance: 'ITEM-2',
                    index: null,
                    categories: [],
                    data: {},
                    identifier: 'ITEM-2',
                    active: active === 'ITEM-2',
                    adaptive: false,
                    numAttempts: 1,
                    sessionControl: { ...SESSION_CONTROL, maxAttempts: 1 }
                  }
                ]
              }
            ]
          }
        ]
      }) as any;

    it('is disabled by the item-ref it sits in, not by the active item', async () => {
      const ref = document.createElement('qti-assessment-item-ref');
      ref.setAttribute('identifier', 'ITEM-2');
      container.appendChild(ref);
      const el = document.createElement('test-end-attempt') as TestEndAttempt;
      ref.appendChild(el);

      (el as any).computedContext = context();
      await el.updateComplete;

      expect(el).toBeDisabled();
    });

    it('looks out through a shadow root for its item-ref', async () => {
      const ref = document.createElement('qti-assessment-item-ref');
      ref.setAttribute('identifier', 'ITEM-2');
      container.appendChild(ref);
      const inner = document.createElement('div');
      ref.appendChild(inner);
      const el = document.createElement('test-end-attempt') as TestEndAttempt;
      inner.attachShadow({ mode: 'open' }).appendChild(el);

      (el as any).computedContext = context();
      await el.updateComplete;

      expect(el).toBeDisabled();
    });

    it('is enabled when its item can still be checked, even when the active one cannot', async () => {
      const ref = document.createElement('qti-assessment-item-ref');
      ref.setAttribute('identifier', 'ITEM-1');
      container.appendChild(ref);
      const el = document.createElement('test-end-attempt') as TestEndAttempt;
      ref.appendChild(el);

      // ITEM-2 is on screen; this control's own item, ITEM-1, can still be checked.
      (el as any).computedContext = context('ITEM-2');
      await el.updateComplete;

      expect(el).toBeEnabled();
    });

    it('follows the item attribute over the item-ref it sits in', async () => {
      const ref = document.createElement('qti-assessment-item-ref');
      ref.setAttribute('identifier', 'ITEM-1');
      container.appendChild(ref);
      const el = document.createElement('test-end-attempt') as TestEndAttempt;
      el.setAttribute('item', 'ITEM-2');
      ref.appendChild(el);

      (el as any).computedContext = context();
      await el.updateComplete;

      expect(el).toBeDisabled();
    });

    it('standalone, follows the active item', async () => {
      const el = document.createElement('test-end-attempt') as TestEndAttempt;
      container.appendChild(el);

      (el as any).computedContext = context();
      await el.updateComplete;

      expect(el).toBeEnabled();
    });
  });

  it('still honours require-answer, and warns once that session control replaces it', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const el = document.createElement('test-end-attempt') as TestEndAttempt;
      el.setAttribute('require-answer', '');
      container.appendChild(el);
      await el.updateComplete;
      el.requireAnswer = false;
      await el.updateComplete;
      el.requireAnswer = true;
      await el.updateComplete;

      const about = warn.mock.calls.filter(call => String(call[0]).includes('require-answer'));
      expect(about).toHaveLength(1);
      expect(String(about[0][0])).toContain('allow-skipping');
    } finally {
      warn.mockRestore();
    }
  });
});
