import { describe, expect, it } from 'vitest';

import vectors from '../vectors/part-submission.vectors.json';
import { submitTestPart } from './part-submission';

import type { PartSubmissionItem } from './part-submission';

/* Runs in the `node` vitest project. A .NET port runs the same vectors. */
describe('submitTestPart (test vectors)', () => {
  it.each(vectors.cases)('$name', ({ items, result }) => {
    expect(submitTestPart(items as PartSubmissionItem[])).toEqual(result);
  });
});
