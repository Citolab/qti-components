import { describe, expect, it } from 'vitest';

/**
 * The core does not know the corrections package (#245, roadmap 5 phase 3). Corrections are not QTI:
 * this package extends the core's elements, and the core builds, tests and documents itself as if it
 * did not exist. These checks fail when a core file names the package or one of its members, so the
 * core never quietly grows a dependency on it again.
 *
 * The core is every package except this one and the umbrella (which re-exports it by design, #245).
 * `qti-theme` is core too: the correction paint is this package's `corrections.css`, which a host
 * loads itself, and the theme only declares the layer it lands in.
 *
 * Allowed, because they are QTI or the shared vocabulary, not this package:
 * - the response declaration's correct response (`correctResponse`, `qti-correct-response`,
 *   `updateCorrectResponse`, `qti-set-correct-response`) and `show-solution`;
 * - the part and state vocabulary of qti-theme `CONTRACT.md` §3 (`answer-key`, `candidate-correct`,
 *   `::part(correction …)`), which the core forwards and aliases so that any subclass can use it;
 * - the protected extension points this package overrides (`afterAttemptEnded`,
 *   `activeAssessmentItem`, `interactionElements`, `afterResponseVariableUpdated`,
 *   `updateAssessmentItemView`), which are named for what they do.
 */

/** Anything that names the corrections package or one of its members. */
const NAMES = [
  /@qti-components\/corrections|qti-corrections/, // the package
  /\b(showCorrectResponse|showCandidateCorrection|toggleCandidateCorrection|candidateCorrection)\b/, // its members
  /\b(correctResponseMode|fullCorrectResponseOnlyWhenIncorrect|CorrectionConfig|CorrectResponseMode)\b/, // its options
  /correct-response-mode|full-correct-response|show-correct-response|show-candidate-correction/, // attributes and classes
  /\b(item|test)-(show-correct-response|show-candidate-correction|switch-correct-response-mode)\b/, // its controls and requests
  /\b[A-Z]\w*Correction\b|\b(CorrectResponse|CandidateCorrection|ChoiceCorrection|DragDropCorrection)Mixin\b/, // its classes
  /\[answer-key\]|part="answer-key/ // the attribute its answer-key clone carries; the element it fills
];

/** Files a later phase-3 PR moves out of the core. Shrink-only: never add to it. */
const PENDING: string[] = [];

const OUTSIDE_CORE = ['/packages/qti-corrections/', '/packages/qti-components/'];

/** The theme's correction layer: declared, so this package's sheet lands above the states, never filled. */
const CORRECTIONS_LAYER = 'qti-components.interactions.corrections';

const sources = import.meta.glob<string>(
  ['/packages/**/*.{ts,css}', '!**/node_modules/**', '!**/dist/**', '!**/*.d.ts'],
  { query: '?raw', import: 'default', eager: true }
);
const manifests = import.meta.glob<{
  name: string;
  dependencies?: object;
  devDependencies?: object;
  peerDependencies?: object;
}>(['/packages/*/package.json', '/packages/interactions/*/package.json'], { import: 'default', eager: true });

const isCore = (path: string) => !OUTSIDE_CORE.some(prefix => path.startsWith(prefix));

describe('the core does not know the corrections package', () => {
  it('scans the core (a moved folder must not leave this check empty)', () => {
    const core = Object.keys(sources).filter(isCore);
    expect(core.some(path => path.startsWith('/packages/qti-test/src/'))).toBe(true);
    expect(core.some(path => path.startsWith('/packages/interactions/order-interaction/src/'))).toBe(true);
    expect(Object.keys(manifests).filter(isCore).length).toBeGreaterThan(20);
  });

  it('no core package depends on it', () => {
    const dependents = Object.entries(manifests)
      .filter(([path]) => isCore(path))
      .filter(([, manifest]) =>
        [manifest.dependencies, manifest.devDependencies, manifest.peerDependencies].some(
          deps => deps && '@qti-components/corrections' in deps
        )
      )
      .map(([path]) => path);

    expect(dependents).toEqual([]);
  });

  it('no core file names it or its members, comments included', () => {
    const residue = Object.entries(sources)
      .filter(([path]) => isCore(path) && !PENDING.includes(path))
      .flatMap(([path, source]) =>
        source
          .split('\n')
          .map((text, index) => ({ path, line: index + 1, text: text.trim() }))
          .filter(({ text }) => NAMES.some(pattern => pattern.test(text)))
      )
      .map(({ path, line, text }) => `${path}:${line}  ${text}`);

    expect(residue).toEqual([]);
  });

  it('the theme declares the corrections layer but paints nothing in it', () => {
    const theme = Object.entries(sources).filter(([path]) => path.startsWith('/packages/qti-theme/src/'));
    expect(theme.length).toBeGreaterThan(20);

    const layerIndex = theme.find(([path]) => path.endsWith('/styles/qti-theme/index.css'))?.[1] ?? '';
    expect(layerIndex).toMatch(new RegExp(`@layer[^;{]*${CORRECTIONS_LAYER.replaceAll('.', '\\.')}[^;{]*;`));

    const filled = theme
      .filter(
        ([, source]) =>
          source.includes(`@layer ${CORRECTIONS_LAYER} {`) || source.includes(`layer(${CORRECTIONS_LAYER})`)
      )
      .map(([path]) => path);
    expect(filled).toEqual([]);
  });

  it('every pending file still exists (remove it from PENDING when it moves)', () => {
    for (const path of PENDING) expect(Object.keys(sources), path).toContain(path);
  });
});
