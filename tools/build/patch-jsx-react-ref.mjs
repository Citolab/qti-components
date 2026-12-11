/**
 * Widens the `ref` prop in the generated JSX types so React refs type-check.
 *
 * @wc-toolkit/jsx-types emits `ref?: T | ((e: T) => void)` on every custom element — the
 * element itself, or a callback taking it. That is right for a Lit template and wrong for
 * React, which also accepts a RefObject and assigns `.current` itself. The runtime has
 * always been fine; only the declared type disagreed, so every `ref={someReactRef}` was an
 * error and consumers had to cast at each call site.
 *
 * It cannot be fixed downstream: the generator emits `declare module "react"` AND
 * `declare global`, both `interface IntrinsicElements extends CustomElements {}`, and a
 * consumer's own augmentation merges rather than replaces — a widened `ref` loses.
 * The plugin exposes no option for this (see JsxTypesOptions), hence patching its output.
 *
 * `jsxReactRefPlugin` in cem.config.mjs runs this right after the JSX types are written, so every
 * `cem` run (each package's build, `pnpm run lint`, Storybook's watch) leaves them patched. It is not
 * a build step of its own: one `cem` run writes the JSX types of every package, so a per-package
 * step patched only its own file and left the other one unpatched (issue #549).
 *
 * Drop this once @wc-toolkit/jsx-types types `ref` for React itself.
 */
import { readFileSync, writeFileSync } from 'node:fs';

/*
 * The generator has emitted two shapes so far, so both are recognised. 1.5.x emitted the
 * bare union; 1.8.0 parenthesised it and added `| undefined`. Neither admits a RefObject,
 * so the patch stays needed either way — only the text to match moved.
 */
const REF_SHAPES = ['ref?: T | ((e: T) => void);', 'ref?: (T | ((e: T) => void)) | undefined;'];

const WIDENED = ' | { current: T | null } | null';

/* Insert the RefObject arm just inside the closing `;` (or `| undefined;`) of whichever shape matched. */
const widen = shape =>
  shape.endsWith(') | undefined;')
    ? shape.replace(') | undefined;', `${WIDENED}) | undefined;`)
    : shape.replace(';', `${WIDENED};`);

/**
 * Widens `ref` in one generated JSX types file, in place.
 *
 * Throws when the file holds no known `ref` declaration: if a @wc-toolkit/jsx-types upgrade
 * reshapes the template, the `cem` run must stop and someone must re-check whether the patch is
 * still needed, rather than ship unpatched types that only break in consumer projects.
 *
 * @param {string} file path of the generated `.d.ts`
 */
export function patchJsxReactRef(file) {
  const source = readFileSync(file, 'utf8');
  const matched = REF_SHAPES.find(shape => source.includes(shape));

  if (!matched) {
    /* Already patched, or the template moved again. Tell those apart before failing. */
    if (REF_SHAPES.some(shape => source.includes(widen(shape)))) {
      console.log(`patch-jsx-react-ref: ${file} already patched`);
      return;
    }
    throw new Error(
      `patch-jsx-react-ref: no known ref declaration found in ${file}.\n` +
        `Looked for:\n${REF_SHAPES.map(shape => `  ${shape}`).join('\n')}\n` +
        'The generator template probably changed — re-check whether this patch is still needed.'
    );
  }

  const count = source.split(matched).length - 1;
  writeFileSync(file, source.split(matched).join(widen(matched)));
  console.log(`patch-jsx-react-ref: widened ${count} ref declaration(s) in ${file}`);
}
