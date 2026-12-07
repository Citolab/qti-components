// Reads changed paths (one per line) on stdin and prints `key=value` lines for $GITHUB_OUTPUT:
// tier, static, package, test, changesets. See change-tiers.mjs for the rules.
// Usage: git diff --name-only --no-renames origin/main... | node tools/ci/classify-changes.mjs
import { readFileSync } from 'node:fs';

import { classify } from './change-tiers.mjs';

const paths = readFileSync(0, 'utf8')
  .split('\n')
  .map(line => line.trim())
  .filter(Boolean);

for (const [key, value] of Object.entries(classify(paths))) {
  console.log(`${key}=${value}`);
}
