import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AdaptiveSections } from './adaptive-sections';

import type { AssessmentResult } from '@qti-components/delivery';
import type { CatEngine } from '../types/cat-engine';

/**
 * A section that ends before its CAT engine ended it (time-up, submit, leaving it) sends the engine
 * the results it has not had (QTI 3 info model §2.8.4 step 3) through `endSection`.
 */
describe('AdaptiveSections.end', () => {
  let container: HTMLDivElement;
  let test: Element;
  let results: AssessmentResult;
  let outcomes: [string, AssessmentResult][];

  const theta = (value: string): AssessmentResult => ({
    context: {},
    testResult: {
      identifier: 'T',
      datestamp: '2026-12-10T12:00:00.000Z',
      outcomeVariables: [{ identifier: 'THETA', cardinality: 'single', baseType: 'float', value: [{ value }] }]
    }
  });

  /** Mounts a test whose adaptive section `A` is inside section `OUTER` of part `P1`, and starts `A` on item `a1`. */
  const start = async (engine: CatEngine) => {
    container.innerHTML = `
      <qti-assessment-test identifier="T">
        <qti-test-part identifier="P1" navigation-mode="linear">
          <qti-assessment-section identifier="OUTER">
            <qti-assessment-section identifier="A">
              <qti-adaptive-selection><qti-adaptive-engine-ref identifier="E" href="cat"></qti-adaptive-engine-ref></qti-adaptive-selection>
              <qti-assessment-item-ref identifier="a1"></qti-assessment-item-ref>
              <qti-assessment-item-ref identifier="a2"></qti-assessment-item-ref>
            </qti-assessment-section>
          </qti-assessment-section>
        </qti-test-part>
        <qti-test-part identifier="P2" navigation-mode="linear">
          <qti-assessment-section identifier="FIXED">
            <qti-assessment-item-ref identifier="f1"></qti-assessment-item-ref>
          </qti-assessment-section>
        </qti-test-part>
      </qti-assessment-test>`;
    test = container.querySelector('qti-assessment-test')!;
    const adaptive = new AdaptiveSections({
      engine: () => engine,
      results: () => results,
      added: () => {},
      changed: () => {},
      outcomes: (section, result) => outcomes.push([section, result])
    });
    adaptive.take(test);
    await adaptive.advance(test, null);
    return adaptive;
  };
  const a1 = () => test.querySelector('qti-assessment-item-ref[identifier="a1"]');

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    outcomes = [];
    results = {
      context: { sourcedId: 'candidate' },
      itemResult: [{ identifier: 'a1', datestamp: '2026-12-10T12:00:00.000Z', sessionStatus: 'final' }]
    };
  });

  afterEach(() => container.remove());

  it('sends the results the engine has not had to endSection, and takes its outcomes', async () => {
    const endSection = vi.fn(async () => ({ assessmentResult: theta('0.4') }));
    const adaptive = await start({ nextItems: async () => ({ itemIdentifiers: ['a1'] }), endSection });
    expect(adaptive.openSectionOf(a1())).not.toBeNull();

    await adaptive.end(test, () => true);

    expect(endSection).toHaveBeenCalledWith('A', results);
    expect(outcomes).toEqual([['A', theta('0.4')]]);
    expect(adaptive.openSectionOf(a1())).toBeNull();
    expect(adaptive.continuesAfter(a1())).toBeNull();
  });

  it('ends a section once: a second end does not call the engine again', async () => {
    const endSection = vi.fn(async () => undefined);
    const adaptive = await start({ nextItems: async () => ({ itemIdentifiers: ['a1'] }), endSection });

    await adaptive.end(test, () => true);
    await adaptive.end(test, () => true);

    expect(endSection).toHaveBeenCalledTimes(1);
  });

  it('a time-up ends the adaptive sections under its level only', async () => {
    const endSection = vi.fn(async () => undefined);
    const adaptive = await start({ nextItems: async () => ({ itemIdentifiers: ['a1'] }), endSection });

    await adaptive.endAtTimeUp(test, 'item', 'a1');
    await adaptive.endAtTimeUp(test, 'testPart', 'P2');
    await adaptive.endAtTimeUp(test, 'section', 'FIXED');
    expect(endSection).not.toHaveBeenCalled();

    await adaptive.endAtTimeUp(test, 'section', 'OUTER');
    expect(endSection).toHaveBeenCalledWith('A', results);
  });

  it('a test part or test time-up ends the adaptive sections in it', async () => {
    for (const [scope, identifier] of [
      ['testPart', 'P1'],
      ['test', 'T']
    ]) {
      const endSection = vi.fn(async () => undefined);
      const adaptive = await start({ nextItems: async () => ({ itemIdentifiers: ['a1'] }), endSection });
      await adaptive.endAtTimeUp(test, scope, identifier);
      expect(endSection, scope).toHaveBeenCalledTimes(1);
    }
  });

  it('without endSection the section just ends', async () => {
    const adaptive = await start({ nextItems: async () => ({ itemIdentifiers: ['a1'] }) });

    await adaptive.end(test, () => true);

    expect(adaptive.openSectionOf(a1())).toBeNull();
    expect(outcomes).toEqual([]);
  });

  it('a failed endSection leaves the section open, so a later end tries again', async () => {
    const endSection = vi
      .fn<NonNullable<CatEngine['endSection']>>()
      .mockRejectedValueOnce(new Error('The engine is down'))
      .mockResolvedValueOnce(undefined);
    const adaptive = await start({ nextItems: async () => ({ itemIdentifiers: ['a1'] }), endSection });

    await expect(adaptive.end(test, () => true)).rejects.toThrow('The engine is down');
    expect(adaptive.openSectionOf(a1())).not.toBeNull();

    await adaptive.end(test, () => true);
    expect(endSection).toHaveBeenCalledTimes(2);
    expect(endSection.mock.calls[1][1]).toEqual(results);
    expect(adaptive.openSectionOf(a1())).toBeNull();
  });
});
