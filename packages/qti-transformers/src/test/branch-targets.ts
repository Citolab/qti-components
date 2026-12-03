import { buildTestModel, sequencingErrors } from '@qti-components/delivery';

import type { XmlElement } from '@qti-components/delivery';

/**
 * Throws when a branch rule's target is one QTI forbids (info model §2.8.3.2, §7.5): the test is
 * invalid and does not load (decided 2026-12-01, roadmap 1 T8). Run on the test as authored, with
 * its section-refs merged and before selection and ordering; a target that selection or ordering
 * leaves nowhere ahead is not an authoring error and is only warned about at runtime.
 */
export function assertBranchTargets(root: XMLDocument): void {
  const test = root.documentElement;
  if (test?.localName !== 'qti-assessment-test') return;
  const errors = sequencingErrors(buildTestModel(test as unknown as XmlElement));
  if (errors.length === 0) return;
  const lines = errors.map(
    ({ level, owner, target, reason }) => `qti-branch-rule of ${level} "${owner}" → "${target}": ${reason}`
  );
  throw new Error(`[qtiTransformTest] The test has branch targets QTI forbids:\n${lines.join('\n')}`);
}
