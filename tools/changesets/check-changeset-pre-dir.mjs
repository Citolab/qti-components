// Fails when a pull request adds a file under `.changeset/pre/`. See changeset-pre-dir.mjs for why.
// Usage: node tools/changesets/check-changeset-pre-dir.mjs <base-ref>   e.g. origin/next
//
// The diff is from the merge base to HEAD (three dots), so only the pull request's own commits
// count. On a pull request CI checks out the merge commit, whose first parent is the base branch.
import { execFileSync } from 'node:child_process';

import { preDirProblem } from './changeset-pre-dir.mjs';

const base = process.argv[2];
if (!base) {
  console.error('usage: check-changeset-pre-dir.mjs <base-ref>');
  process.exit(2);
}

// --no-renames: a file moved from .changeset/ into .changeset/pre/ shows as an addition there.
const added = execFileSync('git', ['diff', '--name-only', '--no-renames', '--diff-filter=A', `${base}...HEAD`], {
  encoding: 'utf8'
})
  .split('\n')
  .filter(Boolean);

const problem = preDirProblem(added);
if (problem) {
  console.error(problem);
  process.exit(1);
}
console.log('No file is added under .changeset/pre/.');
