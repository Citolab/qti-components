#!/usr/bin/env node
/**
 * Writes `tools/qti-support/suite-fixtures.json`: for every file in `public/assets/qti-conformance/`,
 * the suite file it is a copy of and that file's git blob sha at the commit pinned in
 * `apps/e2e/src/stories/conformance/conformance-todo.ts`. `qti-support.spec.ts` then fails when a
 * fixture no longer matches the suite byte for byte, or when a file there is not from the suite.
 *
 * Run by hand when the pin moves or a suite file is added, never by the generator:
 *
 *   node tools/qti-support/extract-fixtures.mjs            # write the list; fail on a mismatch
 *   node tools/qti-support/extract-fixtures.mjs --restore  # first overwrite each mismatch from the suite
 *
 * It needs an authenticated `gh` (reads the suite through the GitHub API; no clone).
 *
 * Our copy flattens the suite's subfolders (`Basic/Q2 - Choice Interaction/single-cardinality/x.xml`
 * is `Basic/Q2/x.xml`), so a file is matched by name inside the suite folder whose name starts with
 * our folder's code (`Q2`, `T4` for `T4-T7`), and by content anywhere in the suite when that finds
 * nothing (`Elective/results-reporting-uc2`).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { blobSha, FIXTURES_DIR, FIXTURES_LIST, fixtureFiles } from './suite-fixtures.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..');
const restore = process.argv.includes('--restore');

const todo = readFileSync(join(repoRoot, 'apps/e2e/src/stories/conformance/conformance-todo.ts'), 'utf8');
const pin = /github\.com\/1EdTech\/qti-conformance\/blob\/([0-9a-f]{40})\//.exec(todo);
if (!pin) throw new Error('SUITE pin not found in conformance-todo.ts');
const suite = pin[1];

const api = (path, jq) =>
  execFileSync('gh', ['api', path, ...(jq ? ['--jq', jq] : [])], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const REPO = 'repos/1EdTech/qti-conformance';
const tree = JSON.parse(api(`${REPO}/git/trees/${suite}?recursive=1`));
if (tree.truncated) throw new Error('suite tree truncated; read it folder by folder');
const blobs = tree.tree.filter(e => e.type === 'blob' && e.path.startsWith('qti3.0/'));

const files = [];
const problems = [];
for (const path of fixtureFiles()) {
  const full = join(FIXTURES_DIR, path);
  const [level, code] = path.split('/');
  const lead = code.split(/[-_ ]/)[0];
  const sha = blobSha(readFileSync(full));
  const byName = blobs.filter(b => {
    const [, l, folder] = b.path.split('/');
    return l === level && (folder === code || folder.startsWith(`${lead} `)) && basename(b.path) === basename(path);
  });
  let from = byName.length === 1 ? byName[0] : byName.find(b => b.sha === sha);
  if (!from && byName.length > 1) {
    problems.push(`${path}: ${byName.length} suite files of that name: ${byName.map(b => b.path).join(', ')}`);
    continue;
  }
  from ??= blobs.find(b => b.sha === sha);
  if (!from) {
    problems.push(`${path}: not in the suite at ${suite.slice(0, 8)}`);
    continue;
  }
  if (from.sha !== sha) {
    if (!restore) {
      problems.push(`${path}: differs from ${from.path}`);
      continue;
    }
    const bytes = Buffer.from(JSON.parse(api(`${REPO}/git/blobs/${from.sha}`)).content, 'base64');
    writeFileSync(full, bytes);
    console.log(`restored ${path}`);
  }
  files.push({ path, from: from.path, sha: from.sha });
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
writeFileSync(FIXTURES_LIST, JSON.stringify({ suite, files }, null, 2) + '\n');
console.log(`${files.length} fixtures match the suite at ${suite.slice(0, 8)}`);
