// Fails when a pull request adds a file under `.changeset/pre/` that the release bot did not put
// there. See changeset-pre-dir.mjs for why.
// Usage: node tools/changesets/check-changeset-pre-dir.mjs <base-ref>   e.g. origin/next
//
// The diff is from the merge base to HEAD (three dots), so only the pull request's own commits
// count. On a pull request CI checks out the merge commit, whose first parent is the base branch.
import { execFileSync } from 'node:child_process';

import { PRE_DIR, parseAdditions, preDirProblem } from './changeset-pre-dir.mjs';

const base = process.argv[2];
if (!base) {
  console.error('usage: check-changeset-pre-dir.mjs <base-ref>');
  process.exit(2);
}

const git = args => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// --no-renames: a file moved from .changeset/ into .changeset/pre/ shows as an addition there.
const added = git(['diff', '--name-only', '--no-renames', '--diff-filter=A', `${base}...HEAD`, '--', PRE_DIR])
  .split('\n')
  .filter(Boolean);

// Who added each of them: the release bot's commits are let through (the integration pull request
// next → main carries them all).
const additions =
  added.length === 0
    ? new Map()
    : parseAdditions(
        git([
          'log',
          '--no-renames',
          '--diff-filter=A',
          '--format=%x00%ae%x09%s',
          '--name-only',
          `${base}..HEAD`,
          '--',
          PRE_DIR
        ])
      );

const problem = preDirProblem(added, additions);
if (problem) {
  console.error(problem);
  process.exit(1);
}
const released = added.length;
console.log(
  released === 0
    ? `No file is added under ${PRE_DIR}.`
    : `${released} file${released === 1 ? '' : 's'} under ${PRE_DIR}, each added by a release commit.`
);
