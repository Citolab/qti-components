import { readdirSync, readFileSync } from 'fs';
import { relative, resolve } from 'path';

/**
 * Reads the members `plans/host-api.md` promises and the stories that test them, for
 * `host-api-stories.spec.ts`. Node only: it reads the repo from disk.
 */

export const repoRoot = resolve(import.meta.dirname, '../..');

/** One reference section of host-api.md: whose members it lists and where their stories live. */
export type Section = {
  /** The heading, without the `#`s. */
  heading: string;
  /** Who the member belongs to, the first word of its id (`qti-test startAt`). */
  owner: string;
  /** Repo paths that may hold a story (or, for functions, a spec) that tests the member. */
  testedIn: RegExp;
  /** Whether the second column holds a name too (the attribute next to the property). */
  secondColumnIsAName?: boolean;
};

const QTI_TEST_STORIES = /\/qti-test(\.[\w-]+)?\.(api|config)\.stories\.ts$|\/corrections\.api\.stories\.ts$/;
const QTI_ITEM_STORIES = /\/qti-item(\.[\w-]+)?\.(api|config)\.stories\.ts$|\/corrections\.api\.stories\.ts$/;

/**
 * The reference sections, top to bottom. Hooks and "Checked against Kennisnet" are left out: they
 * list members the sections here already have. Delivery options likewise: both hosts' property
 * tables list them.
 */
export const SECTIONS: Section[] = [
  {
    heading: '`<qti-test>` properties and attributes',
    owner: 'qti-test',
    testedIn: QTI_TEST_STORIES,
    secondColumnIsAName: true
  },
  { heading: '`<qti-test>` methods', owner: 'qti-test', testedIn: QTI_TEST_STORIES },
  {
    heading: 'Functions from `@qti-components/test`',
    owner: '@qti-components/test',
    testedIn: /^packages\/qti-test\/.*(\.api\.stories\.ts|\.spec\.ts)$/
  },
  {
    heading: 'The item you get from `item(id)` (and from `qti-item.item`)',
    owner: 'item',
    testedIn: /\/(qti-test|qti-item)(\.[\w-]+)?\.api\.stories\.ts$/
  },
  { heading: '`<qti-test>` events you listen to', owner: 'qti-test', testedIn: QTI_TEST_STORIES },
  { heading: '`<qti-test>` events you send', owner: 'qti-test', testedIn: QTI_TEST_STORIES },
  {
    heading: '`<qti-item>` properties and attributes',
    owner: 'qti-item',
    testedIn: QTI_ITEM_STORIES,
    secondColumnIsAName: true
  },
  { heading: '`<qti-item>` methods', owner: 'qti-item', testedIn: QTI_ITEM_STORIES },
  { heading: '`<qti-item>` events you listen to', owner: 'qti-item', testedIn: QTI_ITEM_STORIES },
  { heading: '`<qti-item>` events you send', owner: 'qti-item', testedIn: QTI_ITEM_STORIES },
  {
    heading: 'Placement elements',
    owner: 'test-container',
    testedIn: /\/(test-container|item-container)(\.[\w-]+)?\.api\.stories\.ts$/
  },
  {
    heading: '`<template item-ref>` in `<qti-test>`',
    owner: 'item-ref-template',
    testedIn: /\/qti-test(\.[\w-]+)?\.api\.stories\.ts$/
  },
  {
    heading: '`<test-stamp>` (`@qti-components/extended`)',
    owner: 'test-stamp',
    testedIn: /\/test-stamp(\.[\w-]+)?\.api\.stories\.ts$/
  },
  {
    heading: '`<test-lock>` (`@qti-components/extended`)',
    owner: 'test-lock',
    testedIn: /\/test-lock(\.[\w-]+)?\.api\.stories\.ts$/
  },
  {
    heading: 'Test plugins',
    owner: 'test-plugins',
    testedIn: /\/test-[\w-]+(\.[\w-]+)?\.api\.stories\.ts$/
  }
];

