import { readFileSync } from 'fs';
import { resolve } from 'path';

import { describe, expect, it } from 'vitest';

import { membersOf, repoRoot } from './host-api-members';

/**
 * Every property `plans/host-api.md` lists for `<qti-test>` and `<qti-item>` appears for that tag
 * in the custom-elements manifest (issue #551). The JSX types the umbrella publishes are written
 * from that manifest, so a property missing here is a prop a React host cannot set in JSX.
 *
 * Properties are checked by name, the first column. The attribute next to one is not checked
 * here; the stories spec (`host-api-stories.spec.ts`) covers the attribute's story.
 *
 * `GAPS` lists the listed properties the code does not have yet, each with why. It only shrinks:
 * a property that gets built must leave it, so the check then covers it.
 */

const PHASE_8 = 'not built: roadmap 5 phase 8 (`<qti-item>` has the shape of `<qti-test>`)';

const GAPS: Record<string, string> = {
  'qti-item src': PHASE_8,
  'qti-item xml': PHASE_8,
  'qti-item state': PHASE_8,
  'qti-item disabled': 'not built on `<qti-item>`: the property exists on the inner item only',
  'qti-item readonly': 'not built on `<qti-item>`: the property exists on the inner item only',
  'qti-item postLoadTransformCallback': PHASE_8
};

/** The manifest, by tag: every declaration that carries each tag. */
const manifest = JSON.parse(readFileSync(resolve(repoRoot, 'custom-elements.json'), 'utf8')) as {
  modules: { declarations?: { tagName?: string; name: string; members?: { name: string }[] }[] }[];
};

const declarationsOf = (tagName: string) =>
  manifest.modules.flatMap(module =>
    (module.declarations ?? []).filter(declaration => declaration.tagName === tagName)
  );

const membersByTag = (tagName: string) =>
  declarationsOf(tagName).map(declaration => new Set((declaration.members ?? []).map(member => member.name)));

const hostApi = readFileSync(resolve(repoRoot, 'plans/host-api.md'), 'utf8');

/** The property rows of the two element sections: owner, property name, and the gap id. */
const properties = membersOf(hostApi).filter(
  member =>
    member.section.secondColumnIsAName && (member.section.owner === 'qti-test' || member.section.owner === 'qti-item')
);

/** Listed properties that are not gaps, with the tag each one must appear on. */
const expected = properties.map(member => ({ id: member.id, tag: `${member.section.owner}`, name: member.names[0] }));

const missing = expected
  .filter(({ id, tag, name }) => !(id in GAPS) && membersByTag(tag).some(members => !members.has(name)))
  .map(({ id }) => id);

const built = (id: string) => {
  const [tag, name] = id.split(' ');
  return membersByTag(tag).every(members => members.has(name));
};

describe('custom-elements manifest lists the properties host-api.md lists', () => {
  it('reads the properties of both element sections', () => {
    const ids = properties.map(member => member.id);
    expect(ids).toEqual(
      expect.arrayContaining(['qti-test startAt', 'qti-test state', 'qti-test clock', 'qti-item view'])
    );
  });

  it('lists every listed property of <qti-test> and <qti-item> in the manifest', () => {
    expect(missing).toEqual([]);
  });

  it('keeps no gap that the manifest now lists (take it off the list)', () => {
    expect(Object.keys(GAPS).filter(id => built(id))).toEqual([]);
  });

  it('lists no gap that host-api.md no longer has', () => {
    const ids = new Set(properties.map(member => member.id));
    expect(Object.keys(GAPS).filter(id => !ids.has(id))).toEqual([]);
  });
});
