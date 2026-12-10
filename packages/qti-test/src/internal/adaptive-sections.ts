import type { AssessmentResult } from '@qti-components/delivery';
import type { CatEngine } from '../types/cat-engine';

const ITEM_REF = 'qti-assessment-item-ref';

/** One `qti-adaptive-selection` section and how far the engine got in it. */
interface Adaptive {
  identifier: string;
  /** The item-refs the engine has not selected yet, by identifier. */
  pool: Map<string, Element>;
  /** The item-refs the engine selected, in the order it gave them. */
  given: string[];
  /** The given items whose results went to the engine. */
  sent: Set<string>;
  started: boolean;
  ended: boolean;
}

/** What `qti-test` does for the adaptive sections. */
export interface AdaptiveHooks {
  engine(): CatEngine | null | undefined;
  /** The candidate's results as they are now (`qtiTest.assessmentResult()`). */
  results(): AssessmentResult;
  /** Item-refs the engine selected are in the test now: register them. */
  added(itemRefs: Element[]): void;
  /** Items were added or a section ended: derive the test again. */
  changed(): void;
  /** The outcomes the engine returned for a section. */
  outcomes(sectionIdentifier: string, result: AssessmentResult): void;
}

/** Whether `b` comes after `a` in the document, and is not inside it. */
const follows = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

/**
 * The sections of a test whose items an external CAT engine selects (`qti-adaptive-selection`, QTI 3
 * implementation guide §4.5 and info model §2.8.4).
 *
 * When the test is loaded, each adaptive section's item-refs are taken out: they are the pool the
 * engine selects from. When the candidate reaches the section, and each time they leave the last
 * item given, the engine is asked for the next items (with the results it has not had), which are
 * added to the end of the section; none ends it.
 *
 * @internal
 */
export class AdaptiveSections {
  #hooks: AdaptiveHooks;
  #sections = new Map<string, Adaptive>();
  /** One engine call at a time: a second Next waits for the first. */
  #queue: Promise<unknown> = Promise.resolve();

  constructor(hooks: AdaptiveHooks) {
    this.#hooks = hooks;
  }

  /** The test has adaptive sections whose items the engine selects. */
  get active(): boolean {
    return this.#sections.size > 0;
  }

