import { resolve } from 'path';

import { buildReference } from '../../tools/host-api/host-api-reference.ts';
import { buildMatrix, repoRoot, supportGaps } from '../../tools/qti-support/generate.mjs';

import type { Plugin } from 'vite';

/** The API reference, its pages and its members; a problem in them (a member without JSDoc, a plan note) fails the page, as on the site. */
const hostApi = () => {
  const { pages, members, problems } = buildReference();
  if (problems.length) throw new Error(`The API reference has problems:\n- ${problems.join('\n- ')}`);
  return { pages, members };
};

/** The support matrix: every element and attribute, and every conformance criterion. */
const supportMatrix = () => {
  const { rows, criterionRows } = buildMatrix();
  return { rows, criterionRows };
};

/**
 * What the host docs show that is generated, not written: each a module a block imports. The same
 * generators build the Astro site's pages, so neither place holds a copy.
 */
const MODULES: Record<string, () => unknown> = {
  /** Per element, what of QTI it lacks: `blocks/support-notice.tsx`. */
  'virtual:qti-support-gaps': supportGaps,
  /** The whole matrix: `blocks/support-matrix.tsx`. */
  'virtual:qti-support-matrix': supportMatrix,
  /** The host API: `blocks/host-api.tsx`. */
  'virtual:host-api': hostApi
};

/** What the generators read that changes while you work; a change rebuilds the modules. */
const SOURCES = ['custom-elements.json', 'plans/host-api.md', 'plans/qti-decisions.md'];

export const generatedModules = (): Plugin => ({
  name: 'qti-docs-generated-modules',
  resolveId: id => (id in MODULES ? `\0${id}` : undefined),
  load(id) {
    const build = id.startsWith('\0') ? MODULES[id.slice(1)] : undefined;
    if (!build) return undefined;
    for (const source of SOURCES) this.addWatchFile(resolve(repoRoot, source));
    return `export default ${JSON.stringify(build())};`;
  }
});
