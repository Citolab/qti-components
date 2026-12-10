import { provide } from '@lit/context';
import { property, state } from 'lit/decorators.js';

import { readItemFacts } from '@qti-components/delivery';
import { qtiTransformItem } from '@qti-components/transformers';

import { AdaptiveSections } from '../internal/adaptive-sections';
import { itemFactsContext } from '../internal/item-facts.context';
import { idOf, resolveFirstItem, resolveNextItem } from '../internal/item-sequencing';
import { dispatchPublic, listenPublic } from '../public-events';

import type { QtiAssessmentStimulusRefConnectedEvent } from '@qti-components/elements/internal';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { transformItemApi, transformTestApi } from '@qti-components/transformers';
import type { QtiAssessmentItemRef } from '../components/qti-assessment-item-ref/qti-assessment-item-ref';
import type { QtiAssessmentSection } from '../components/qti-assessment-section/qti-assessment-section';
import type { QtiAssessmentTest } from '../components/qti-assessment-test/qti-assessment-test';
import type { TestContainer } from '../components/test-container/test-container';
import type { LinearNextRefusal, PostLoadTestTransformCallback } from '../internal/test-host.context';
import type { ItemFactsByRef } from '../internal/item-facts.context';
import type { TestBaseInterface } from './test-base';
import type { AssessmentResult } from '@qti-components/delivery';
import type { CatEngine } from '../types/cat-engine';
import type { QtiTestState } from '../types/qti-test-state';

type Constructor<T = {}> = abstract new (...args: any[]) => T;

/**
 * Changes an item after it is loaded and before it is shown (`postLoadTransformCallback`).
 *
 * @public
 */
export type PostLoadTransformCallback = (
  transformer: transformItemApi,
  itemRef: QtiAssessmentItemRef
) => transformItemApi | Promise<transformItemApi>;

export type { PostLoadTestTransformCallback };

export interface NavigationError {
  message: string;
  details?: any;
  itemId?: string;
  sectionId?: string;
}

/**
 * Exactly what this mixin adds. `IQtiTest` composes it (see ../types/iqti-test, which
 * re-exports it), and `TestNavigationClass` below `implements` it, so the interface and the
 * class cannot drift apart.
 *
 * This was `declare class TestNavigationInterface {}` — EMPTY — so the returned
 * `Constructor<TestNavigationInterface> & T` added nothing and every member the mixin
 * contributes was erased from the public type. `QtiTest` looked as though it had no
 * `navigate` or `postLoadTransformCallback`, and consumers had to intersect the class with
 * `IQtiTest` by hand to describe one element.
 *
 * `showLoadingIndicators` and `retryNavigation` used to be listed on the `IQtiTest` side with
 * no implementation anywhere in the repo, so calling `retryNavigation()` would have thrown.
 * They are gone rather than stubbed: there was no behaviour to preserve.
 *
 * @public
 */
export interface ITestNavigationMixin {
  navigate: 'item' | 'section' | null;
  startAt: string | null;
  requestTimeout: number;
  postLoadTransformCallback: PostLoadTransformCallback | null;
  postLoadTestTransformCallback: PostLoadTestTransformCallback | null;
  /** The CAT engine that selects the items of the test's adaptive sections; see `qti-test`. */
  catEngine: CatEngine | null;
  /** @internal */
  takeAdaptivePools(testDoc: DocumentFragment): void;
  /** @internal */
  continuesAdaptively(itemRefId: string): string | null;
  navigateTo(type: 'item' | 'section', id?: string): void;
  getLoadingProgress(): {
    expectedItems: number;
    connectedItems: number;
    expectedStimulus: number;
    loadedStimulus: number;
    isComplete: boolean;
  };
}

/**
 * Navigation mixin for QTI test components
 *
 * Provides comprehensive navigation functionality with:
 * - Efficient item/section loading with AbortController support
 * - Stimulus reference coordination and duplicate prevention
 * - Proper event timing and state management
 * - Error handling and edge case coverage
 */