  /** Takes the item-refs out of the adaptive sections of a test document that has not rendered yet. */
  take(doc: ParentNode): void {
    this.#sections.clear();
    for (const section of doc.querySelectorAll('qti-assessment-section')) {
      if (![...section.children].some(child => child.localName === 'qti-adaptive-selection')) continue;
      const refs = [...section.children].filter(child => child.localName === ITEM_REF);
      for (const ref of refs) ref.remove();
      const identifier = section.getAttribute('identifier') ?? '';
      this.#sections.set(identifier, {
        identifier,
        pool: new Map(refs.map(ref => [ref.getAttribute('identifier') ?? '', ref])),
        given: [],
        sent: new Set(),
        started: false,
        ended: false
      });
    }
  }

  /**
   * Whether `itemRef` is in an adaptive section: its branch rules and pre-conditions are ignored, as
   * the engine sequences the section (IMS CAT 1.0 §6).
   */
  selects(itemRef: Element | null | undefined): boolean {
    const section = itemRef?.parentElement;
    return !!section && this.#sections.has(section.getAttribute('identifier') ?? '');
  }

  /**
   * The adaptive section that goes on after `itemRef`: its identifier when `itemRef` is the last item
   * the engine gave there and the section has not ended, else null.
   */
  continuesAfter(itemRef: Element | null | undefined): string | null {
    const section = itemRef?.parentElement;
    const adaptive = section ? this.#sections.get(section.getAttribute('identifier') ?? '') : undefined;
    if (!adaptive || adaptive.ended) return null;
    return adaptive.given.at(-1) === itemRef?.getAttribute('identifier') ? adaptive.identifier : null;
  }

  /**
   * The candidate moves on from `from` (null: the test starts). When `from` is the last item given in
   * an open adaptive section, the engine selects what comes next there; then every adaptive section
   * the candidate reaches before the next item gets its first items. Resolves true when items were
   * added. Rejects when the engine fails or selects an item the section does not have.
   */
  advance(test: Element, from: Element | null): Promise<boolean> {
    const step = this.#queue.then(() => this.#advance(test, from));
    this.#queue = step.catch(() => undefined);
    return step;
  }

  async #advance(test: Element, from: Element | null): Promise<boolean> {
    let added = false;
    const open = from ? this.continuesAfter(from) : null;
    if (open) added = await this.#ask(test, this.#sections.get(open)!);
    for (;;) {
      const refs: Element[] = [...test.querySelectorAll(ITEM_REF)];
      const next = from ? refs[refs.indexOf(from) + 1] : refs[0];
      const entering = [...this.#sections.values()].find(adaptive => {
        if (adaptive.started) return false;
        const element = this.#element(test, adaptive);
        return !!element && (!from || follows(from, element)) && (!next || follows(element, next));
      });
      if (!entering) break;
      added = (await this.#ask(test, entering)) || added;
    }
    return added;
  }

  /** Asks the engine for the section's next items, with the results it has not had, and adds them. */
  async #ask(test: Element, adaptive: Adaptive): Promise<boolean> {
    const engine = this.#hooks.engine();
    if (!engine) throw new Error('The test has an adaptive section, and no catEngine to select its items.');
    const results = this.#unsent(adaptive);
    const answer = await engine.nextItems(adaptive.identifier, results);
    adaptive.started = true;
    for (const item of results.itemResult ?? []) adaptive.sent.add(item.identifier);
    if (answer.assessmentResult) this.#hooks.outcomes(adaptive.identifier, answer.assessmentResult);
    const ids = answer.itemIdentifiers ?? [];

    const element = this.#element(test, adaptive);
    if (!ids.length || !element) {
      adaptive.ended = true;
      this.#hooks.changed();
      return false;
    }
    const wrong = ids.filter((id, index) => !adaptive.pool.has(id) || ids.indexOf(id) !== index);
    if (wrong.length) {
      throw new Error(
        `The CAT engine selected ${wrong.join(', ')}, which section ${adaptive.identifier} does not have or gave before.`
      );
    }
    const refs = ids.map(id => adaptive.pool.get(id)!);
    for (const id of ids) adaptive.pool.delete(id);
    adaptive.given.push(...ids);
    element.append(...refs);
    this.#hooks.added(refs);
    this.#hooks.changed();
    return true;
  }

  /**
   * Ends the open adaptive sections `which` picks, before their engine ended them: their time was up,
   * the test was submitted, or the candidate left them for good. The results not sent yet go to the
   * engine's `endSection`, the stage's deferred results (QTI 3 info model §2.8.4 step 3), and the
   * outcomes it answers are taken. A section whose call fails stays open, so a later end tries again.
   */
  end(test: Element, which: (section: Element) => boolean): Promise<void> {
    const step = this.#queue.then(() => this.#end(test, which));
    this.#queue = step.catch(() => undefined);
    return step;
  }

  /** Ends the open adaptive sections a time-up covers: the test's, a test part's, or a section's and those inside it. */
  endAtTimeUp(test: Element, scope: string, identifier: string): Promise<void> {
    if (scope === 'test') return this.end(test, () => true);
    const level = scope === 'testPart' ? 'qti-test-part' : scope === 'section' ? 'qti-assessment-section' : null;
    if (!level) return Promise.resolve();
    // `closest` counts the section itself: a section's time-up ends it and the sections inside it.
    return this.end(test, section => !!section.closest(`${level}[identifier="${CSS.escape(identifier)}"]`));
  }

  /** The open adaptive section `itemRef` is in: its engine started it and has not ended it. Else null. */
  openSectionOf(itemRef: Element | null | undefined): Element | null {
    const section = itemRef?.parentElement;
    const adaptive = section ? this.#sections.get(section.getAttribute('identifier') ?? '') : undefined;
    return adaptive?.started && !adaptive.ended ? section! : null;
  }

  async #end(test: Element, which: (section: Element) => boolean): Promise<void> {
    for (const adaptive of this.#sections.values()) {
      if (!adaptive.started || adaptive.ended) continue;
      const element = this.#element(test, adaptive);
      if (!element || !which(element)) continue;
      const results = this.#unsent(adaptive);
      const answer = (await this.#hooks.engine()?.endSection?.(adaptive.identifier, results)) || undefined;
      for (const item of results.itemResult ?? []) adaptive.sent.add(item.identifier);
      adaptive.ended = true;
      if (answer?.assessmentResult) this.#hooks.outcomes(adaptive.identifier, answer.assessmentResult);
      this.#hooks.changed();
    }
  }

  /** The results of the items given in the section and presented, that the engine has not had. */
  #unsent(adaptive: Adaptive): AssessmentResult {
    const { context, itemResult = [] } = this.#hooks.results();
    const unsent = itemResult.filter(
      item =>
        adaptive.given.includes(item.identifier) &&
        !adaptive.sent.has(item.identifier) &&
        item.sessionStatus !== 'initial'
    );
    return { context, ...(unsent.length ? { itemResult: unsent } : {}) };
  }

  #element(test: Element, adaptive: Adaptive): Element | null {
    return test.querySelector(`qti-assessment-section[identifier="${CSS.escape(adaptive.identifier)}"]`);
  }
}
