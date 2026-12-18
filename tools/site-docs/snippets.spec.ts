import { codeBlocks, readCodeBlocks } from './code-blocks';
import { checkSnippets } from './snippets';

const page = (lang: string, code: string) => codeBlocks(`\`\`\`${lang}\n${code}\n\`\`\`\n`, 'page.mdx');

describe('the scripts on the docs site', () => {
  it('type-check against the built packages', () => {
    expect(checkSnippets(readCodeBlocks())).toEqual([]);
  });
});

describe('checkSnippets', () => {
  it('takes the host’s own names as given, and types qtiTest', () => {
    expect(
      checkSnippets(page('js', "qtiTest.addEventListener('qc-test-state-changed', e => save(candidateId, e.detail));"))
    ).toEqual([]);
  });

  it('refuses a member or an import that is not there', () => {
    const problems = checkSnippets([
      ...page('js', "qtiTest.navigatTo('item', 'a');"),
      ...page('js', "import { notExported } from '@citolab/qti-components';\nnotExported();")
    ]);
    expect(problems).toHaveLength(2);
    expect(problems[0]).toMatch(/page\.mdx:1: .*'navigatTo' does not exist/);
    expect(problems[1]).toMatch(/page\.mdx:1: .*has no exported member .*'notExported'/);
  });

  it('holds a written-out interface we export to the real one, both ways', () => {
    const shape = (fields: string) =>
      page('ts', `interface ComputedTimeLimit {\n${fields}\n}`).map(block => checkSnippets([block]));
    const real = [
      'minTime: number | null;',
      'maxTime: number | null;',
      'allowLateSubmission: boolean;',
      'spent: number;',
      'remaining: number | null;',
      'expired: boolean;',
      'timeUp: boolean;',
      'late: boolean;',
      'minTimeMet: boolean;'
    ];
    expect(shape(real.join('\n'))).toEqual([[]]);
    expect(shape(real.slice(1).join('\n'))[0]).not.toEqual([]); // a field left out
    expect(shape([...real, 'extra: string;'].join('\n'))[0]).not.toEqual([]); // a field that is not there
  });
});
