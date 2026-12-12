import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * Registration is side-effect free (roadmap 5 phase 13, `.claude/rules/lit.md`): a class module
 * exports its class and defines nothing. Only a package's `register.ts` (which its root entry
 * imports) and the umbrella entries call `customElements.define`.
 *
 * The registry cannot be listed, so "unchanged" is checked twice: no `define` call while every
 * class module is imported, and no tag of any `/elements` list registered afterwards.
 *
 * One known exception, a feature test rather than an element: class modules import the
 * `@qti-components/base` root, whose `register.ts` defines a throwaway `custom-state-support-probe`
 * to classify `:state()` support. It is loaded before the snapshot.
 */
const classModules = import.meta.glob([
  '../../**/src/**/*.ts',
  // The entries that register: package roots, their `register.ts`, the umbrella's entries.
  '!../../*/src/index.ts',
  '!../../interactions/*/src/index.ts',
  '!../../**/src/**/register*.ts',
  '!../../qti-components/src/**',
  // Not class modules: specs, stories (which register their own fixtures), guide examples that
  // define their demo element, and the DOM-free delivery package.
  '!../../**/src/**/*.spec.ts',
  '!../../**/src/**/*.test.ts',
  '!../../**/src/**/*.stories.ts',
  '!../../**/src/**/stories/**',
  '!../../**/src/guides/**',
  '!../../**/src/**/*.d.ts',
  '!../../qti-delivery/**',
  '!../../**/node_modules/**'
]);

const nativeDefine = customElements.define;
const defined: string[] = [];

beforeAll(async () => {
  await import('@qti-components/base/register');
  customElements.define = function (this: CustomElementRegistry, tag: string, ...rest) {
    defined.push(tag);
    return nativeDefine.call(this, tag, ...rest);
  } as CustomElementRegistry['define'];
});

afterAll(() => {
  customElements.define = nativeDefine;
});

const elementLists = async () => {
  const [base, processing, content, item, test, interactions, corrections, extended] = await Promise.all([
    import('@qti-components/base/elements'),
    import('@qti-components/processing/elements'),
    import('@qti-components/elements/elements'),
    import('@qti-components/item/elements'),
    import('@qti-components/test/elements'),
    import('@qti-components/interactions/elements'),
    import('@qti-components/corrections/elements'),
    import('@qti-components/extended/elements')
  ]);
  return {
    standard: [
      ...base.qtiBaseElements,
      ...processing.qtiProcessingElements,
      ...content.qtiContentElements,
      ...item.qtiItemElements,
      ...test.qtiTestElements,
      ...interactions.qtiInteractionElements
    ],
    corrections: corrections.qtiCorrectionElements,
    extended: extended.qtiExtendedElements
  };
};

describe('side-effect-free registration', () => {
  it('importing every class module registers nothing', async () => {
    const paths = Object.keys(classModules);
    expect(paths.length).toBeGreaterThan(300);

    for (const path of paths) await classModules[path]();

    expect(defined).toEqual([]);
    const { standard, corrections, extended } = await elementLists();
    const registered = [...standard, ...corrections, ...extended]
      .map(({ tag }) => tag)
      .filter(tag => customElements.get(tag) !== undefined);
    expect(registered).toEqual([]);
  });

  it('the corrections and qti-extended subclasses define without a guard', async () => {
    const { corrections, extended } = await elementLists();
    const subclasses = [...corrections, ...extended];

    // Bare defines: one already taken would throw NotSupportedError.
    for (const { tag, ctor } of subclasses) customElements.define(tag, ctor);

    expect(defined).toEqual(subclasses.map(({ tag }) => tag));
    for (const { tag, ctor } of subclasses) expect(customElements.get(tag)).toBe(ctor);
  });
});
