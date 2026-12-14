/**
 * PreToolUse hook (Bash): keeps commits and pushes off the lanes (`main`, `next`). Work happens in
 * a worktree under `.claude/worktrees/` (CLAUDE.md, "One change, start to finish"), with one
 * exception: a change that touches only `plans/` is committed in the root checkout on `next` and
 * pushed straight to `origin next`, no PR (CLAUDE.md, "Rules that bind Claude"). Permission rules
 * cannot see the directory, the branch or the diff a command works on, so this is a hook.
 *
 * - `git commit` in the root checkout on `main`: refused.
 * - `git commit` in the root checkout on `next`: only when every tracked change, staged or not, is
 *   under `plans/` (so `-a` or a pathspec cannot commit anything else), and never `--amend`.
 * - `git push` whose refspec names `main`: refused (the deny rules in settings.json too).
 * - `git push` that reaches `next` (a refspec naming it, or a bare push in the root checkout on
 *   `next`): only `git push origin next` from the root checkout on `next`, when HEAD contains
 *   `origin/next` and every commit it adds touches only `plans/`.
 * - `git push` in the root checkout on `main`: refused.
 *
 * The directory is the hook input's `cwd`, moved by every `cd <dir>` earlier in the same compound
 * command, and by a `git -C <dir>`. Exit 2 blocks the call and shows stderr to Claude; exit 0 lets
 * the permission rules decide (commit and push are "ask").
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const GUARDED = new Set(['commit', 'push']);
const PLANS = /^plans\//;

const input = JSON.parse(readFileSync(0, 'utf8'));
const command = input.tool_input?.command ?? '';

const unquote = token => token.replace(/^["']|["']$/g, '').replace(/^~(?=\/|$)/, homedir());
const git = (dir, ...args) => {
  try {
    return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};
const lines = text => (text ?? '').split('\n').filter(Boolean);

const refuse = message => {
  process.stderr.write(`Refused: ${message}\n`);
  process.exit(2);
};
const worktreeHint =
  'Make a worktree off origin/<lane> under .claude/worktrees/<branch-dashed> and work there ' +
  '(CLAUDE.md, "One change, start to finish").';

/** The guarded verb, its directory and the arguments after it, when a segment runs `git … commit|push`. */
const gitCall = (tokens, dir) => {
  if (tokens[0] !== 'git') return null;
  for (let i = 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === '-C') dir = resolve(dir, unquote(tokens[++i] ?? '.'));
    else if (token === '-c') i++;
    else if (token.startsWith('-')) continue;
    else return GUARDED.has(token) ? { verb: token, dir, args: tokens.slice(i + 1).map(unquote) } : null;
  }
  return null;
};

/** The branch a push refspec writes to: `next`, `HEAD:next`, `+x:refs/heads/next` → `next`. */
const pushTarget = refspec =>
  refspec
    .replace(/^\+/, '')
    .split(':')
    .pop()
    .replace(/^refs\/heads\//, '');

const checkCommit = ({ dir, args }, branch) => {
  if (branch === 'main') refuse(`\`git commit\` in the root checkout on \`main\`. ${worktreeHint}`);
  if (args.includes('--amend')) refuse('`git commit --amend` in the root checkout on `next`.');
  const changed = [
    ...lines(git(dir, 'diff', '--cached', '--name-only', '--no-renames')),
    ...lines(git(dir, 'diff', '--name-only', '--no-renames'))
  ];
  const outside = [...new Set(changed.filter(path => !PLANS.test(path)))];
  if (outside.length) {
    refuse(
      'the root checkout on `next` takes plans-only commits, and these tracked changes are outside ' +
        `plans/: ${outside.join(', ')}. ${worktreeHint}`
    );
  }
};

const checkPushToNext = ({ dir, args }, branch, isRoot) => {
  const positional = args.filter(arg => !arg.startsWith('-'));
  const flags = args.filter(arg => arg.startsWith('-'));
  if (!isRoot || branch !== 'next' || flags.length || positional.join(' ') !== 'origin next') {
    refuse(
      'a push to `next` is only `git push origin next` from the root checkout on `next`, for ' +
        `plans-only commits. Anything else goes through a PR. ${worktreeHint}`
    );
  }
  if (git(dir, 'merge-base', '--is-ancestor', 'origin/next', 'HEAD') === null) {
    refuse('HEAD does not contain origin/next. `git pull --ff-only origin next` first, then push.');
  }
  if (lines(git(dir, 'rev-list', '--min-parents=2', 'origin/next..HEAD')).length) {
    refuse('the commits to push include a merge; push plans-only commits on top of origin/next.');
  }
  const touched = lines(git(dir, 'log', '--name-only', '--no-renames', '--format=', 'origin/next..HEAD'));
  const outside = [...new Set(touched.filter(path => !PLANS.test(path)))];
  if (outside.length) {
    refuse(`the commits to push touch files outside plans/: ${outside.join(', ')}. ${worktreeHint}`);
  }
};

let dir = input.cwd ?? process.cwd();
for (const segment of command.split(/&&|\|\||;|\||\n/)) {
  const tokens = segment.trim().split(/\s+/).filter(Boolean);
  if (tokens[0] === 'cd') {
    dir = resolve(dir, unquote(tokens[1] ?? homedir()));
    continue;
  }
  const call = gitCall(tokens, dir);
  if (!call) continue;

  const gitDir = git(call.dir, 'rev-parse', '--path-format=absolute', '--git-dir');
  const commonDir = git(call.dir, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  const isRoot = gitDir !== null && gitDir === commonDir;
  const branch = git(call.dir, 'branch', '--show-current') ?? '';

  if (call.verb === 'commit') {
    if (isRoot && (branch === 'main' || branch === 'next')) checkCommit(call, branch);
    continue;
  }

  const targets = call.args
    .filter(arg => !arg.startsWith('-'))
    .slice(1)
    .map(pushTarget);
  if (targets.includes('main')) refuse(`a push to \`main\`. ${worktreeHint}`);
  if (isRoot && branch === 'main') refuse(`\`git push\` in the root checkout on \`main\`. ${worktreeHint}`);
  const bare = targets.length === 0;
  if (targets.includes('next') || (bare && isRoot && branch === 'next')) checkPushToNext(call, branch, isRoot);
}