export const TestNavigationMixin = <T extends Constructor<TestBaseInterface>>(superClass: T) => {
  abstract class TestNavigationClass extends superClass implements ITestNavigationMixin {
    /**
     * The unit the test pages by: one `item` at a time (the default) or a whole `section`. The test
     * starts by itself once it has loaded and its `state` has settled, on `start-at`, else on the
     * saved position, else on the first item the candidate can reach.
     *
     * `null` is deprecated and removed in 11: it keeps the test from starting, for hosts that still
     * navigate on load themselves. Assign `state` (a promise is fine) instead.
     */
    @property({ type: String }) navigate: 'item' | 'section' | null = 'item';

    /**
     * The item-ref to start on, a deep link: it wins over the position in `state`. With
     * `navigate="section"` the test opens the section that holds it. In a linear part the candidate
     * cannot jump, so it is used only when it is where they may be anyway; otherwise the test warns
     * and starts as without it. Read once, when the test starts.
     */
    @property({ type: String, attribute: 'start-at' }) startAt: string | null = null;

    #warnedNavigateNull = false;
    @property({ type: Number }) requestTimeout: number = 30000;
    @property({ attribute: false }) postLoadTransformCallback: PostLoadTransformCallback | null = null;
    @property({ attribute: false }) postLoadTestTransformCallback: PostLoadTestTransformCallback | null = null;

    /**
     * The CAT engine that selects the items of the test's adaptive sections (`qti-adaptive-selection`):
     * asked for the next items when the candidate reaches such a section and each time they leave the
     * last item it gave, with the item results it has not had. The items it answers are added to the
     * end of the section; none ends it. The engine protocol (IMS CAT 1.0 sessions, URL, credentials)
     * is the host's. Set it before the test loads. Without one, an adaptive section's item-refs are
     * delivered in order, as before.
     */
    @property({ attribute: false }) catEngine: CatEngine | null = null;

    #adaptive = new AdaptiveSections({
      engine: () => this.catEngine,
      results: () => (this as unknown as { assessmentResult(): AssessmentResult }).assessmentResult(),
      added: itemRefs => this.appendItemRefs(itemRefs),
      changed: () => this.adaptiveSectionsChanged?.(),
      outcomes: (section, result) => this.#takeEngineOutcomes(section, result)
    });

    /** The section whose CAT engine set each test outcome. */
    #engineOutcomeSections = new Map<string, string>();

    /**
     * The engine's `testResult` outcomes set the test outcomes declared
     * `external-scored="externalMachine"` (IMS CAT 1.0 §4.3.2, QTI 3 info model §2.8.4 step 4), which
     * outcome processing leaves as they are. One another section's engine set is left as it is: a
     * later engine may not overwrite it.
     */
    #takeEngineOutcomes(section: string, result: AssessmentResult): void {
      const values = (result.testResult?.outcomeVariables ?? []).flatMap(variable => {
        const declaration = [...(this._testElement?.children ?? [])].find(
          child =>
            child.localName === 'qti-outcome-declaration' && child.getAttribute('identifier') === variable.identifier
        );
        if (declaration?.getAttribute('external-scored') !== 'externalMachine') return [];
        const owner = this.#engineOutcomeSections.get(variable.identifier);
        if (owner !== undefined && owner !== section) return [];
        this.#engineOutcomeSections.set(variable.identifier, section);
        const list = (variable.value ?? []).map(v => v.value);
        const single = declaration.getAttribute('cardinality') === 'single';
        return [{ identifier: variable.identifier, value: single ? (list[0] ?? null) : list.length ? list : null }];
      });
      if (values.length) this.setTestOutcomeValues(values);
    }

    /** From `TestStateMixin`, below this one in `qti-test`: where the candidate is. */
    declare readonly state: QtiTestState;

    /**
     * Set by `test-navigation` (`TestHost.adaptiveSectionsChanged`): reads the test again.
     * @internal
     */
    declare adaptiveSectionsChanged?: (() => void) | null;

    /** @internal `TestHost.takeAdaptivePools`, called by `test-container`. */
    takeAdaptivePools(testDoc: DocumentFragment): void {
      this.#engineOutcomeSections.clear();
      this.#adaptive.take(this.catEngine ? testDoc : document.createDocumentFragment());
    }

    /** @internal `TestHost.continuesAdaptively`, asked by `test-next`. */
    continuesAdaptively(itemRefId: string): string | null {
      return this.#adaptive.continuesAfter(this.#itemRef(itemRefId));
    }

    /** An adaptive section's end runs on; a failed engine call is reported, and the section stays open. */
    #ending(end: Promise<void>): void {
      end.catch(error => console.warn('[qti-test] The CAT engine could not end the adaptive section:', error));
    }

    #itemRef(identifier: string | undefined): QtiAssessmentItemRef | null {
      if (!identifier || !this._testElement) return null;
      return this._testElement.querySelector<QtiAssessmentItemRef>(
        `qti-assessment-item-ref[identifier="${CSS.escape(identifier)}"]`
      );
    }

    public _testElement: QtiAssessmentTest;

    /**
     * The facts of every item fetched so far, by item-ref identifier, read from the item XML in
     * `_loadSingleItem`. Kept across navigation; a new test starts empty. @internal
     */
    @state()
    @provide({ context: itemFactsContext })
    protected itemFacts: ItemFactsByRef = new Map();

    // Navigation state tracking
    private _activeController: AbortController | null = null;
    private _loadResults: any[] = [];
    private _navigationId = 0;

    /**
     * Set by `test-navigation` (`TestHost.beforeLinearNext`): ends the attempt of the item a linear
     * Next leaves, or says why it may not be left yet. Internal; not host API.
     * @internal
     */
    declare beforeLinearNext?: ((itemRefId: string) => LinearNextRefusal | null) | null;

    // Simple loading progress tracking
    private _loadingState = {
      expectedItems: 0,
      connectedItems: 0,
      expectedStimulus: 0,
      loadedStimulus: 0,
      isComplete: false
    };

    // Track loaded/loading stimulus hrefs to prevent duplicates
    private _loadedStimulusHrefs = new Set<string>();
    private _loadingStimulusHrefs = new Set<string>();

    constructor(...args: any[]) {
      super(...args);
      this._bindEventHandlers();
    }

    // ===========================================
    // PUBLIC API
    // ===========================================

    /**
     * Navigate to a specific item or section
     * @param type - Navigation type ('item' or 'section')
     * @param id - Target identifier (optional, falls back to the current position, or the first one before there is any)
     */
    public navigateTo(type: 'item' | 'section', id?: string): void {
      const targetId = id || this._getDefaultNavigationId(type);

      if (targetId) {
        dispatchPublic(this, 'qc-test-navigate', { type, id: targetId });
      }
    }

    // ===========================================
    // EVENT HANDLER SETUP
    // ===========================================

    private _bindEventHandlers(): void {
      listenPublic(this, 'qc-test-navigate', this._handleNavigationRequest.bind(this));
      listenPublic(this, 'qc-test-loaded', this._handleTestConnected.bind(this));
      // An adaptive section that ends before its CAT engine ended it gets the engine's last call.
      listenPublic(this, 'qc-test-time-up', e => {
        if (this._testElement)
          this.#ending(this.#adaptive.endAtTimeUp(this._testElement, e.detail.scope, e.detail.identifier));
      });
      listenPublic(this, 'qc-test-submitted', () => {
        if (this._testElement) this.#ending(this.#adaptive.end(this._testElement, () => true));
      });
      this.addEventListener('qti-assessment-item-connected', this._handleItemConnected.bind(this));
      this.addEventListener('qti-assessment-stimulus-ref-connected', this._handleStimulusRefConnected.bind(this));
    }

    private _handleTestConnected(e: CustomEvent<QtiAssessmentTest>): void {
      this._testElement = e.detail;
      this.itemFacts = new Map();
      if (!this.#adaptive.active) {
        this._initializeNavigation();
        return;
      }
      // An adaptive section the candidate reaches first starts its CAT session before the test does.
      const test = this._testElement;
      this.#adaptive.advance(test, null).then(
        () => this._testElement === test && this._initializeNavigation(),
        error => this._handleNavigationError(error, 'item', '')
      );
    }

    /**
     * Handle item connection events - track connected items and discover stimulus references
     */
    private _handleItemConnected(e: CustomEvent<QtiAssessmentItemRef>): void {
      const itemRef = e.detail;

      // Increment connected items count
      this._loadingState.connectedItems++;

      // Count stimulus references in this item and add to expected
      const stimulusRefs = itemRef.querySelectorAll('qti-assessment-stimulus-ref');
      this._loadingState.expectedStimulus += stimulusRefs.length;

      this._checkLoadingComplete();
    }

    /**
     * Handle stimulus reference connection events with duplicate prevention
     */
    private async _handleStimulusRefConnected(e: QtiAssessmentStimulusRefConnectedEvent): Promise<void> {
      e.preventDefault();

      const { element, item } = e;
      console.info('Stimulus ref connected:', {
        identifier: element.identifier,
        href: element.href,
        item: item.identifier
      });

      // Check if this stimulus href is already loaded or currently loading
      if (this._loadedStimulusHrefs.has(element.href)) {
        console.info('Stimulus already loaded, skipping:', element.href);
        this._loadingState.loadedStimulus++;
        this._checkLoadingComplete();
        return;
      }

      if (this._loadingStimulusHrefs.has(element.href)) {
        console.info('Stimulus already loading, skipping duplicate:', element.href);
        this._loadingState.loadedStimulus++;
        this._checkLoadingComplete();
        return;
      }

      // Mark as currently loading
      this._loadingStimulusHrefs.add(element.href);
      console.info('Starting stimulus load:', element.href);

      try {
        await this._loadStimulusRef(element, item);
        this._loadedStimulusHrefs.add(element.href);
        this._loadingState.loadedStimulus++;
        console.info('Stimulus loaded successfully:', element.href);
        this._checkLoadingComplete();
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.warn(`Failed to load stimulus ${element.identifier}:`, error);
        }
        // Still count as "processed" even if failed to avoid hanging
        this._loadingState.loadedStimulus++;
        this._checkLoadingComplete();
      } finally {
        // Remove from loading set regardless of outcome
        this._loadingStimulusHrefs.delete(element.href);
      }
    }

    // ===========================================
    // NAVIGATION FLOW
    // ===========================================

    private _getDefaultNavigationId(type: 'item' | 'section'): string | undefined {
      if (type === 'section') {
        return (
          this.sessionContext?.navSectionId ??
          this._testElement?.querySelector<QtiAssessmentSection>('qti-assessment-section')?.identifier
        );
      }
      return (
        this.sessionContext?.navItemRefId ??
        this._testElement?.querySelector<QtiAssessmentItemRef>('qti-assessment-item-ref')?.identifier
      );
    }

    /**
     * The one start of a loaded test. `test-container` waits for a promised `state` before it
     * transforms, and the state mixin applies a held state before this runs, so the saved position
     * is known here and the test navigates once.
     */
    private _initializeNavigation(): void {
      if (!this.navigate) {
        if (this.navigate === null && !this.#warnedNavigateNull) {
          this.#warnedNavigateNull = true;
          console.warn(
            '[qti-test] `navigate = null` (do not start) is deprecated and will be removed in 11. ' +
              'Assign `state` (a promise is fine) and let the test start.'
          );
        }
        return;
      }

      let id = this._getDefaultNavigationId(this.navigate);
      if (this.navigate === 'item' && this._testElement && !this.sessionContext?.navItemRefId) {
        // A fresh start: the first test part's pre-conditions always count, and in a linear part
        // those of its first sections and item too (impl. guide §4.5.3).
        const first = resolveFirstItem(this._testElement, ref => this.#adaptive.selects(ref));
        if (first.skipped.length) dispatchPublic(this, 'qc-test-items-skipped', { ids: first.skipped });
        if (first.id !== null) {
          id = first.id;
        } else if (first.skipped.length) {
          // Every item was skipped by its pre-conditions.
          dispatchPublic(this, 'qc-test-end-reached', {});
          return;
        }
        // Nothing to sequence: item-refs outside a qti-test-part keep the first one in the document.
      }
      id = this.#startAtTarget(this.navigate, id) ?? id;
      if (id) {
        this.navigateTo(this.navigate, id);
      }
    }

    /**
     * What `start-at` opens instead of `fallback`, or undefined to keep it: the item, or with
     * `navigate="section"` its section. Only within the test part the candidate is in or starts in,
     * since test parts are taken in order; in a linear part only the item the candidate is on or may
     * start on, since a candidate there cannot jump (host-api.md → Decided).
     */
    #startAtTarget(type: 'item' | 'section', fallback: string | undefined): string | undefined {
      const startAt = this.startAt;
      if (!startAt || !this._testElement) return undefined;
      const ref = this._testElement.querySelector<QtiAssessmentItemRef>(
        `qti-assessment-item-ref[identifier="${CSS.escape(startAt)}"]`
      );
      if (!ref) {
        console.warn(`[qti-test] start-at="${startAt}" names no item-ref in this test; starting as without it.`);
        return undefined;
      }
      const mayBeOn =
        type === 'item' ? fallback : (this.sessionContext?.navItemRefId ?? this._getDefaultNavigationId('item'));
      const part = ref.closest('qti-test-part');
      const currentPart = mayBeOn
        ? this._testElement
            .querySelector(`qti-assessment-item-ref[identifier="${CSS.escape(mayBeOn)}"]`)
            ?.closest('qti-test-part')
        : null;
      if (currentPart && part !== currentPart) {
        console.warn(
          `[qti-test] start-at="${startAt}" is in another test part than the candidate's, and test parts are taken in order; starting as without it.`
        );
        return undefined;
      }
      if (part?.getAttribute('navigation-mode') === 'linear') {
        if (startAt !== mayBeOn) {
          console.warn(
            `[qti-test] start-at="${startAt}" is in a linear test part, where the candidate cannot jump; starting as without it.`
          );
          return undefined;
        }
      }
      if (type === 'item') return startAt;
      return ref.closest<QtiAssessmentSection>('qti-assessment-section')?.identifier ?? undefined;
    }

    /** The current item, when this request is a Next step from it in a linear part; else undefined. */
    private _linearNextLeaves(type: 'item' | 'section', id: string): string | undefined {
      if (type !== 'item' || !this._testElement) return undefined;
      const refs = [...this._testElement.querySelectorAll('qti-assessment-item-ref')];
      const current = refs.findIndex(ref => idOf(ref) === this.sessionContext?.navItemRefId);
      if (current < 0 || !refs[current + 1] || idOf(refs[current + 1]) !== id) return undefined;
      if (refs[current].closest('qti-test-part')?.getAttribute('navigation-mode') !== 'linear') return undefined;
      return idOf(refs[current]);
    }

    private _isLinearNavigationRestricted(type: 'item' | 'section', targetId: string): boolean {
      const currentItemId = this.sessionContext?.navItemRefId;
      if (!currentItemId) return false;

      // Never restrict navigating to the same item
      if (type === 'item' && targetId === currentItemId) return false;

      const currentItemRef = this._testElement?.querySelector(`qti-assessment-item-ref[identifier="${currentItemId}"]`);
      if (!currentItemRef) return false;

      // QTI defines navigation-mode on the test part only.
      if (currentItemRef.closest('qti-test-part')?.getAttribute('navigation-mode') !== 'linear') return false;

      const allItemRefs = Array.from(
        this._testElement?.querySelectorAll('qti-assessment-item-ref') || []
      ) as QtiAssessmentItemRef[];
      const currentIndex = allItemRefs.findIndex(ref => ref.identifier === currentItemId);

      if (type === 'item') {
        const targetIndex = allItemRefs.findIndex(ref => ref.identifier === targetId);
        if (targetIndex === -1 || currentIndex === -1) return false;

        // Only allow moving to the next item in linear mode
        return targetIndex !== currentIndex + 1;
      }

      // Sections are generally restricted in linear mode unless we are moving to the next one
      return true;
    }

    /**
     * A "next" step (a request for item i+1 while item i is active) goes through the branch rules
     * and pre-conditions (impl. guide §4.5.3) in a linear part, and when it leaves a test part,
     * whatever its mode: rules on test parts are always considered. Deep links, item links and steps
     * inside a nonlinear part are left alone: there the spec ignores item and section rules.
     *
     * @returns the item to present instead, `null` when the test has no eligible item left, or
     *   `undefined` when the request is not such a step or lands where it asked.
     */
    private _resolveNext(type: 'item' | 'section', id: string): { id: string | null; skipped: string[] } | undefined {
      if (type !== 'item' || !this._testElement) return undefined;

      const refs = [...this._testElement.querySelectorAll('qti-assessment-item-ref')];
      let from = refs.findIndex(ref => idOf(ref) === this.sessionContext?.navItemRefId);
      if (from < 0) return undefined;
      const part = refs[from].closest('qti-test-part');
      if (part?.getAttribute('navigation-mode') !== 'linear') {
        // From anywhere in a nonlinear part, the first item after it means leaving the part: the
        // walk starts at its last item, whose part rules count (the item and section ones do not).
        from = refs.findLastIndex(ref => ref.closest('qti-test-part') === part);
      }
      if (!refs[from + 1] || idOf(refs[from + 1]) !== id) return undefined;

      const next = resolveNextItem(this._testElement, idOf(refs[from]), ref => this.#adaptive.selects(ref));
      if (next.id === id) return undefined;

      return next;
    }

    /**
     * Main navigation request handler with proper lifecycle management
     */
    private async _handleNavigationRequest(event: CustomEvent<{ type: 'item' | 'section'; id: string }>) {
      let detail = event.detail;
      if (!detail?.id) return;

      // Next from the last item a CAT engine gave in an adaptive section asks for that section: the
      // engine selects what comes after it (`test-next`).
      const current = this.#itemRef(this.state.session.navItemRefId);
      const continuing = detail.type === 'section' && !!current && this.#adaptive.continuesAfter(current) === detail.id;
      const linear = current?.closest('qti-test-part')?.getAttribute('navigation-mode') === 'linear';

      // A Next in a linear part leaves the current item for good: its attempt ends now, while it is
      // rendered, or the navigation is refused (roadmap 1, T3b2b). Before the end-of-test check, so
      // the last item is submitted too.
      const leaving =
        this._linearNextLeaves(detail.type, detail.id) ?? (continuing && linear ? idOf(current) : undefined);
      const refusal = leaving ? (this.beforeLinearNext?.(leaving) ?? null) : null;
      if (refusal) {
        const error = Object.assign(
          new Error(`Item ${refusal.itemId} may not be left yet: ${refusal.reason}`),
          refusal
        );
        this._handleNavigationError(error, detail.type, detail.id);
        return;
      }

      // A Next out of an adaptive section's last given item, or into an adaptive section, goes by
      // the CAT engine first (QTI 3 info model §2.8.4 steps 3–6): the next item is then the first it
      // selected, or the one after the section once its session ended.
      const refs = this._testElement ? [...this._testElement.querySelectorAll('qti-assessment-item-ref')] : [];
      const after = current ? refs[refs.indexOf(current) + 1] : undefined;
      const stepping = !!current && (continuing || (detail.type === 'item' && !!after && idOf(after) === detail.id));
      if (this.#adaptive.active && stepping) {
        let added: boolean;
        try {
          added = await this.#adaptive.advance(this._testElement, current);
        } catch (error) {
          this._handleNavigationError(error, detail.type, detail.id);
          return;
        }
        if (added || continuing) {
          const all = [...this._testElement.querySelectorAll('qti-assessment-item-ref')];
          const next = all[all.indexOf(current) + 1];
          if (!next) {
            dispatchPublic(this, 'qc-test-end-reached', {});
            return;
          }
          detail = { type: 'item', id: idOf(next) };
        }
      }

      const resolved = this._resolveNext(detail.type, detail.id);
      if (resolved?.id === null) {
        if (resolved.skipped.length) dispatchPublic(this, 'qc-test-items-skipped', { ids: resolved.skipped });
        dispatchPublic(this, 'qc-test-end-reached', {});
        return;
      }
      const target = resolved?.id ?? detail.id;
      // a resolved jump is not a free choice by the candidate, so the linear restriction does not apply to it
      if (!resolved && this._isLinearNavigationRestricted(detail.type, target)) {
        this._handleNavigationError(new Error('Navigation restricted in linear mode'), detail.type, detail.id);
        return;
      }

      // An item or section the test does not have fails here, before the items on screen are cleared.
      const missing =
        detail.type === 'item'
          ? !this._testElement?.querySelector(`qti-assessment-item-ref[identifier="${target}"]`)
          : !this._findSection(target);
      if (missing) {
        const what = detail.type === 'item' ? 'Item' : 'Section';
        this._handleNavigationError(new Error(`${what} with identifier "${target}" not found`), detail.type, target);
        return;
      }

      // Leaving an open adaptive section for good (out of a linear part, or to another test part)
      // ends it before its engine did: the engine gets the results it has not had.
      const open = this.#adaptive.openSectionOf(current);
      if (open) {
        const destination =
          detail.type === 'item'
            ? this._testElement.querySelector(`qti-assessment-item-ref[identifier="${CSS.escape(target)}"]`)
            : this._findSection(target);
        const leavesForGood =
          !!destination &&
          !open.contains(destination) &&
          (linear || destination.closest('qti-test-part') !== open.closest('qti-test-part'));
        if (leavesForGood) this.#ending(this.#adaptive.end(this._testElement, section => section === open));
      }

      this._cancelPreviousNavigation();
      const navigationId = ++this._navigationId;
      const controller = new AbortController();

      try {
        this._dispatchLoadingStarted(detail.type, target);
        this._activeController = controller;

        await this._executeNavigation(detail.type, target, navigationId, controller);
        // only tell hosts about skipped items once the jump went through
        if (resolved?.skipped.length && navigationId === this._navigationId && !controller.signal.aborted) {
          dispatchPublic(this, 'qc-test-items-skipped', { ids: resolved.skipped });
        }
      } catch (error) {
        this._handleNavigationError(error, detail.type, target);
      } finally {
        if (this._activeController === controller) {
          this._activeController = null;
        }
        this._dispatchLoadingEnded(detail.type, target);
      }
    }

    private _handleNavigationError(error: any, type: string, id: string): void {
      if (error.name !== 'AbortError') {
        this._dispatchError(this._createNavigationError(error, type, id));
      }
    }

    private async _executeNavigation(
      type: 'item' | 'section',
      id: string,
      navigationId: number,
      controller: AbortController
    ): Promise<void> {
      if (type === 'item') {
        await this._navigateToItem(id, navigationId, controller);
      } else {
        await this._navigateToSection(id, navigationId, controller);
      }
    }

    /**
     * Navigate to specific item with simple state tracking
     */
    private async _navigateToItem(itemId: string, navigationId: number, controller: AbortController): Promise<void> {
      const itemRef = this._findItemRef(itemId);
      this._updateSessionContext(itemRef, itemId);

      this._resetLoadingState();
      this._loadingState.expectedItems = 1;

      await this._loadItems([itemId], navigationId, controller);
      await this._waitForLoadingComplete(navigationId, controller);
      if (this._isStaleNavigation(navigationId, controller)) return;

      this._dispatchTestLoaded(this._loadResults, 'item', itemId);
    }

    /**
     * Navigate to section with simple state tracking
     */
    private async _navigateToSection(
      sectionId: string,
      navigationId: number,
      controller: AbortController
    ): Promise<void> {
      const sectionEl = this._findSection(sectionId);
      const navPartId = sectionEl?.closest('qti-test-part')?.identifier;
      const itemIds = this._getSectionItemIds(sectionId);

      this.sessionContext = {
        ...this.sessionContext,
        navPartId,
        navSectionId: sectionId,
        // with navigate="item", the section's first item is the current position, so test-next/test-prev
        // and item highlights have an item to work from
        navItemRefId: this.navigate === 'item' ? (itemIds[0] ?? null) : null
      };

      this._resetLoadingState();
      this._loadingState.expectedItems = itemIds.length;

      await this._loadItems(itemIds, navigationId, controller);
      await this._waitForLoadingComplete(navigationId, controller);
      if (this._isStaleNavigation(navigationId, controller)) return;

      this._dispatchTestLoaded(this._loadResults, 'section', sectionId);
    }

    // ===========================================
    // LOADING STATE MANAGEMENT
    // ===========================================

    /**
     * Reset loading state for new navigation
     */
    private _resetLoadingState(): void {
      this._loadingState = {
        expectedItems: 0,
        connectedItems: 0,
        expectedStimulus: 0,
        loadedStimulus: 0,
        isComplete: false
      };

      // Clear stimulus tracking - start fresh for new navigation
      this._loadedStimulusHrefs.clear();
      this._loadingStimulusHrefs.clear();
    }

    /**
     * Check if loading is complete and dispatch events accordingly
     */
    private _checkLoadingComplete(): void {
      const allItemsConnected = this._loadingState.connectedItems >= this._loadingState.expectedItems;
      const allStimulusLoaded = this._loadingState.loadedStimulus >= this._loadingState.expectedStimulus;

      if (allItemsConnected && allStimulusLoaded && !this._loadingState.isComplete) {
        this._loadingState.isComplete = true;
      }
    }

    /**
     * Wait for loading to complete with simple polling
     */
    private async _waitForLoadingComplete(navigationId: number, controller: AbortController): Promise<void> {
      while (!this._loadingState.isComplete) {
        if (this._isStaleNavigation(navigationId, controller)) return;
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    }

    /**
     * Get current loading progress for external consumption
     */
    public getLoadingProgress() {
      return { ...this._loadingState };
    }

    /**
     * Load stimulus reference with simple tracking
     */
    private async _loadStimulusRef(
      element: { identifier: string; href: string },
      item: QtiAssessmentItem
    ): Promise<void> {
      console.info('Loading stimulus:', element.href);
      const stimulus = await this._loadStimulus(element.href);
      console.info('Stimulus loaded, applying content:', stimulus ? 'has content' : 'no content');
      this._applyStimulusContent(stimulus, element, item);
    }

    private _applyStimulusContent(
      stimulus: DocumentFragment | null,
      element: { identifier: string },
      item: QtiAssessmentItem
    ): void {
      if (!stimulus) {
        console.warn('No stimulus content to apply');
        return;
      }

      // Place the whole qti-assessment-stimulus, not just its body: its `lang` is what the stimulus
      // content inherits its language from.
      const root = stimulus.querySelector('qti-assessment-stimulus');

      if (!root) {
        console.warn('No qti-assessment-stimulus element found in stimulus');
        return;
      }

      // Try multiple target selection strategies
      let targets: Element[] = [];

      // Strategy 1: Search inside the actual item element first.
      // This keeps stimulus placement working when items are rendered in a shadow root.
      const specificTarget = item.querySelector(`[data-stimulus-idref="${element.identifier}"]`);

      if (specificTarget) {
        targets.push(specificTarget);
        console.info('Found specific target:', specificTarget);
      } else {
        // Strategy 2: Any element with matching stimulus idref
        const allTargetsWithId = Array.from(this.querySelectorAll(`[data-stimulus-idref="${element.identifier}"]`));

        if (allTargetsWithId.length > 0) {
          targets = allTargetsWithId;
          console.info('Found targets by identifier:', allTargetsWithId.length);
        } else {
          // Strategy 3: Any stimulus idref target (fallback)
          const allStimulusTargets = Array.from(this.querySelectorAll('[data-stimulus-idref]'));
          targets = allStimulusTargets;
          console.info('Using fallback targets:', allStimulusTargets.length);
        }
      }

      if (targets.length === 0) {
        console.warn('No targets found for stimulus content');
        return;
      }

      // Apply content to all targets
      targets.forEach((target, index) => {
        target.innerHTML = '';
        target.append(root.cloneNode(true));
        console.info(`Applied stimulus content to target ${index + 1}/${targets.length}`);
      });
    } // ===========================================
    // LOADING INFRASTRUCTURE
    // ===========================================

    /**
     * Cancel previous navigation and clean up all state
     */
    private _cancelPreviousNavigation(): void {
      if (this._activeController) {
        this._activeController.abort();
        console.info('Previous navigation request cancelled');
      }

      this._clearNavigationState();
    }

    private _clearNavigationState(): void {
      this._clearLoadedItems();
      this._resetLoadingState();
      this._loadResults = [];
    }

    /**
     * Load items with simple tracking
     */
    private async _loadItems(itemIds: string[], navigationId: number, controller: AbortController): Promise<void> {
      if (!this._testElement || itemIds.length === 0) return;

      const itemRefs = itemIds.map(id => this._findItemRef(id));
      this._clearLoadedItems();
      this._clearStimulusRef();

      const results = await Promise.all(itemRefs.map(ref => this._loadSingleItem(ref, navigationId, controller)));
      const validResults = results.filter(Boolean);

      if (this._isStaleNavigation(navigationId, controller)) return;

      const itemFacts = new Map(this.itemFacts);
      validResults.forEach(({ itemRef, doc, facts }) => {
        if (itemRef && doc) itemRef.xmlDoc = doc;
        if (itemRef && facts) itemFacts.set(itemRef.identifier, facts);
      });
      this.itemFacts = itemFacts;

      // Restore per-item state as early as possible (before iframe-based interactions initialize).
      // Some PCIs (including IMS conformance examples) only support restoration via getInstance(state),
      // so the state needs to be present on the provided itemContext at initial render time.
      validResults.forEach(({ itemRef }) => {
        const itemId = itemRef?.identifier;
        if (!itemRef || !itemId) return;

        const savedState = this.testContext.items.find(i => i.identifier === itemId)?.state;
        if (savedState === undefined) return;

        itemRef.updateComplete.then(() => {
          const assessmentItem = itemRef.assessmentItem as QtiAssessmentItem | null;
          if (!assessmentItem) return;
          assessmentItem.state = savedState;
        });
      });

      this._loadResults = validResults;
    }

    private async _loadSingleItem(itemRef: QtiAssessmentItemRef, navigationId: number, controller: AbortController) {
      try {
        // The seed `test-container` selected and shuffled the test with, kept in the state, so a
        // resume shuffles each item's choices the same way.
        const seed = this.sessionContext?.seed ?? this.qtiContext?.QTI_CONTEXT?.seed;
        let transformer = (await qtiTransformItem().load(itemRef.href, controller.signal)).shuffleInteractions(seed);

        if (this.postLoadTransformCallback) {
          transformer = await this.postLoadTransformCallback(transformer, itemRef);
        }

        if (this._isStaleNavigation(navigationId, controller)) {
          return null;
        }

        // The facts come from the XML as it will be rendered: after the host's transform.
        const item = transformer.xmlDoc().documentElement;
        const facts = item?.localName === 'qti-assessment-item' ? readItemFacts(item) : null;
        return { itemRef, doc: transformer.htmlDoc(this._customElementRegistry()), facts };
      } catch (error) {
        if (error.name === 'AbortError') {
          console.info(`Item load for ${itemRef.identifier} was aborted`);
          throw error;
        }
        console.warn(`Failed to load item ${itemRef.identifier}:`, error);
        return null;
      }
    }

    private async _loadStimulus(href: string): Promise<DocumentFragment | null> {
      const transformer = await qtiTransformItem().load(href, this._activeController?.signal);
      return transformer.htmlDoc(this._customElementRegistry());
    }

    private _customElementRegistry(): CustomElementRegistry | undefined {
      const container = this.querySelector<TestContainer>('test-container');
      if (!container) return undefined;
      return container.customElementRegistry ?? undefined;
    }

    // ===========================================
    // UTILITIES
    // ===========================================

    private _findItemRef(itemId: string): QtiAssessmentItemRef {
      const itemRef = this._testElement?.querySelector<QtiAssessmentItemRef>(
        `qti-assessment-item-ref[identifier="${itemId}"]`
      );

      if (!itemRef) {
        throw new Error(`Item with identifier "${itemId}" not found`);
      }

      return itemRef;
    }

    private _findSection(sectionId: string): QtiAssessmentSection | null {
      return (
        this._testElement?.querySelector<QtiAssessmentSection>(`qti-assessment-section[identifier="${sectionId}"]`) ||
        null
      );
    }

    private _updateSessionContext(itemRef: QtiAssessmentItemRef, itemId: string): void {
      const navPartId = itemRef.closest('qti-test-part')?.identifier;
      const navSectionId = itemRef.closest('qti-assessment-section')?.identifier;

      this.sessionContext = {
        ...this.sessionContext,
        navPartId,
        navSectionId,
        navItemRefId: itemId
      };
    }

    private _getSectionItemIds(sectionId: string): string[] {
      return Array.from(
        this._testElement.querySelectorAll<QtiAssessmentItemRef>(
          `qti-assessment-section[identifier="${sectionId}"] > qti-assessment-item-ref`
        )
      )
        .map(ref => ref.identifier)
        .filter(Boolean);
    }

    private _clearLoadedItems(): void {
      const itemRefs = this._testElement?.querySelectorAll<QtiAssessmentItemRef>('qti-assessment-item-ref');
      Array.from(itemRefs || []).forEach(element => {
        element.xmlDoc = null;
      });
    }

    private _clearStimulusRef(): void {
      this.querySelectorAll('[data-stimulus-idref]').forEach(el => (el.innerHTML = ''));
    }

    private _isStaleNavigation(navigationId: number, controller: AbortController): boolean {
      return controller.signal.aborted || navigationId !== this._navigationId;
    }

    private _createNavigationError(error: any, type: string, id: string): NavigationError {
      return {
        message: error.message || `Failed to load ${type}: ${id}`,
        details: error,
        itemId: type === 'item' ? id : undefined,
        sectionId: type === 'section' ? id : undefined
      };
    }

    // ===========================================
    // EVENT DISPATCHING
    // ===========================================

    private _dispatchLoadingStarted(type: string, id: string): void {
      dispatchPublic(this, 'qc-test-navigation-started', { type: type as 'item' | 'section', id });
    }

    private _dispatchLoadingEnded(type: string, id: string): void {
      this.dispatchEvent(
        new CustomEvent('qti-navigation-loading-ended', {
          detail: { type, id },
          bubbles: true,
          composed: true
        })
      );
    }

    private _dispatchError(error: NavigationError): void {
      dispatchPublic(this, 'qc-test-navigation-failed', error);
    }

    /** The items are in the DOM: tell hosts the new position rendered (`qc-test-navigated`) and which items it holds. */
    private _dispatchTestLoaded(results: any[], type: 'item' | 'section', id: string): void {
      requestAnimationFrame(() => {
        dispatchPublic(
          this,
          'qc-test-rendered',
          results.map(({ itemRef }) => ({
            identifier: itemRef?.identifier,
            element: itemRef
          }))
        );
        dispatchPublic(this, 'qc-test-navigated', { type, id });
      });
    }
  }

  return TestNavigationClass as Constructor<ITestNavigationMixin> & T;
};
