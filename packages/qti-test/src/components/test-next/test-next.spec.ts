import { expect, describe, it, beforeEach, afterEach } from 'vitest';

import '../../register';

import type { TestNext } from './test-next';
import type { ComputedContext, ItemRules, SessionControl } from '@qti-components/base';

/** QTI's defaults for `qti-item-session-control`. */
const RULES: ItemRules = {
  attemptsLeft: true,
  attemptsUsed: false,
  interactive: true,
  done: false,
  mayEndAttempt: true,
  maySubmit: true,
  maySkip: true,
  mayShowFeedback: true,
  mayBeginReview: false,
  mayBeginSolution: false,
  mayComment: false
};

const SESSION_CONTROL: SessionControl = {
  maxAttempts: 1,
  showFeedback: false,
  allowReview: true,
  showSolution: false,
  allowComment: false,
  allowSkipping: true,
  validateResponses: false
};

describe('TestNext', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
  });

  it('should be disabled when there is no computedContext', async () => {
    const el = document.createElement('test-next') as TestNext;
    container.appendChild(el);
    await el.updateComplete;

    expect(el).toBeDisabled();
  });

  it('should be enabled in nonlinear mode even if item is not completed', async () => {
    const el = document.createElement('test-next') as any;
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
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              items: [
                {
                  identifier: 'item1',
                  sessionControl: SESSION_CONTROL,
                  data: {},
                  active: true,
                  variables: [],
                  completionStatus: 'not_attempted'
                },
                {
                  identifier: 'item2',
                  sessionControl: SESSION_CONTROL,
                  data: {},
                  active: false,
                  variables: [],
                  completionStatus: 'not_attempted'
                }
              ]
            }
          ]
        }
      ]
    };

    el.computedContext = context;
    await el.updateComplete;

    expect(el).toBeEnabled();
  });

  /** A linear individual part of two items, the first current, with the rules its session has now. */
  const linearContext = (rules: Partial<ItemRules>): ComputedContext => ({
    view: 'candidate',
    identifier: 'test',
    title: 'Test',
    testParts: [
      {
        active: true,
        identifier: 'part1',
        navigationMode: 'linear',
        submissionMode: 'individual',
        sections: [
          {
            active: true,
            identifier: 'section1',
            title: 'Section 1',
            items: [
              {
                identifier: 'item1',
                sessionControl: SESSION_CONTROL,
                data: {},
                active: true,
                variables: [],
                rules: { ...RULES, ...rules }
              },
              {
                identifier: 'item2',
                sessionControl: SESSION_CONTROL,
                data: {},
                active: false,
                variables: [],
                rules: RULES
              }
            ]
          }
        ]
      }
    ]
  });

  const nextFor = async (context: ComputedContext) => {
    const el = document.createElement('test-next') as TestNext & { computedContext: ComputedContext };
    container.appendChild(el);
    el.computedContext = context;
    await el.updateComplete;
    return el;
  };

  it('linear individual: Next is enabled on an item not answered yet when skipping is allowed', async () => {
    expect(await nextFor(linearContext({ interactive: true, maySubmit: true }))).not.toBeDisabled();
  });

  it('linear individual: Next waits while the responses may not be submitted (allow-skipping="false", no answer)', async () => {
    expect(await nextFor(linearContext({ interactive: true, maySubmit: false }))).toBeDisabled();
  });

  it('linear individual: Next leaves a closed item, whatever its responses', async () => {
    expect(await nextFor(linearContext({ interactive: false, maySubmit: false, done: true }))).not.toBeDisabled();
  });

  it('should be enabled in linear mode even if not completed if submission mode is simultaneous', async () => {
    const el = document.createElement('test-next') as any;
    container.appendChild(el);

    const context: ComputedContext = {
      view: 'candidate',
      identifier: 'test',
      title: 'Test',
      testParts: [
        {
          active: true,
          identifier: 'part1',
          navigationMode: 'linear',
          submissionMode: 'simultaneous',
          sections: [
            {
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              items: [
                {
                  identifier: 'item1',
                  sessionControl: SESSION_CONTROL,
                  data: {},
                  active: true,
                  variables: [],
                  completionStatus: 'not_attempted'
                },
                {
                  identifier: 'item2',
                  sessionControl: SESSION_CONTROL,
                  data: {},
                  active: false,
                  variables: [],
                  completionStatus: 'not_attempted'
                }
              ]
            }
          ]
        }
      ]
    };

    el.computedContext = context;
    await el.updateComplete;

    expect(el).toBeEnabled();
  });

  it('should be disabled on the last item', async () => {
    const el = document.createElement('test-next') as any;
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
              active: true,
              identifier: 'section1',
              title: 'Section 1',
              items: [
                {
                  identifier: 'item1',
                  sessionControl: SESSION_CONTROL,
                  data: {},
                  active: false,
                  variables: [],
                  completionStatus: 'completed'
                },
                {
                  identifier: 'item2',
                  sessionControl: SESSION_CONTROL,
                  data: {},
                  active: true,
                  variables: [],
                  completionStatus: 'completed'
                }
              ]
            }
          ]
        }
      ]
    };

    el.computedContext = context;
    await el.updateComplete;

    expect(el).toBeDisabled();
  });
});
