import { expect } from 'vitest';

import type { QtiAssessmentItem, QtiTest } from '@citolab/qti-components';

/**
 * What a host-shaped test needs to put `<qti-test>` in a page and watch it, through the public API
 * in `plans/host-api.md` only: properties, methods, `qc-*` events and the item handle those events
 * give. No shadow-root queries, no internal imports, no `sessionContext` polling.
 *
 * Shared by the host suites in this folder (Kennisnet, CitoTestUit, Examenkompas). Each suite
 * models one host; this file models none.
 */

/** Every event a host may listen to on `<qti-test>` (host-api.md → events you listen to). */
export const HOST_EVENTS = [
  'qc-test-loaded',
  'qc-test-state-changed',
  'qc-test-state-refused',
  'qc-test-navigation-started',
  'qc-test-navigated',
  'qc-test-navigation-failed',
  'qc-test-time-up',
  'qc-test-items-skipped',
  'qc-test-end-reached',
  'qc-test-submitted',
  'qc-test-part-submitted',
  'qc-item-rendered',
  'qc-item-response-changed',
  'qc-item-outcomes-changed',
  // Built under these names today; host-api.md renames them `qc-item-feedback-show`,
  // `qc-item-feedback-hidden` and `qc-item-rubric-place`. Swap them here when they are renamed.
  'qc-feedback-show',
  'qc-feedback-hide',
  'qc-item-rubric-placement'
] as const;

export type HostEvent = (typeof HOST_EVENTS)[number];

/** The events the test sent, in order, and a way to wait for the next one. */
export class EventLog {
  readonly events: CustomEvent[] = [];
  /** Where `itemOpened` looks from: past the navigation it last consumed. */
  cursor = 0;
  #waiters: { name: string; match: (e: CustomEvent) => boolean; resolve: (e: CustomEvent) => void }[] = [];

  constructor(target: EventTarget) {
    for (const name of HOST_EVENTS) {
      target.addEventListener(name, event => {
        const custom = event as CustomEvent;
        this.events.push(custom);
        this.#waiters = this.#waiters.filter(w => {
          if (w.name !== name || !w.match(custom)) return true;
          w.resolve(custom);
          return false;
        });
      });
    }
  }

  named<T = unknown>(name: HostEvent): CustomEvent<T>[] {
    return this.events.filter(e => e.type === name) as CustomEvent<T>[];
  }

  last<T = unknown>(name: HostEvent): CustomEvent<T> | undefined {
    return this.named<T>(name).at(-1);
  }

  /** Forgets what was heard so far, so the next assertions see only what follows. */
  clear() {
    this.events.length = 0;
    this.cursor = 0;
  }

  /** The next `name` event that matches, sent after this call. */
  next<T = unknown>(name: HostEvent, match: (e: CustomEvent<T>) => boolean = () => true, timeout = 15000) {
    return new Promise<CustomEvent<T>>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`no ${name} within ${timeout} ms`)), timeout);
      this.#waiters.push({
        name,
        match: match as (e: CustomEvent) => boolean,
        resolve: e => {
          clearTimeout(timer);
          resolve(e as CustomEvent<T>);
        }
      });
    });
  }
}

/**
 * The item a `qc-item-rendered` event carries. Today `detail` is the item itself; host-api.md
 * makes it `{ item, refIdentifier }` (roadmap 5 phase 9). This reads both, so the host suites
 * change in one place when the shape does.
 */
export const renderedItem = (event: CustomEvent): QtiAssessmentItem =>
  (event.detail && 'item' in event.detail ? event.detail.item : event.detail) as QtiAssessmentItem;

export interface PlacedTest {
  test: QtiTest;
  log: EventLog;
  /** The element the test sits in; the host's own markup can go next to the test. */
  page: HTMLElement;
}

