import { ScoringHelper } from '@qti-components/base/internal';

import type { BaseType } from '@qti-components/base';

/**
 * The values of a container without the repeats: a mapping counts "multiple instances of the same
 * value" once (QTI 3 info model §7.22). The base type decides what is the same, so the pairs `A B`
 * and `B A` are, and the strings `York` and `york` are not (`plans/qti-decisions.md` Q-75). A base
 * type without a comparison of its own compares the values as written.
 */
export const distinctValues = (values: readonly string[], baseType: BaseType): string[] =>
  values.reduce<string[]>(
    (distinct, value) =>
      distinct.some(seen => seen === value || ScoringHelper.compareSingleValues(seen, value, baseType))
        ? distinct
        : [...distinct, value],
    []
  );
