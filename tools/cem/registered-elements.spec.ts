import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { relative, resolve } from 'path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { collectRegistrations, missingFromManifest, registrationFiles, repoRoot } from './registered-elements';

import type { Manifest, Registration } from './registered-elements';

/**
 * Every element a package registers is in the custom-elements manifest, with its tag (roadmap 5
 * phase 17: the QTI support matrix reads the manifest, so an element missing from it would show
 * as "not supported").
 */

/**
 * The correction variants re-register the interactions' tags with a subclass. The manifest keeps
 * one declaration per tag (the interaction's), so these pass when their tag is in it.
 */
const OVERRIDES = new Set(['packages/qti-corrections/src/elements.ts']);

const registration = (tag: string, ctor: string, source = 'packages/x/src/elements.ts'): Registration => ({
  tag,
  ctor,
  ctorModule: `packages/x/src/${tag}.ts`,
  source
});

const manifestOf = (...declarations: { name: string; tagName?: string; customElement?: boolean }[]): Manifest => ({
  modules: declarations.map(d => ({
    path: `packages/x/src/${d.tagName ?? d.name}.ts`,
    declarations: [{ kind: 'class', ...d }]
  }))
});

describe('missingFromManifest', () => {
  it('passes a registered class the manifest has as a custom element with that tag', () => {
    const manifest = manifestOf({ name: 'QtiFoo', tagName: 'qti-foo', customElement: true });
    expect(missingFromManifest([registration('qti-foo', 'QtiFoo')], manifest)).toEqual([]);
  });

  it('names a registered class the manifest does not have', () => {
    const manifest = manifestOf({ name: 'QtiFoo', tagName: 'qti-foo', customElement: true });
    expect(
      missingFromManifest([registration('qti-foo', 'QtiFoo'), registration('qti-bar', 'QtiBar')], manifest)
    ).toEqual([
      '<qti-bar>: QtiBar (packages/x/src/qti-bar.ts) is not in the manifest; registered in packages/x/src/elements.ts'
    ]);
  });

  it('names a class the manifest has without its tag', () => {
    const manifest = {
      modules: [{ path: 'packages/x/src/qti-bar.ts', declarations: [{ kind: 'class', name: 'QtiBar' }] }]
    };
    expect(missingFromManifest([registration('qti-bar', 'QtiBar')], manifest)).toHaveLength(1);
  });

  it('passes an override only when another class carries its tag', () => {
    const manifest = manifestOf({ name: 'QtiFoo', tagName: 'qti-foo', customElement: true });
    const overrides = new Set(['packages/y/src/elements.ts']);
    const fooVariant = {
      ...registration('qti-foo', 'QtiFooVariant', 'packages/y/src/elements.ts'),
      ctorModule: 'packages/y/src/v.ts'
    };
    const barVariant = {
      ...registration('qti-bar', 'QtiBarVariant', 'packages/y/src/elements.ts'),
      ctorModule: 'packages/y/src/v.ts'
    };

    expect(missingFromManifest([fooVariant], manifest, overrides)).toEqual([]);
    expect(missingFromManifest([fooVariant], manifest)).toHaveLength(1);
    expect(missingFromManifest([barVariant], manifest, overrides)).toHaveLength(1);
  });
});

describe('collectRegistrations', () => {
  let dir: string;
  const write = (name: string, text: string) => {
    const path = resolve(dir, name);
    writeFileSync(path, text);
    return path;
  };

  beforeAll(() => {
    // Inside the repo, so the repo's tsconfig resolves; removed afterwards.
    dir = mkdtempSync(resolve(repoRoot, 'tools/cem/.registrations-'));
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('follows a spread array into the module that declares it', () => {
    write(
      'a.ts',
      `export class A extends HTMLElement {}\nexport const aElements = [{ tag: 'x-a', ctor: A }] as const;\n`
    );
    write('b.ts', `export class B extends HTMLElement {}\n`);
    const elements = write(
      'elements.ts',
      `import { aElements } from './a';\nimport { B } from './b';\nexport const all = [...aElements, { tag: 'x-b', ctor: B }] as const;\n`
    );
    const register = write(
      'register.ts',
      `import { all } from './elements';\nfor (const { tag, ctor } of all) customElements.define(tag, ctor);\n`
    );

    const found = collectRegistrations([elements, register]).map(r => `${r.tag} ${r.ctor} ${r.ctorModule} ${r.source}`);
    const rel = (name: string) => relative(repoRoot, resolve(dir, name));
    expect(found).toEqual([
      `x-a A ${rel('a.ts')} ${rel('elements.ts')}`,
      `x-a A ${rel('a.ts')} ${rel('register.ts')}`,
      `x-b B ${rel('b.ts')} ${rel('elements.ts')}`,
      `x-b B ${rel('b.ts')} ${rel('register.ts')}`
    ]);
  });

  it('refuses an array whose tags it cannot read', () => {
    write('c.ts', `export class C extends HTMLElement {}\n`);
    const elements = write(
      'wide.ts',
      `import { C } from './c';\nexport const wide: { tag: string; ctor: typeof C }[] = [{ tag: 'x-c', ctor: C }];\n`
    );
    expect(() => collectRegistrations([elements])).toThrow(/as const/);
  });

  it('reads an empty array typed with a wide tag as no registrations', () => {
    const elements = write(
      'empty.ts',
      `export const none: readonly { tag: string; ctor: CustomElementConstructor }[] = [];\n`
    );
    expect(collectRegistrations([elements])).toEqual([]);
  });
});

describe('custom-elements.json', () => {
  const manifest: Manifest = JSON.parse(readFileSync(resolve(repoRoot, 'custom-elements.json'), 'utf8'));
  const files = registrationFiles();
  const registrations = collectRegistrations(files);

  it('reads something from every register.ts', () => {
    const registerFiles = files.map(f => relative(repoRoot, f)).filter(f => !f.endsWith('/elements.ts'));
    expect(registerFiles.length).toBeGreaterThan(30);
    const sources = new Set(registrations.map(r => r.source));
    // qti-base registers nothing today (`qtiBaseElements` is empty).
    expect(registerFiles.filter(f => !sources.has(f))).toEqual(['packages/qti-base/src/register.ts']);
  });

  it('has every registered element, with its tag', () => {
    expect(missingFromManifest(registrations, manifest, OVERRIDES)).toEqual([]);
  });
});
