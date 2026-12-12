import { readFileSync } from 'fs';
import { resolve } from 'path';

import { describe, expect, it } from 'vitest';

import { lowercaseDefaultAttributes } from './lit-attribute-names-plugin.mjs';

type Attribute = { name: string; fieldName?: string };
type Member = { kind: string; name: string; attribute?: string };
type Declaration = { kind: string; name: string; tagName?: string; attributes?: Attribute[]; members?: Member[] };
type Manifest = { modules: { path: string; declarations?: Declaration[] }[] };

const repoFile = (path: string) => resolve(import.meta.dirname, '../..', path);

function manifestOf(...declarations: Declaration[]): Manifest {
  return { modules: [{ path: 'packages/x/src/x.ts', declarations }] };
}

describe('lowercaseDefaultAttributes', () => {
  it('writes the attribute of a property without an explicit name as Lit observes it: lowercased', () => {
    const manifest = manifestOf({
      kind: 'class',
      name: 'X',
      tagName: 'test-x',
      attributes: [{ name: 'showCorrectText', fieldName: 'showCorrectText' }],
      members: [{ kind: 'field', name: 'showCorrectText', attribute: 'showCorrectText' }]
    });

    lowercaseDefaultAttributes(manifest);

    const declaration = manifest.modules[0].declarations![0];
    expect(declaration.attributes![0].name).toBe('showcorrecttext');
    expect(declaration.members![0].attribute).toBe('showcorrecttext');
  });

  it('leaves an explicit attribute name as it is', () => {
    const manifest = manifestOf({
      kind: 'class',
      name: 'X',
      tagName: 'test-x',
      attributes: [{ name: 'request-timeout', fieldName: 'requestTimeout' }],
      members: [{ kind: 'field', name: 'requestTimeout', attribute: 'request-timeout' }]
    });

    lowercaseDefaultAttributes(manifest);

    const declaration = manifest.modules[0].declarations![0];
    expect(declaration.attributes![0].name).toBe('request-timeout');
    expect(declaration.members![0].attribute).toBe('request-timeout');
  });
});

describe('custom-elements.json', () => {
  const manifest: Manifest = JSON.parse(readFileSync(repoFile('custom-elements.json'), 'utf8'));
  const declarations = manifest.modules.flatMap(m => m.declarations ?? []);

  // HTML lowercases every attribute name it parses, so an attribute with a capital can never be set
  // from markup; the JSX types and editor autocomplete written from the manifest would offer a name
  // that does nothing.
  it('lists no attribute name with a capital letter', () => {
    const named = declarations.flatMap(d =>
      (d.attributes ?? []).filter(a => /[A-Z]/.test(a.name)).map(a => `${d.tagName ?? d.name} ${a.name}`)
    );
    expect(named).toEqual([]);
  });

  it('lists the attributes plans/host-api.md names for the corrections buttons and qti-test', () => {
    const attributesOf = (tagName: string) =>
      declarations.filter(d => d.tagName === tagName).flatMap(d => (d.attributes ?? []).map(a => a.name));

    expect(attributesOf('test-show-correct-response')).toEqual(
      expect.arrayContaining(['showcorrecttext', 'hidecorrecttext', 'nocorrectresponsetext'])
    );
    expect(attributesOf('qti-test')).toContain('request-timeout');
  });
});
