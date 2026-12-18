/**
 * The suite fixtures in `public/assets/qti-conformance/` are copies of the 1EdTech conformance
 * suite, never edited (`.claude/rules/qti-spec.md`). `suite-fixtures.json` (written by
 * `extract-fixtures.mjs`) records, for each, the suite file it copies and that file's git blob sha
 * at the pinned commit; `suiteFixtureProblems()` lists every way the folder has drifted from it.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..');
export const FIXTURES_DIR = join(repoRoot, 'public/assets/qti-conformance');
export const FIXTURES_LIST = join(here, 'suite-fixtures.json');

/** The git blob sha of a file's bytes, as `git hash-object` gives it. */
export const blobSha = bytes =>
  createHash('sha1')
    .update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes]))
    .digest('hex');

/** Every file in the fixtures folder, as a path relative to it; `.DS_Store` is not a fixture. */
export const fixtureFiles = (dir = FIXTURES_DIR) =>
  readdirSync(dir)
    .flatMap(name => {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) return fixtureFiles(full);
      return name === '.DS_Store' ? [] : [relative(FIXTURES_DIR, full).split(sep).join('/')];
    })
    .sort();

/** Each fixture that is not listed, differs from its suite file, or is listed but gone. */
export function suiteFixtureProblems() {
  const { files } = JSON.parse(readFileSync(FIXTURES_LIST, 'utf8'));
  const listed = new Map(files.map(f => [f.path, f]));
  const problems = [];
  for (const path of fixtureFiles()) {
    const entry = listed.get(path);
    if (!entry) problems.push(`${path}: not from the suite; ours belong outside qti-conformance/`);
    else if (blobSha(readFileSync(join(FIXTURES_DIR, path))) !== entry.sha) {
      problems.push(`${path}: differs from the suite's ${entry.from}`);
    }
  }
  for (const path of listed.keys()) {
    if (!existsSync(join(FIXTURES_DIR, path))) problems.push(`${path}: listed but missing`);
  }
  return problems;
}
