import { readFileSync } from 'fs';
import { resolve } from 'path';

import { describe, expect, it } from 'vitest';

import { filterPublicMembers, isQtiElement, OWN_QTI_TAGS } from './public-members-plugin.mjs';

type Member = { kind: string; name?: string; privacy?: string; static?: boolean; attribute?: string };
type Declaration = { kind: string; name: string; tagName?: string; members?: Member[] };
type Manifest = { modules: { path: string; declarations?: Declaration[] }[] };

const repoFile = (path: string) => resolve(import.meta.dirname, '../..', path);

function manifestOf(...declarations: Declaration[]): Manifest {
  return { modules: [{ path: 'packages/x/src/x.ts', declarations }] };
}

describe('filterPublicMembers', () => {
  it('drops private, protected, #private and static members from every class', () => {
    const manifest = manifestOf({
      kind: 'class',
      name: 'Base',
      members: [
        { kind: 'field', name: 'shown' },
        { kind: 'field', name: 'open', privacy: 'public' },
        { kind: 'field', name: 'secret', privacy: 'private' },
        { kind: 'method', name: 'render', privacy: 'protected' },
        { kind: 'field', name: '#internals', privacy: 'private' },
        { kind: 'field', name: 'styles', static: true }
      ]
    });

    filterPublicMembers(manifest);

    expect(manifest.modules[0].declarations![0].members!.map(m => m.name)).toEqual(['shown', 'open']);
  });

  it('drops a symbol-keyed member, which reaches the manifest with no name or as `[KEY]`', () => {
    const manifest = manifestOf({
      kind: 'class',
      name: 'Test',
      members: [
        { kind: 'field', name: 'view' },
        { kind: 'field' },
        { kind: 'field', name: '' },
        { kind: 'field', name: '[SESSION_CONTEXT]' }
      ]
    });

    filterPublicMembers(manifest);

    expect(manifest.modules[0].declarations![0].members!.map(m => m.name)).toEqual(['view']);
  });

  it('keeps only the attribute-backed members of a QTI element', () => {
    const manifest = manifestOf({
      kind: 'class',
      name: 'QtiChoiceInteraction',
      tagName: 'qti-choice-interaction',
      members: [
        { kind: 'field', name: 'maxChoices', attribute: 'max-choices' },
        { kind: 'field', name: 'response' },
        { kind: 'method', name: 'validate' }
      ]
    });

    filterPublicMembers(manifest);

    expect(manifest.modules[0].declarations![0].members!.map(m => m.name)).toEqual(['maxChoices']);
  });

  it('keeps the public members of our own elements, qti-test and qti-item among them', () => {
    const manifest = manifestOf(
      { kind: 'class', name: 'QtiTest', tagName: 'qti-test', members: [{ kind: 'field', name: 'qtiContext' }] },
      { kind: 'class', name: 'TestLock', tagName: 'test-lock', members: [{ kind: 'method', name: 'unlock' }] }
    );

    filterPublicMembers(manifest);

    expect(manifest.modules[0].declarations!.map(d => d.members!.map(m => m.name))).toEqual([
      ['qtiContext'],
      ['unlock']
    ]);
  });
});

/**
 * The generated manifest (`pnpm run cem`; vitest.config.ts generates it when it is missing) against
 * plans/host-api.md, which decides what hosts may use.
 */
describe('custom-elements.json', () => {
  const manifest: Manifest = JSON.parse(readFileSync(repoFile('custom-elements.json'), 'utf8'));
  const hostApi = readFileSync(repoFile('plans/host-api.md'), 'utf8');
  // The reference part of the page: from the top to "## Size", without the table of what a host
  // may not do (it names internals). The decisions and open questions below it mention internals too.
  const reference = hostApi
    .slice(0, hostApi.indexOf('\n## Size\n'))
    .replace(/\n## What you may and may not do\n[\s\S]*?(?=\n## )/, '');
  // Every name it writes as code: `src`, `configContext`, `setOutcomes(outcomes)` → setOutcomes.
  const namesOnHostApi = new Set([...reference.matchAll(/`([A-Za-z_$][\w$]*)/g)].map(match => match[1]));
  // host-api-decisions.md → Decided: `updateAssessmentItemView(item, view)` on `qti-test` and `qti-item` is API
  // for subclasses (the corrections package overrides it), not `@internal`, and the page does not
  // name it in a table. Keep it public in the manifest; these are the only two exemptions.
  const SUBCLASS_API = new Set(['qti-test.updateAssessmentItemView', 'qti-item.updateAssessmentItemView']);

  it('finds the reference part of host-api.md', () => {
    expect(namesOnHostApi).toContain('unlock');
    expect(namesOnHostApi).not.toContain('updateAssessmentItemView');
  });

  const elements = manifest.modules.flatMap(moduleDoc =>
    (moduleDoc.declarations ?? []).filter(d => d.tagName).map(d => ({ ...d, path: moduleDoc.path }))
  );

  it('lists no private, protected, #private or static member', () => {
    const hidden = manifest.modules.flatMap(moduleDoc =>
      (moduleDoc.declarations ?? []).flatMap(d =>
        (d.members ?? [])
          .filter(m => m.static || m.name.startsWith('#') || (m.privacy && m.privacy !== 'public'))
          .map(m => `${d.name}.${m.name}`)
      )
    );
    expect(hidden).toEqual([]);
  });

  it('lists only the attribute-backed members of a QTI element', () => {
    const extra = elements
      .filter(isQtiElement)
      .flatMap(d => (d.members ?? []).filter(m => !m.attribute).map(m => `${d.tagName}.${m.name}`));
    expect(extra).toEqual([]);
  });

  it('lists only members host-api.md names on our own elements, apart from their attributes', () => {
    // An attribute-backed member of a control or plugin is its markup (labels, limits); the rest
    // is what a host would set from script, so the page has to name it.
    const unlisted = elements
      .filter(d => !isQtiElement(d))
      .flatMap(d =>
        (d.members ?? [])
          .filter(
            m =>
              (OWN_QTI_TAGS.has(d.tagName!) || !m.attribute) &&
              !namesOnHostApi.has(m.name) &&
              !SUBCLASS_API.has(`${d.tagName}.${m.name}`)
          )
          .map(m => `${d.tagName}.${m.name}`)
      );
    expect([...new Set(unlisted)]).toEqual([]);
  });
});
