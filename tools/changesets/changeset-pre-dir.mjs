// Which changes a pull request may not make under `.changeset/pre/`. Pure on purpose: used by the CLI
// check and by its spec.
//
// `changeset version` in pre mode moves the changesets an earlier `next.N` release consumed into
// `.changeset/pre/`. Changesets cannot tell such a file from one a person put there by hand, and it
// treats both as released: a hand-placed changeset never bumps a version. #559 did exactly that,
// and `@qti-components/extended` did not ship its change until #562 moved the file to the root.
// Only the release bot writes there, in its `chore(release): changesets version [skip ci]` commit,
// which runs on `next` and is never part of a pull request. So a pull request adding a file under
// `.changeset/pre/` is always a mistake: the new changeset belongs in `.changeset/`.
export const PRE_DIR = '.changeset/pre/';

export function addedPreFiles(paths) {
  return paths.filter(path => path.startsWith(PRE_DIR));
}

export function preDirProblem(paths) {
  const added = addedPreFiles(paths);
  if (added.length === 0) return null;
  return [
    `This pull request adds ${added.length === 1 ? 'a file' : `${added.length} files`} under ${PRE_DIR}:`,
    ...added.map(path => `  ${path}`),
    'A new changeset goes in .changeset/ (the root), not in .changeset/pre/. .changeset/pre/ holds changesets',
    'that an earlier next.N release already consumed; a file placed there by hand counts as released and',
    'never bumps a version. Move it to .changeset/ and run `pnpm run changeset` to write new ones.'
  ].join('\n');
}
