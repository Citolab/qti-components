import type { StoredTiming } from '@qti-components/delivery';
import type { QtiTestTiming } from '../types/qti-test-state';

/** `QtiTestTiming`, as the `delivery` timing functions read it: each item's stopwatch as its `duration`. */
export const storedTiming = ({ test, testParts, sections, items }: QtiTestTiming): StoredTiming => ({
  timing: { test, testParts, sections },
  items: Object.fromEntries(Object.entries(items).map(([id, duration]) => [id, { duration }]))
});

/** Back from the `delivery` shape to the one `QtiTestState` stores, as plain JSON (no shared objects). */
export const qtiTestTiming = ({ timing, items }: StoredTiming): QtiTestTiming =>
  JSON.parse(
    JSON.stringify({
      ...timing,
      items: Object.fromEntries(Object.entries(items).map(([id, { duration }]) => [id, duration]))
    })
  );

/** A timing where nothing has run yet. */
export const emptyTiming = (): QtiTestTiming => ({
  test: { spent: 0, since: null },
  testParts: {},
  sections: {},
  items: {}
});
