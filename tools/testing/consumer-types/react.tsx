/*
 * The `/react` JSX types of both published packages, as a React 19 host uses them (issue #549).
 *
 * A React ref is a RefObject, which the generated types do not admit until
 * tools/build/patch-jsx-react-ref.mjs widens `ref`. One `cem` run writes the JSX types of both
 * packages, so a patch that reaches only one of the two files fails here for the other.
 */
import { useRef } from 'react';
import type { QtiTest } from '@citolab/qti-components/qti-test';
import type { TestStamp } from '@qti-components/extended';
import type {} from '@citolab/qti-components/react';
import type {} from '@qti-components/extended/react';

export function Player() {
  const testRef = useRef<QtiTest>(null);
  const stampRef = useRef<TestStamp>(null);

  return (
    <>
      <qti-test ref={testRef} />
      <test-stamp ref={stampRef} />
    </>
  );
}
