import * as ts from 'typescript';
import { describe, expect, it } from 'vitest';

import { interfaceDocsPlugin } from './interface-docs-plugin.mjs';

type Member = { kind: string; name: string; description?: string };
type ModuleDoc = { path: string; declarations: { kind: string; name: string; members: Member[] }[] };

/** Runs the plugin's two phases over a source, as the analyzer does, on the module given. */
function run(source: string, moduleDoc: ModuleDoc) {
  const plugin = interfaceDocsPlugin();
  const file = ts.createSourceFile('x.ts', source, ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node) => {
    plugin.analyzePhase({ ts, node, moduleDoc });
    ts.forEachChild(node, visit);
  };
  visit(file);
  plugin.moduleLinkPhase({ moduleDoc });
  return moduleDoc.declarations[0].members;
}

const source = `
export interface IStateMixin {
  /** The candidate's state. */
  get state(): string;
  set state(value: string);
  /** @internal For the navigation only. */
  timing: number;
  clock: number;
}
declare class ProcessingInterface {
  /** A test-level outcome. */
  getOutcome(identifier: string): unknown;
}
`;

const moduleOf = (members: Member[]): ModuleDoc => ({
  path: 'packages/x/src/x.mixin.ts',
  declarations: [{ kind: 'mixin', name: 'StateMixin', members }]
});

describe('interfaceDocsPlugin', () => {
  it("gives a mixin's member the JSDoc of its interface, also from a declare class", () => {
    const members = run(
      source,
      moduleOf([
        { kind: 'field', name: 'state' },
        { kind: 'method', name: 'getOutcome' }
      ])
    );
    expect(members.map(member => member.description)).toEqual(["The candidate's state.", 'A test-level outcome.']);
  });

  it('keeps a description the member has of its own', () => {
    const members = run(source, moduleOf([{ kind: 'field', name: 'state', description: 'Its own.' }]));
    expect(members[0].description).toBe('Its own.');
  });

  it('copies nothing from an @internal member or one without JSDoc', () => {
    const members = run(
      source,
      moduleOf([
        { kind: 'field', name: 'timing' },
        { kind: 'field', name: 'clock' }
      ])
    );
    expect(members.map(member => member.description)).toEqual([undefined, undefined]);
  });
});
