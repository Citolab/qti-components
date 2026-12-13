import { readFileSync } from 'fs';
import { resolve } from 'path';

import { describe, expect, it } from 'vitest';

type Attribute = { name: string; fieldName?: string };
type Declaration = { kind: string; name: string; tagName?: string; attributes?: Attribute[] };
type Manifest = { modules: { path: string; declarations?: Declaration[] }[] };

const repoFile = (path: string) => resolve(import.meta.dirname, '../..', path);

describe('custom-elements.json', () => {
  const manifest: Manifest = JSON.parse(readFileSync(repoFile('custom-elements.json'), 'utf8'));
  const declarations = manifest.modules.flatMap(m => m.declarations ?? []);

  // HTML lowercases every attribute name it parses, so an attribute with a capital can never be set
  // from markup. Lit observes a property without an explicit `attribute` under its name lowercased,
  // but the analyzer writes the property name as it is (in open-wc's analyzer and wc-toolkit's
  // cem-generator alike), so the JSX types and a host's markup check offer a name that does nothing.
  it('lists no attribute name with a capital letter', () => {
    const named = declarations.flatMap(d =>
      (d.attributes ?? []).filter(a => /[A-Z]/.test(a.name)).map(a => `${d.tagName ?? d.name} ${a.name}`)
    );
    expect(named).toEqual([]);
  });

  // Attributes on our elements are kebab-case (CLAUDE.md, Names): a camelCase property backed by an
  // attribute names it, `attribute: 'show-correct-text'`, never Lit's run-together `showcorrecttext`.
  it('lists no camelCase property under its run-together lowercase name', () => {
    const html = new Set(['tabindex']); // the platform's own spelling
    const runTogether = declarations.flatMap(d =>
      (d.attributes ?? [])
        .filter(a => a.fieldName && /[A-Z]/.test(a.fieldName) && a.name === a.fieldName.toLowerCase())
        .filter(a => !html.has(a.name))
        .map(a => `${d.tagName ?? d.name} ${a.name}`)
    );
    expect(runTogether).toEqual([]);
  });

  it('lists the attributes plans/host-api.md names for the corrections buttons and qti-test', () => {
    const attributesOf = (tagName: string) =>
      declarations.filter(d => d.tagName === tagName).flatMap(d => (d.attributes ?? []).map(a => a.name));

    expect(attributesOf('test-show-correct-response')).toEqual(
      expect.arrayContaining(['show-correct-text', 'hide-correct-text', 'no-correct-response-text'])
    );
    expect(attributesOf('qti-test')).toContain('request-timeout');
  });
});
