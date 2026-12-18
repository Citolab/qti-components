import { buildReference, readHostApi, readManifest } from '../host-api/host-api-reference';
import { checkHtml, checkRemovedNames, codeBlocks, readCodeBlocks, removedNames } from './code-blocks';

const manifest = readManifest();
const stillPublic = new Set(buildReference().members.flatMap(member => member.names));
const removed = removedNames(readHostApi(), stillPublic, manifest);
const page = (text: string) => codeBlocks(text, 'page.mdx');

describe('the code on the docs site', () => {
  it('names only elements and attributes we ship', () => {
    expect(checkHtml(readCodeBlocks(), manifest)).toEqual([]);
  });

  it('names nothing that 10.0 removed', () => {
    expect(checkRemovedNames(readCodeBlocks(), removed)).toEqual([]);
  });
});

describe('checkHtml', () => {
  it('refuses an element nobody registers, an attribute it does not have', () => {
    const problems = checkHtml(
      page('```html\n<test-nothing></test-nothing>\n<qti-test srcc="a.xml"></qti-test>\n```\n'),
      manifest
    );
    expect(problems).toEqual([
      'page.mdx:1: <test-nothing> is not an element we register, nor a QTI element',
      'page.mdx:1: <qti-test> has no attribute "srcc"'
    ]);
  });

  it('takes global attributes, template bindings, QTI elements and QTI attributes', () => {
    const html = [
      '```html',
      '<qti-test src="a.xml" class="x" data-x aria-label="y"></qti-test>',
      '<test-item-link ?disabled="{{ x }}" item-id="a"></test-item-link>',
      '<qti-simple-match-set><qti-simple-associable-choice identifier="A" match-max="1"></qti-simple-associable-choice></qti-simple-match-set>',
      '```',
      ''
    ].join('\n');
    expect(checkHtml(page(html), manifest)).toEqual([]);
  });
});

describe('removedNames', () => {
  it('reads the names of "Removed in 10.0", without the ones still public elsewhere', () => {
    expect(removed).toEqual(
      expect.arrayContaining(['test-url', 'testURL', 'postLoadTransformCallback', 'cito-*', '--cito-*'])
    );
    expect(removed).not.toContain('configContext'); // removed from test-navigation only
    expect(removed).not.toContain('null');
    expect(removed).not.toContain('item-show-correct-response'); // the removed request; the element stays
    expect(removed).not.toContain('responses'); // a plain word any host may use
  });

  it('finds whole names and prefixes, in html and script, not in xml or prose', () => {
    const text = [
      '```html',
      '<test-container test-url="a.xml"></test-container>',
      '```',
      '```js',
      "el.addEventListener('cito-test-loaded', f); el.addEventListener('qc-item-feedback-show', f);",
      '```',
      '```xml',
      '<x test-url="a"/>',
      '```',
      ''
    ].join('\n');
    expect(checkRemovedNames(page(text), removed)).toEqual([
      'page.mdx:1: `test-url` was removed in 10.0',
      'page.mdx:4: `cito-test-loaded` was removed in 10.0'
    ]);
  });
});
