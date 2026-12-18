import { afterEach, describe, expect, it, vi } from 'vitest';

import { qtiTransformTest } from '../qti-transform-test';

/**
 * A branch rule's target must be ahead in the same test part, a test part's a later test part, and
 * never inside a section merged from a section-ref the rule is outside of (QTI 3 info model
 * §2.8.3.2, §7.5). A test that breaks this is invalid, so it does not load (decided 2026-12-01,
 * roadmap 1 T8).
 */

const NS = 'xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"';
const RULE = (target: string) =>
  `<qti-branch-rule target="${target}"><qti-base-value base-type="boolean">true</qti-base-value></qti-branch-rule>`;
const test = (i2Rule: string) =>
  `<qti-assessment-test ${NS} identifier="t" title="T"><qti-test-part identifier="p" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="s" title="s" visible="true"><qti-assessment-item-ref identifier="i1" href="1.xml"/><qti-assessment-item-ref identifier="i2" href="2.xml">${i2Rule}</qti-assessment-item-ref><qti-assessment-item-ref identifier="i3" href="3.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;

describe('branch targets at load', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads a test whose branch rules jump forward', () => {
    expect(() => qtiTransformTest().parse(test(RULE('i3')))).not.toThrow();
  });

  it('refuses a test with a branch rule back to an earlier item', () => {
    expect(() => qtiTransformTest().parse(test(RULE('i1')))).toThrow(/i2.*i1.*backward/);
  });

  it('refuses it when the test is loaded by URL too', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(test(RULE('nowhere')), { status: 200 }))
    );
    await expect(qtiTransformTest().load('/pkg/test.xml')).rejects.toThrow(/nowhere.*not-found/);
  });
});
