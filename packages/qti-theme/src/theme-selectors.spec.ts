import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import itemCss from '@qti-components/theme/item-css';
import nativeCss from '@qti-components/theme/native-css';

/**
 * A browser drops a whole rule when one selector in its list is invalid, with no error: every
 * other selector of that rule silently stops matching too. `::part(cell):active ::part(control)`
 * (a combinator after a pseudo-element) once took the press of every choice's control with it, and
 * only surfaced when a Lightning CSS minifier refused the sheet. This asks the browser itself about
 * every selector of the built sheets.
 */
const invalidSelectors = (css: string) => {
  const invalid: string[] = [];
  postcss.parse(css).walkRules(rule => {
    // Keyframe stops (`from`, `50%`) are not selectors.
    if (rule.parent?.type === 'atrule' && /keyframes$/.test((rule.parent as postcss.AtRule).name)) return;
    for (const selector of rule.selectors) {
      // Another engine's prefixed selector is dropped here by design; autoprefixer gives it a rule of its own.
      if (/::?-(moz|ms|o)-/.test(selector)) continue;
      if (!CSS.supports(`selector(${selector})`)) invalid.push(selector);
    }
  });
  return invalid;
};

describe('theme selectors', () => {
  it.each([
    ['item.css', itemCss],
    ['native.css', nativeCss]
  ])('every selector in %s is one the browser accepts', (_name, css) => {
    expect(invalidSelectors(css)).toEqual([]);
  });
});
