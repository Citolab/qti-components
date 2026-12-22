// Which changes a pull request may not make under `.changeset/pre/`. Pure on purpose: used by the CLI
// check and by its spec.
//
// `changeset version` in pre mode moves the changesets an earlier `next.N` release consumed into
// `.changeset/pre/`. Changesets cannot tell such a file from one a person put there by hand, and it
// treats both as released: a hand-placed changeset never bumps a version. #559 did exactly that,
// and `@qti-components/extended` did not ship its change until #562 moved the file to the root.
// Only the release bot writes there, in its `chore(release): changesets version [skip ci]` commit
// on `next`. A pull request into `next` never carries that commit; the integration pull request
// `next` → `main` (#307) carries all of them, so a file whose newest addition is a release
// commit is let through. Any other file added under `.changeset/pre/` is a mistake: the new
// changeset belongs in `.changeset/`.
export const PRE_DIR = '.changeset/pre/';

// The commit `.github/workflows/release.yml` makes: its author and subject, both.
export const RELEASE_COMMIT = {
  email: '41898282+github-actions[bot]@users.noreply.github.com',
  subject: 'chore(release): changesets version [skip ci]'
};

export function addedPreFiles(paths) {
  return paths.filter(path => path.startsWith(PRE_DIR));
}

function isReleaseCommit(commit) {
  return commit?.email === RELEASE_COMMIT.email && commit?.subject === RELEASE_COMMIT.subject;
}

// Reads `git log --no-renames --diff-filter=A --format=%x00%ae%x09%s --name-only`: per path, the
// newest commit that added it (git log lists newest first). A file can be added more than once:
// #559's was added by hand, moved to the root by #562 and moved back by a release.
export function parseAdditions(log) {
  const additions = new Map();
  let commit = null;
  for (const line of log.split('\n')) {
    if (line.startsWith('\u0000')) {
      const [email, ...subject] = line.slice(1).split('\t');
      commit = { email, subject: subject.join('\t') };
    } else if (line && commit && !additions.has(line)) {
      additions.set(line, commit);
    }
  }
  return additions;
}

// `additions`: path → the newest commit that added it, from parseAdditions. A path it lacks counts
// as placed by hand.
export function preDirProblem(paths, additions = new Map()) {
  const added = addedPreFiles(paths).filter(path => !isReleaseCommit(additions.get(path)));
  if (added.length === 0) return null;
  return [
    `This pull request adds ${added.length === 1 ? 'a file' : `${added.length} files`} under ${PRE_DIR}:`,
    ...added.map(path => `  ${path}`),
    'A new changeset goes in .changeset/ (the root), not in .changeset/pre/. .changeset/pre/ holds changesets',
    'that an earlier next.N release already consumed; a file placed there by hand counts as released and',
    'never bumps a version. Move it to .changeset/ and run `pnpm run changeset` to write new ones.'
  ].join('\n');
}