const PHASE_8 = 'not built: roadmap 5 phase 8 (`<qti-item>` has the shape of `<qti-test>`)';
const PHASE_9 = 'not built: roadmap 5 phase 9 (hooks, `reset`)';
const PHASE_22 = 'not built: roadmap 5 phase 22 (hooks are events, 10.x)';

/**
 * The members `host-api.md` lists that have no contract story today, each with why, by member id.
 * A reason that starts with `not built` means the code does not have the member yet: the API
 * reference shows it as planned, with the text from `host-api.md`. Only shrinks (see
 * `host-api-stories.spec.ts`).
 */
export const GAPS: Record<string, string> = {
  'qti-test requestTimeout': 'not built: the property exists, but nothing reads it',
  'qti-test endAttempt': 'not built: only the `qc-test-end-attempt` request today',
  'qti-test reset': PHASE_9,
  'qti-test item': 'not built: `computedContext.itemElement(instance)` today',
  'item refIdentifier': 'not built: `assessmentItemRefId` today',
  'qti-test qc-item-feedback-show': 'not built under this name: `qc-feedback-show` today',
  'qti-test qc-item-feedback-hidden': 'not built under this name: `qc-feedback-hide` today',
  'qti-test qc-item-answer-key-shown': PHASE_9,
  'qti-test qc-item-correction-shown': PHASE_9,
  'qti-test qc-item-rubric-place': 'not built under this name: `qc-item-rubric-placement` today',
  'qti-test qc-test-transform': PHASE_22,
  'qti-test qc-item-transform': PHASE_22,
  'qti-item qc-item-transform': PHASE_22,
  'qti-item src': PHASE_8,
  'qti-item xml': PHASE_8,
  'qti-item state': PHASE_8,
  'qti-item disabled': PHASE_8,
  'qti-item readonly': PHASE_8,
  'qti-item postLoadTransformCallback': PHASE_8,
  'qti-item endAttempt': PHASE_8,
  'qti-item getOutcome': 'not built on `<qti-item>`: `getOutcome()` exists on the inner item only',
  'qti-item showSolution': PHASE_8,
  'qti-item reset': PHASE_9,
  'qti-item item': PHASE_8,
  'qti-item qc-item-loaded': PHASE_8,
  'qti-item qc-item-load-failed': PHASE_8,
  'qti-item qc-item-state-changed': PHASE_8,
  'qti-item qc-item-feedback-show': 'not built under this name: `qc-feedback-show` today',
  'qti-item qc-item-feedback-hidden': 'not built under this name: `qc-feedback-hide` today',
  'qti-item qc-item-answer-key-shown': PHASE_9,
  'qti-item qc-item-correction-shown': PHASE_9,
  'qti-item qc-item-rubric-place': 'not built under this name: `qc-item-rubric-placement` today',
  'qti-item qc-item-end-attempt': PHASE_8,
  'qti-item qc-item-set-outcomes': PHASE_8,
  'qti-item qc-item-switch-view': 'not built under this name: `item-switch-view` today',
  'qti-item qc-item-show-correct-response': 'not built under this name: `item-show-correct-response` today',
  'qti-item qc-item-show-candidate-correction': 'not built under this name: `item-show-candidate-correction` today'
};

/** Whether the code has the member yet: a gap whose reason says it is not built. */
export const isPlanned = (id: string) => GAPS[id]?.startsWith('not built') ?? false;

