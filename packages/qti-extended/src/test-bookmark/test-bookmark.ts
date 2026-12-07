import { css, html, LitElement } from 'lit';
import { consume } from '@lit/context';
import { property } from 'lit/decorators.js';
import { computedContext } from '@citolab/qti-components/qti-base';
import { activeItem, controlStyles as styles, dispatchPublic } from '@citolab/qti-components/qti-test/plugin-api';

import type { ComputedContext } from '@citolab/qti-components/qti-base';

/**
 * The item-ref identifiers bookmarked so far, in the order they were marked: the plugin's entry in the
 * test's state (`session.plugins.bookmarks`). For a host's own navigation: mark these.
 *
 * @internal
 */
export const bookmarkedItems = (context: Pick<ComputedContext, 'plugins'> | undefined): string[] => {
  const marks = context?.plugins?.bookmarks;
  return Array.isArray(marks) ? marks.filter((mark): mark is string => typeof mark === 'string') : [];
};

/** The identifier of the item-ref an element is stamped into (`<template item-ref>`), looking out through shadow roots. */
const itemRefOf = (element: Element): string | undefined => {
  const itemRef = element.closest('qti-assessment-item-ref');
  if (itemRef) return itemRef.getAttribute('identifier') ?? undefined;
  const root = element.getRootNode();
  return root instanceof ShadowRoot ? itemRefOf(root.host) : undefined;
};

/**
 * A toggle that marks the item on screen to come back to. The marks live in the test's state under
 * `bookmarks` (`session.plugins.bookmarks`), so a host that stores `state` stores them, and a
 * reloaded test shows them again.
 *
 * Put it inside `<test-navigation>`, either in the toolbar, where it marks the item on screen, or in
 * the `<template item-ref>`, where each item gets its own and it marks that item. It is a button
 * (`role="button"`, `aria-pressed`) and reflects `bookmarked` on the host for styling; its content is
 * the label. In the toolbar it is `disabled` while no item is on screen. A host's own navigation reads
 * the marks with `bookmarkedItems(computedContext)`.
 *
 * Give it an `item` (an item instance: the item-ref identifier, `item-3#2` for a `with-replacement`
 * clone) to mark that item instead, wherever the button sits: in a stamp template that lists the
 * items of a section, `<test-bookmark item="{{ item.instance }}">`
 * puts a button next to each one.
 *
 * @slot - The label.
 * @attr item - The item instance this button marks (`ComputedItem.instance`); without it, the item it is stamped into, or else the one on screen.
 * @attr bookmarked - Reflected: the item on screen is bookmarked.
 * @attr disabled - Reflected: there is no item on screen.
 *
 * @customElement test-bookmark
 * @public
 */
export class TestBookmark extends LitElement {
  @consume({ context: computedContext, subscribe: true })
  @property({ attribute: false })
  protected computedContext?: ComputedContext;

  @property({ reflect: true }) item?: string;

  @property({ type: Boolean, reflect: true }) bookmarked = false;

  @property({ type: Boolean, reflect: true }) disabled = false;

  static override styles = [
    styles.button,
    css`
      svg {
        width: 1.1em;
        height: 1.1em;
        flex: none;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        stroke-linejoin: round;
      }
      :host([bookmarked]) {
        color: var(--qti-bookmark-color, #b45309);
      }
      :host([bookmarked]) svg {
        fill: currentColor;
      }
    `
  ];

  constructor() {
    super();
    this.addEventListener('click', () => this.#toggle());
    this.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      this.#toggle();
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'button');
    if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
  }

  /** The item this button marks: its own, or else the one on screen. */
  get #activeItem(): string | undefined {
    return this.item || (itemRefOf(this) ?? activeItem(this.computedContext)?.instance);
  }

  protected override willUpdate(): void {
    const active = this.#activeItem;
    this.disabled = !active;
    this.bookmarked = !!active && bookmarkedItems(this.computedContext).includes(active);
  }

  protected override updated(): void {
    this.setAttribute('aria-pressed', String(this.bookmarked));
    this.setAttribute('aria-disabled', String(this.disabled));
  }

  #toggle(): void {
    const active = this.#activeItem;
    if (!active) return;
    const marked = bookmarkedItems(this.computedContext);
    const next = marked.includes(active) ? marked.filter(id => id !== active) : [...marked, active];
    // An empty list removes the entry, so a test nobody bookmarked keeps no trace in the state.
    dispatchPublic(this, 'qc-test-update-plugin-state', {
      plugin: 'bookmarks',
      value: next.length > 0 ? next : null
    });
  }

  override render() {
    return html`<span class="control" part="button"
      ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg><slot></slot
    ></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-bookmark': TestBookmark;
  }
}
