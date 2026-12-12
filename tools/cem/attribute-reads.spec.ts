import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { relative, resolve } from 'path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { attributeReads, undeclaredReads } from './attribute-reads';
import { repoRoot } from './registered-elements';

import type { AttributeRead, Manifest } from './attribute-reads';

/**
 * Every attribute an element handles is in the custom-elements manifest (roadmap 5 phase 17: the
 * QTI support matrix reads the manifest, so an attribute missing from it would show as "not
 * supported").
 */

describe('undeclaredReads', () => {
  const manifest: Manifest = {
    modules: [
      {
        path: 'packages/x/src/qti-foo.ts',
        declarations: [{ kind: 'class', name: 'QtiFoo', attributes: [{ name: 'identifier' }, { name: 'showCorrect' }] }]
      }
    ]
  };
  const read = (attribute: string, via?: string): AttributeRead => ({
    declaration: 'QtiFoo',
    module: 'packages/x/src/qti-foo.ts',
    attribute,
    via
  });

  it('passes an attribute the declaration lists, in any case', () => {
    expect(undeclaredReads([read('identifier'), read('showcorrect')], manifest)).toEqual([]);
  });

  it('names an attribute the declaration does not list', () => {
    expect(undeclaredReads([read('identifier'), read('section', 'read through selectionFrom()')], manifest)).toEqual([
      'QtiFoo handles `section` (read through selectionFrom()) but the manifest does not list it ' +
        '(packages/x/src/qti-foo.ts)'
    ]);
  });

  it('names a read of a declaration the manifest does not have', () => {
    expect(undeclaredReads([{ ...read('identifier'), declaration: 'QtiBar' }], manifest)).toHaveLength(1);
  });
});

describe('attributeReads', () => {
  let dir: string;
  const write = (name: string, text: string) => {
    const path = resolve(dir, name);
    writeFileSync(path, text);
    return relative(repoRoot, path);
  };
  const reads = (manifest: Manifest) =>
    attributeReads(manifest)
      .map(r => `${r.declaration} ${r.attribute}${r.via ? ` (${r.via})` : ''}`)
      .sort();

  beforeAll(() => {
    // Inside the repo, so the repo's tsconfig resolves; removed afterwards.
    dir = mkdtempSync(resolve(repoRoot, 'tools/cem/.attribute-reads-'));
    write(
      'lit.ts',
      `export const property = (_options?: object) => (_target: object, _key: string) => {};\n` +
        `export class LitElement extends HTMLElement {}\n`
    );
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('finds getAttribute and hasAttribute on this, not global attributes or other elements', () => {
    const path = write(
      'direct.ts',
      `export class Direct extends HTMLElement {\n` +
        `  connectedCallback() {\n` +
        `    this.getAttribute('identifier');\n` +
        `    this.hasAttribute('fixed');\n` +
        `    this.getAttribute('id');\n` +
        `    this.getAttribute('data-qc-x');\n` +
        `    this.getAttribute('aria-label');\n` +
        `    this.querySelector('object')?.getAttribute('width');\n` +
        `  }\n` +
        `}\n`
    );
    const manifest = { modules: [{ path, declarations: [{ kind: 'class', name: 'Direct' }] }] };
    expect(reads(manifest)).toEqual(['Direct fixed', 'Direct identifier']);
  });

  it('follows this into a helper, one call deep', () => {
    write(
      'helper.ts',
      `export const selectionFrom = (element: Element) => ({\n` +
        `  section: element.getAttribute('section-identifier'),\n` +
        `  deeper: deeper(element)\n` +
        `});\n` +
        `const deeper = (element: Element) => element.getAttribute('not-followed');\n`
    );
    const path = write(
      'helped.ts',
      `import { selectionFrom } from './helper';\n` +
        `export class Helped extends HTMLElement {\n` +
        `  count() { return selectionFrom(this); }\n` +
        `}\n`
    );
    const manifest = { modules: [{ path, declarations: [{ kind: 'class', name: 'Helped' }] }] };
    expect(reads(manifest)).toEqual(['Helped section-identifier (read through selectionFrom())']);
  });

  it("reads a custom element's @property chain, leaving out attribute: false and @internal", () => {
    const path = write(
      'props.ts',
      `import { LitElement, property } from './lit';\n` +
        `class Base extends LitElement {\n` +
        `  @property() inherited = '';\n` +
        `}\n` +
        `export class Props extends Base {\n` +
        `  @property({ type: String }) maxChoices = '';\n` +
        `  @property({ attribute: 'response-identifier' }) responseIdentifier = '';\n` +
        `  @property({ attribute: false }) state = '';\n` +
        `  /** @internal */\n` +
        `  @property() hidden2 = '';\n` +
        `  plain = '';\n` +
        `}\n` +
        `export class Untagged extends Base {}\n`
    );
    const manifest = {
      modules: [
        {
          path,
          declarations: [
            { kind: 'class', name: 'Props', tagName: 'x-props' },
            { kind: 'class', name: 'Untagged' }
          ]
        }
      ]
    };
    expect(reads(manifest)).toEqual([
      'Props inherited (@property in Base)',
      'Props maxchoices (@property in Props)',
      'Props response-identifier (@property in Props)'
    ]);
  });
});

describe('custom-elements.json', () => {
  const manifest: Manifest = JSON.parse(readFileSync(resolve(repoRoot, 'custom-elements.json'), 'utf8'));

  // An element that extends a mixin applied to a `const` (`class X extends M(Base)` with
  // `const Base = N(Interaction)`) inherits nothing in the manifest; this is where that shows.
  it('lists every attribute an element handles', () => {
    const reads = attributeReads(manifest);
    expect(reads.length).toBeGreaterThan(300);
    expect(undeclaredReads(reads, manifest)).toEqual([]);
  }, 60_000);
});
