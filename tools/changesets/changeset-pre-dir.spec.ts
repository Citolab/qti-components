import { addedPreFiles, preDirProblem } from './changeset-pre-dir.mjs';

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
});

describe('addedPreFiles', () => {
  it('keeps only the paths under .changeset/pre/', () => {
    expect(addedPreFiles(['.changeset/pre/a.md', '.changeset/a.md', '.changeset/pre.json'])).toEqual([
      '.changeset/pre/a.md'
    ]);
  });
});
