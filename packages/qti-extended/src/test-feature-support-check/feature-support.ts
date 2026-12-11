/**
 * What a browser must support to run a test with qti-components, checked by capability and
 * behaviour, never by browser name (roadmap B3). The version shown next to the result is for the
 * reader only; it decides nothing.
 *
 * `required`: without it the test does not run reliably (colours, controls, answers, a dropdown).
 * `optional`: without it something still works, but not as intended.
 *
 * Not listed, because a fallback covers it: `:state()` (the custom-state shim in qti-base and the
 * `[data-state~=…]` arms in the theme) and Observable (the polyfill in the drag-and-drop mixin).
 * The minimums come from running the suites in Chrome for Testing 120 and 125 (2026-12-11).
 */

/** Whether a test needs a feature to run reliably (`required`) or only to work as intended (`optional`). @public */
export type FeatureLevel = 'required' | 'optional';

/** The outcome of the check: everything, only the required features, or not even those. @public */
export type SupportStatus = 'supported' | 'limited' | 'unsupported';

/** One checked feature. @public */
export interface FeatureResult {
  /** A stable name for the feature, for a host that logs the result. */
  readonly id: string;
  /** What it is and what needs it, in English. */
  readonly label: string;
  /** Whether the test needs it to run reliably, or only to work as intended. */
  readonly level: FeatureLevel;
  /** Whether this browser has it. */
  readonly supported: boolean;
}

interface FeatureCheck {
  readonly id: string;
  readonly label: string;
  readonly level: FeatureLevel;
  readonly check: () => boolean;
}

const supports = (property: string, value: string): boolean => {
  try {
    return CSS.supports(property, value);
  } catch {
    return false;
  }
};

const supportsSelector = (selector: string): boolean => {
  try {
    return CSS.supports(`selector(${selector})`);
  } catch {
    return false;
  }
};

/**
 * Standardised CSS `zoom` (Chrome 128): an element's box reports its zoomed size. Graphic gap match
 * scales its tiles with `zoom`; before the standard a tile dropped on a scaled graphic misses its
 * hotspot.
 */
const zoomIsStandard = (): boolean => {
  if (!document.body) return true;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;top:0;left:0;width:10px;height:10px;zoom:2;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return Math.round(width) === 20;
};

const FEATURES: readonly FeatureCheck[] = [
  {
    id: 'element-internals',
    label: 'ElementInternals: the response and validity of every interaction',
    level: 'required',
    check: () =>
      'attachInternals' in HTMLElement.prototype &&
      'ElementInternals' in globalThis &&
      'setValidity' in ElementInternals.prototype
  },
  {
    id: 'light-dark',
    label: "CSS light-dark(): the theme's colours",
    level: 'required',
    check: () => supports('color', 'light-dark(#000, #fff)')
  },
  {
    id: 'round',
    label: 'CSS round(): the size of check boxes and radio buttons',
    level: 'required',
    check: () => supports('width', 'round(1px, 2px)')
  },
  {
    id: 'anchor-positioning',
    label: 'CSS anchor positioning: the dropdown of an inline choice, the numbers of a graphic order',
    level: 'required',
    check: () => supports('anchor-name', '--qc-probe')
  },
  {
    id: 'popover',
    label: 'Popover: the dropdown of an inline choice',
    level: 'required',
    check: () => 'popover' in HTMLElement.prototype
  },
  {
    id: 'scope',
    label: "CSS @scope: an item's own stylesheet",
    level: 'required',
    check: () => 'CSSScopeRule' in globalThis
  },
  {
    id: 'color-mix',
    label: 'CSS color-mix(): fills, borders and verdict colours',
    level: 'required',
    check: () => supports('color', 'color-mix(in oklab, #000, #fff)')
  },
  {
    id: 'cascade-layers',
    label: "CSS cascade layers: the order of the theme's rules",
    level: 'required',
    check: () => 'CSSLayerBlockRule' in globalThis
  },
  {
    id: 'nesting',
    label: "CSS nesting: the components' styles",
    level: 'required',
    check: () => 'cssRules' in CSSStyleRule.prototype
  },
  {
    id: 'has',
    label: 'CSS :has(): styles that depend on what an element contains',
    level: 'required',
    check: () => supportsSelector(':has(a)')
  },
  {
    id: 'container-queries',
    label: 'CSS container queries: the QTI layout classes',
    level: 'required',
    check: () => 'CSSContainerRule' in globalThis
  },
  {
    id: 'position-try',
    label: 'CSS position-try-fallbacks: an inline-choice dropdown opens upwards at the bottom of the screen',
    level: 'optional',
    check: () => supports('position-try-fallbacks', 'flip-block')
  },
  {
    id: 'standard-zoom',
    label: 'Standard CSS zoom: dragging a tile onto a scaled graphic (graphic gap match)',
    level: 'optional',
    check: zoomIsStandard
  }
];

/** Runs every check. A check that throws counts as unsupported. */
export function checkFeatureSupport(): FeatureResult[] {
  return FEATURES.map(({ id, label, level, check }) => {
    let supported: boolean;
    try {
      supported = check();
    } catch {
      supported = false;
    }
    return { id, label, level, supported };
  });
}

/** `unsupported` when a required feature is missing, `limited` when only optional ones are. */
export function supportStatus(results: readonly FeatureResult[]): SupportStatus {
  const missing = results.filter(result => !result.supported);
  if (missing.some(result => result.level === 'required')) return 'unsupported';
  return missing.length > 0 ? 'limited' : 'supported';
}

interface NavigatorUAData {
  readonly brands?: ReadonlyArray<{ brand: string; version: string }>;
}

/** The browser and its major version, for display only ("Chrome 125", "Safari 17.4"). */
export function browserLabel(nav: Navigator = navigator): string {
  const brands = (nav as Navigator & { userAgentData?: NavigatorUAData }).userAgentData?.brands?.filter(
    ({ brand }) => !/not.?a.?brand/i.test(brand)
  );
  const brand = brands?.find(({ brand }) => brand !== 'Chromium') ?? brands?.[0];
  if (brand) return `${brand.brand} ${brand.version}`;

  const ua = nav.userAgent;
  const match =
    ua.match(/(Edg|Firefox|Chrome)\/(\d+)/) ?? (/Safari\//.test(ua) ? ua.match(/(Version)\/(\d+(?:\.\d+)?)/) : null);
  if (!match) return ua;
  const name = { Edg: 'Edge', Version: 'Safari' }[match[1]] ?? match[1];
  return `${name} ${match[2]}`;
}
