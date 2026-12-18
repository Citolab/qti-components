import { addedPreFiles, parseAdditions, preDirProblem, RELEASE_COMMIT } from './changeset-pre-dir.mjs';

const release = { email: RELEASE_COMMIT.email, subject: RELEASE_COMMIT.subject };
const person = { email: 'someone@example.com', subject: 'feat(test): record a handed-in part (#559)' };

describe('preDirProblem', () => {
  it('lets a new changeset in the root through', () => {
    expect(preDirProblem(['.changeset/fresh-bears.md', 'packages/qti-base/src/a.ts'])).toBeNull();
  });

  it('does not treat pre.json or the README as a file under pre/', () => {
    expect(preDirProblem(['.changeset/pre.json', '.changeset/README.md'])).toBeNull();
  });

  it('fails a file added under .changeset/pre/ and names it', () => {
    const problem = preDirProblem(['.changeset/pre/submitted-test-part.md']);
    expect(problem).toMatch(/adds a file under \.changeset\/pre\//);
    expect(problem).toContain('.changeset/pre/submitted-test-part.md');
    expect(problem).toMatch(/goes in \.changeset\/ \(the root\)/);
  });

  it('counts every file it finds', () => {
    const problem = preDirProblem(['.changeset/pre/a.md', '.changeset/b.md', '.changeset/pre/c.md']);
    expect(problem).toMatch(/adds 2 files under/);
  });

  // The integration PR next → main carries every release commit of next, and with them every
  // changeset a next.N release moved into pre/ (#307).
  it('lets through the files a release commit moved into pre/', () => {
    const paths = ['.changeset/pre/a.md', '.changeset/pre/b.md'];
    const additions = new Map(paths.map(path => [path, release]));
    expect(preDirProblem(paths, additions)).toBeNull();
  });

  it('still fails a hand-placed file next to released ones', () => {
    const additions = new Map([
      ['.changeset/pre/released.md', release],
      ['.changeset/pre/by-hand.md', person]
    ]);
    const problem = preDirProblem(['.changeset/pre/released.md', '.changeset/pre/by-hand.md'], additions);
    expect(problem).toMatch(/adds a file under/);
    expect(problem).toContain('.changeset/pre/by-hand.md');
    expect(problem).not.toContain('released.md');
  });

  it('does not take the release subject from anyone but the release bot', () => {
    const additions = new Map([['.changeset/pre/a.md', { email: person.email, subject: RELEASE_COMMIT.subject }]]);
    expect(preDirProblem(['.changeset/pre/a.md'], additions)).not.toBeNull();
  });
});

describe('addedPreFiles', () => {
  it('keeps only the paths under .changeset/pre/', () => {
    expect(addedPreFiles(['.changeset/pre/a.md', '.changeset/a.md', '.changeset/pre.json'])).toEqual([
      '.changeset/pre/a.md'
    ]);
  });
});

describe('parseAdditions', () => {
  it('keeps the newest commit that added each file (git log lists newest first)', () => {
    const log = [
      `\u0000${release.email}\t${release.subject}`,
      '',
      '.changeset/pre/moved-back.md',
      `\u0000${person.email}\t${person.subject}`,
      '',
      '.changeset/pre/moved-back.md',
      '.changeset/pre/by-hand.md',
      ''
    ].join('\n');
    const additions = parseAdditions(log);
    expect(additions.get('.changeset/pre/moved-back.md')).toEqual(release);
    expect(additions.get('.changeset/pre/by-hand.md')).toEqual(person);
  });
});