export interface PlaceOptions {
  /** URL of the `assessmentTest` XML. */
  src: string;
  /** Attributes on `<qti-test>`; `true` writes a bare attribute. */
  attributes?: Record<string, string | true>;
  /** The host's CSS, put in `test-container`'s `<template><style>`. */
  css?: string;
  /** Runs before the test is in the page, as a host sets `state` or callbacks before it connects. */
  before?: (test: QtiTest) => void;
  /** Markup placed after the container: the controls and plugins a host places. */
  children?: string;
  /**
   * Wrap the container and children in `<test-navigation>` (default `true`). host-api.md lists the
   * wrapper as deprecated, but the fold that would make it empty was withdrawn (host-api.md →
   * Decided, 2026-10-30): it still handles end attempt, the attempts lock, time limits and
   * `computedContext`. Without it those do nothing. Pass `false` for a host that leaves it out.
   */
  navigation?: boolean;
}

const placed: HTMLElement[] = [];

/**
 * Puts a `<qti-test>` in the page: `src` on the test, a `test-container` with the host's CSS,
 * inside `<test-navigation>` unless `navigation: false`. The event log listens before the test connects, so it
 * hears the start-up too. Remove it with `removeTests()` (in `afterEach`).
 */
export const placeTest = ({
  src,
  attributes = {},
  css,
  before,
  children,
  navigation = true
}: PlaceOptions): PlacedTest => {
  const page = document.createElement('div');
  const test = document.createElement('qti-test') as QtiTest;
  test.setAttribute('src', src);
  for (const [name, value] of Object.entries(attributes)) test.setAttribute(name, value === true ? '' : value);
  const container = document.createElement('test-container');
  if (css !== undefined) {
    const template = document.createElement('template');
    const style = document.createElement('style');
    style.textContent = css;
    template.content.append(style);
    container.append(template);
  }
  const parent = navigation ? document.createElement('test-navigation') : test;
  parent.append(container);
  if (children) parent.insertAdjacentHTML('beforeend', children);
  if (parent !== test) test.append(parent);
  page.append(test);
  const log = new EventLog(test);
  before?.(test);
  document.body.append(page);
  placed.push(page);
  return { test, log, page };
};

export const removeTests = () => {
  for (const page of placed.splice(0)) page.remove();
};

/**
 * Waits until the test has navigated to `refId` and returns the item on screen: the last item
 * `qc-item-rendered` gave before that `qc-test-navigated`. Each call consumes the navigation it
 * matched, so calling it again after `navigateTo` to the same item waits for the new navigation.
 * (With `refIdentifier` in `qc-item-rendered`, roadmap 5 phase 9, this can match on the event.)
 */
export const itemOpened = async ({ log }: PlacedTest, refId: string, timeout = 15000): Promise<QtiAssessmentItem> => {
  const navigatedAt = () =>
    log.events.findIndex((e, index) => index >= log.cursor && e.type === 'qc-test-navigated' && e.detail.id === refId);
  await expect.poll(navigatedAt, { timeout, message: `${refId} did not open` }).toBeGreaterThanOrEqual(0);
  const at = navigatedAt();
  log.cursor = at + 1;
  const rendered = log.events.slice(0, at).findLast(e => e.type === 'qc-item-rendered');
  if (!rendered) throw new Error(`${refId} navigated, but no qc-item-rendered came before it`);
  return renderedItem(rendered);
};

/** The value of one of the item's variables, as the item handle (`variables`) gives it. */
export const valueOf = (item: QtiAssessmentItem, identifier: string) =>
  item.variables.find(v => v.identifier === identifier)?.value;

/** A variable's value in a saved `state`, for one item-ref. */
export const savedValue = (state: QtiTest['state'], refId: string, identifier: string) =>
  (state as Exclude<QtiTest['state'], Promise<unknown>>).test.items
    .find(i => i.identifier === refId)
    ?.variables.find(v => v.identifier === identifier)?.value;

/**
 * Clicks a choice in the item's own content, as a candidate does: the choice is a light-DOM child
 * of the item, which the item handle gives (host-api.md → Add: "markup next to an interaction").
 */
export const choose = (item: QtiAssessmentItem, choiceIdentifier: string) => {
  const choice = item.querySelector<HTMLElement>(`[identifier="${choiceIdentifier}"]`);
  if (!choice) throw new Error(`no choice ${choiceIdentifier} in ${item.identifier}`);
  choice.click();
};

/** Lets the test finish what an event or a call started. */
export const settle = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));
