/*
 * The umbrella's `/react` JSX types, as a React 19 host uses them (issue #549), for an element of
 * the package root and a plugin of `/extended`.
 *
 * A React ref is a RefObject, which the generated types do not admit until
 * tools/build/patch-jsx-react-ref.mjs widens `ref`.
 */
import { useRef } from 'react';
import type { QtiTest } from '@citolab/qti-components/qti-test';
import type { TestStamp } from '@citolab/qti-components/extended';
import type {} from '@citolab/qti-components/react';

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
