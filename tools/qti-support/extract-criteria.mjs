#!/usr/bin/env node
/**
 * Writes `tools/qti-support/criteria.json`: every acceptance criterion the 1EdTech conformance suite
 * lists in its Basic, Advanced and Elective READMEs, at the commit pinned in
 * `apps/e2e/src/stories/conformance/conformance-todo.ts` (the `SUITE` constant).
 *
 * Run by hand when the pin moves, never by the generator:
 *
 *   node tools/qti-support/extract-criteria.mjs
 *
 * It needs an authenticated `gh` (reads the suite through the GitHub API; no clone). The output is
 * an object `{ suite, criteria: [...] }`, the criteria as an array so that an ID a suite lists twice
 * (I20-L2-D3) stays visible. IDs are written exactly as the suite writes them, typos included:
 * aliases belong in the generator, never here.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..');

const todo = readFileSync(join(repoRoot, 'apps/e2e/src/stories/conformance/conformance-todo.ts'), 'utf8');
const pin = /github\.com\/1EdTech\/qti-conformance\/blob\/([0-9a-f]{40})\//.exec(todo);
if (!pin) throw new Error('SUITE pin not found in conformance-todo.ts');
const sha = pin[1];

const api = (path, jq) =>
  execFileSync('gh', ['api', path, ...(jq ? ['--jq', jq] : [])], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024
  });

const REPO = 'repos/1EdTech/qti-conformance';
const tree = JSON.parse(api(`${REPO}/git/trees/${sha}?recursive=1`));
if (tree.truncated) throw new Error('suite tree truncated; read it folder by folder');

const PROFILES = ['Basic', 'Advanced', 'Elective'];
const readmes = tree.tree.filter(
  e => e.type === 'blob' && PROFILES.some(p => e.path.startsWith(`qti3.0/${p}/`)) && /readme\.md$/i.test(e.path)
);

const CAPABILITIES = ['EXPORT', 'IMPORT', 'AUTHORING', 'DELIVERY', 'DELIVER'];
// `### DELIVER` is how the Advanced folders spell DELIVERY; both are one capability.
const capabilityOf = heading => {
  for (const word of CAPABILITIES) {
    if (new RegExp(`\\b${word}\\b`).test(heading)) return word === 'DELIVER' ? 'DELIVERY' : word;
  }
  return null;
};

// A criterion is a bullet (`*` or `-`, indented or not) starting with its ID, bold or not, then a
// colon, a space or the end of the bold run. `OPTIONAL` is a prefix some Advanced folders use. The
// dash after the level is optional because a README misses one (`Q2-L1D215`); `aliases.mjs` maps it.
const CRITERION = /^\s*[*-]\s+(?:OPTIONAL\s+)?\*{0,2}([A-Za-z0-9]+-L\d-?[A-Za-z]+\d+[a-z]?)\*{0,2}\s*[:\s]\s*(.*)$/;

const criteria = [];
for (const entry of readmes) {
  const text = Buffer.from(JSON.parse(api(`${REPO}/git/blobs/${entry.sha}`)).content, 'base64').toString('utf8');
  const profile = entry.path.split('/')[1];
  // The folder under the profile, `Q2 - Choice Interaction/single-cardinality`, or '' for the README
  // of a profile itself.
  const folder = entry.path.split('/').slice(2, -1).join('/');
  // A heading names the capability it opens; a level 1-3 heading without one closes the section, a
  // deeper one (`#### Shared Vocabulary ... for DELIVERY`) without one keeps it.
  let capability = null;
  for (const line of text.split(/\r?\n/)) {
    const heading = /^(#{1,6})\s/.exec(line);
    if (heading) {
      const named = capabilityOf(line);
      if (named) capability = named;
      else if (heading[1].length <= 3) capability = null;
      continue;
    }
    const m = CRITERION.exec(line);
    if (!m) continue;
    criteria.push({
      id: m[1],
      profile,
      capability,
      folder,
      readme: entry.path,
      text: m[2].replace(/\*\*/g, '').trim()
    });
  }
}

criteria.sort((a, b) => (a.profile + a.readme + a.id).localeCompare(b.profile + b.readme + b.id));

const missing = criteria.filter(c => !c.capability);
if (missing.length) {
  throw new Error(`criteria with no capability heading: ${missing.map(c => c.id).join(', ')}`);
}

const out = { suite: sha, criteria };
writeFileSync(join(here, 'criteria.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`${criteria.length} criteria from ${readmes.length} READMEs at ${sha.slice(0, 8)}`);