export type Member = {
  /** `owner name`, as the gap list spells it: `qti-test startAt`, `qti-test navigateTo`. */
  id: string;
  section: Section;
  /** Every spelling a story may use for it: the property and its attribute. */
  names: string[];
  /** What a file must contain to name it; see `patternsFor`. */
  patterns: RegExp[];
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `navigateTo(type, id?)` → `navigateTo`; `item` (getter) → `item`; `debug` (attribute) → `debug`. */
function nameIn(cell: string): { name: string; isMethod: boolean } | undefined {
  const code = /`([^`]+)`/.exec(cell)?.[1];
  if (!code) return undefined;
  if (code.startsWith('<')) return { name: code, isMethod: false };
  return { name: code.replace(/\(.*$/, '').trim(), isMethod: code.includes('(') };
}

/**
 * How a test names a member. A method or function is called: `navigateTo(`, and a one-word one on
 * something, `.submit(`. A one-word property (`src`, `view`, `debug`) is read or set (`.src`),
 * written in a tag (`<test-stamp debug>`) or read in a stamp template (`{{ view }}`), since the
 * bare word is everywhere. An element is its tag, `<test-item-link`, and `<template><style>` is
 * the two in a row. Any other name (`startAt`, `start-at`, `qc-test-loaded`, `test.title`) is
 * distinctive alone.
 */
function patternsFor(name: string, isMethod: boolean): RegExp[] {
  const word = escape(name);
  if (name.startsWith('<')) {
    const tags = name.match(/<[\w-]+/g) ?? [];
    return [new RegExp(tags.map(escape).join('[^>]*>\\s*'))];
  }
  const oneWord = /^[a-z]+$/.test(name);
  if (isMethod) return [new RegExp(oneWord ? `\\.${word}\\(` : `(?<![\\w$-])${word}\\(`)];
  if (oneWord) {
    return [
      new RegExp(`\\.${word}(?![\\w'"\`-])`), // read or set: `.src`, not the `.xml'` of a file name
      new RegExp(`<[\\w-]+\\s[^>]*(?<![\\w.-])${word}(?=[\\s=>])`), // written in a tag: `<qti-test view="scorer">`
      new RegExp(`\\{\\{\\s*${word}(?![\\w-])`) // read in a stamp template: `{{ view }}`
    ];
  }
  return [new RegExp(`(?<![\\w-])${word}(?![\\w-])`)];
}

export function membersOf(hostApi: string): Member[] {
  const lines = hostApi.split('\n');
  const members: Member[] = [];
  for (const section of SECTIONS) {
    const start = lines.findIndex(line => /^#{2,3} /.test(line) && line.replace(/^#+ /, '') === section.heading);
    if (start === -1) throw new Error(`host-api.md has no section "${section.heading}"`);
    for (const line of lines.slice(start + 1)) {
      if (/^#{2,3} /.test(line)) break;
      if (!line.startsWith('| `')) continue;
      const cells = line.split('|').slice(1, -1);
      const first = nameIn(cells[0]);
      if (!first) continue;
      const spellings = [first];
      const second = section.secondColumnIsAName ? nameIn(cells[1]) : undefined;
      if (second && second.name !== first.name) spellings.push(second);
      members.push({
        id: `${section.owner} ${first.name}`,
        section,
        names: spellings.map(s => s.name),
        patterns: spellings.flatMap(s => patternsFor(s.name, s.isMethod))
      });
    }
  }
  return members;
}

/** Every story and spec file under `packages/` and `apps/`, by repo path. */
export function testFiles(): Map<string, string> {
  const files = new Map<string, string>();
  for (const top of ['packages', 'apps']) {
    for (const entry of readdirSync(resolve(repoRoot, top), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !/\.(stories|spec)\.ts$/.test(entry.name)) continue;
      const path = relative(repoRoot, resolve(entry.parentPath, entry.name));
      if (/(^|\/)(node_modules|dist)\//.test(path)) continue;
      files.set(path, readFileSync(resolve(repoRoot, path), 'utf8'));
    }
  }
  return files;
}

/** The files, of those the member's section allows, that name the member. */
export function filesNaming(member: Member, files: Map<string, string>): string[] {
  return [...files]
    .filter(([path]) => member.section.testedIn.test(path))
    .filter(([, text]) => member.patterns.some(pattern => pattern.test(text)))
    .map(([path]) => path);
}
