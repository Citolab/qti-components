/** The test elements selection and ordering read, by their QTI 3 local name. */

export const isLocal = (el: Element, name: string): boolean => el.localName === name;

export const isItemRef = (el: Element): boolean => isLocal(el, 'qti-assessment-item-ref');

export const isSection = (el: Element): boolean => isLocal(el, 'qti-assessment-section');

export const attrIsTrue = (el: Element, ...names: string[]): boolean =>
  names.some(n => {
    const v = (el.getAttribute(n) ?? '').trim().toLowerCase();
    return v === 'true' || v === '1';
  });

export const attrIsFalse = (el: Element, ...names: string[]): boolean =>
  names.some(n => {
    const v = (el.getAttribute(n) ?? '').trim().toLowerCase();
    return v === 'false' || v === '0';
  });

export const isOrdering = (el: Element): boolean => isLocal(el, 'qti-ordering');

export const isSelection = (el: Element): boolean => isLocal(el, 'qti-selection');

export const isSessionControl = (el: Element): boolean => isLocal(el, 'qti-item-session-control');

/** The item-refs and sections directly inside a section: what selection and ordering move. */
export const sectionUnits = (section: Element): Element[] =>
  Array.from(section.children).filter(child => isItemRef(child) || isSection(child));
