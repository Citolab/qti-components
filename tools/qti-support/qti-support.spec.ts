/**
 * The support matrix is generated and checked in (roadmap 5 phase 17). This spec fails when the
 * checked-in page differs from a fresh run, or when one of the matrix's inputs has drifted: the
 * pinned suite, the vendored XSDs, a deviation with no `Rows:`, a `Rows:` entry the XSD does not
 * have, a read-by entry whose reader no longer names it, or an alias that matches nothing. It also
 * fails when a suite fixture in `public/assets/qti-conformance/` is no longer the suite's file, and
 * when an XSD attribute of an element we register has no `@attr` line in its class JSDoc
 * (`.claude/rules/qti-spec.md` → Attribute support).
 *
 * Fix the input, then `pnpm run qti-support`; never edit the page by hand. A suite fixture is never
 * edited either: restore it with `node tools/qti-support/extract-fixtures.mjs --restore`.
 */
import { readFileSync } from 'fs';
import { join } from 'path';

import { describe, expect, it } from 'vitest';

import { ALIASES } from './aliases.mjs';
import { suiteFixtureProblems } from './suite-fixtures.mjs';
import {
  buildMatrix,
  buildPage,
  PAGE_PATH,
  repoRoot,
  sha256,
  undocumentedAttributes,
  XSD_EARLIER,
  XSD_REFERENCE
} from './generate.mjs';

const read = (path: string) => readFileSync(join(repoRoot, path), 'utf8');

describe('QTI support matrix', () => {
  it('the checked-in page is what a fresh run writes', () => {
    expect(read(PAGE_PATH)).toBe(buildPage());
  });

  it('every deviation names its rows, and every row names an XSD element or attribute', () => {
    expect(buildMatrix().problems).toEqual([]);
  });

  it('the suite pin in criteria.json is the one the conformance stories use', () => {
    const pin = /github\.com\/1EdTech\/qti-conformance\/blob\/([0-9a-f]{40})\//.exec(
      read('apps/e2e/src/stories/conformance/conformance-todo.ts')
    )?.[1];
    expect(JSON.parse(read('tools/qti-support/criteria.json')).suite).toBe(pin);
  });

  it('the vendored XSDs match the hashes recorded beside them', () => {
    const readme = read('tools/qti-support/xsd/README.md');
    for (const file of [XSD_REFERENCE, XSD_EARLIER]) {
      expect(readme).toContain(sha256(file));
    }
  });

  it('every suite fixture is the suite file at the pin, byte for byte', () => {
    const pin = JSON.parse(read('tools/qti-support/criteria.json')).suite;
    expect(JSON.parse(read('tools/qti-support/suite-fixtures.json')).suite).toBe(pin);
    expect(suiteFixtureProblems()).toEqual([]);
  });

  it('every alias names a suite criterion, with its evidence', () => {
    const { criteria } = JSON.parse(read('tools/qti-support/criteria.json'));
    const ids = new Set(criteria.map((c: { id: string }) => c.id));
    for (const alias of ALIASES) {
      expect(ids.has(alias.from), `${alias.from} is not a suite criterion`).toBe(true);
      expect(alias.evidence, `${alias.from} has no evidence`).not.toBe('');
    }
  });

  it('every XSD attribute of an element we register has an @attr line in its class JSDoc', () => {
    // Add the line: a description when the element reads it, `Not implemented. QTI: …` when not.
    expect(undocumentedAttributes()).toEqual([]);
  });
});
