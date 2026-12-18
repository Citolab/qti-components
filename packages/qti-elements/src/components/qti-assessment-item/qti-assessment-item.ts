import { provide } from '@lit/context';
import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';

import { itemContext, itemContextVariables } from '@qti-components/base/internal';

import { dispatchPublic } from '../../public-events';
import styles from './qti-assessment-item.styles';

import type { CSSResultGroup, PropertyValues } from 'lit';
import type { QtiTemplateProcessing } from '../qti-template-processing/qti-template-processing.js';
import type { InteractionChangedDetails, OutcomeEntry, SetOutcomesDetails } from '../../internal/event-types.ts';
import type { ResponseInteraction } from '@qti-components/base';
import type { RegisteredInteraction } from '@qti-components/base';
import type { VariableDeclaration, VariableValue } from '@qti-components/base';
import type { OutcomeVariable, ResponseVariable, TemplateVariable } from '@qti-components/base';
import type QtiRegisterVariable from '../../internal/events/qti-register-variable.ts';
import type { ItemContext } from '@qti-components/base';
import type { QtiItemState } from '@qti-components/base';

/** The variable types a persisted state keeps; anything else (a built-in without one) goes without. */
const STATE_KINDS = ['response', 'outcome', 'template', 'context'] as const;

/** A value as a state keeps it: strings, a list of strings, or NULL; a number becomes a string. */
const stateValue = (value: unknown): string | string[] | null => {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) return value.map(String);
  return String(value);
};

/**
 * @summary The qti-assessment-item element contains all the other QTI 3 item structures.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/impl#h.dltnnj87l0yj
 *
 * @dependency qti-feedback
 * @dependency qti-responseprocessing
 *
 * @event qti-item-context-updated - Emitted when through a user action the itemContext is updated,
 * typically on interaction with the interactions, or calling response processing.
 * @fires qc-item-attempt-ended - An attempt ended and its outcomes are final (`ItemAttemptEndedDetail`).
 * @fires qc-item-loaded - The item is parsed and its declarations are known (`{ identifier }`).
 * @fires qc-item-state-changed - The item's persistable state changed (`QtiItemState`), at most once per task.
 *
 * @slot - the item's content: declarations, `qti-item-body`, processing and `qti-catalog-info` (hidden:
 *   catalogs are not supported yet).
 */

/**
 * What the item needs of its response processing: start a run for an attempt. The result of a run
 * that ends the attempt comes back as an event; a background run returns its outcomes.
 */
interface ResponseProcessor {
  processResponse(options: { numAttempts: number; endsAttempt?: true }): void;
  processResponse(options: { numAttempts: number; endsAttempt: false }): OutcomeEntry[];
}

/**
 * @attr {string} tool-name - Not read: the authoring tool that wrote the item, as metadata.
 * @attr {string} tool-version - Not read: the version of that tool, as metadata.
 *
 * @public
 */
export class QtiAssessmentItem extends LitElement {
  static override styles: CSSResultGroup = styles;

  #itemTitle: string | undefined;
  #templateProcessing: QtiTemplateProcessing | null = null;

  @property({ type: String }) identifier: string = '';
  @property({ type: String }) adaptive: 'true' | 'false' = 'false';
  /*
   * `attribute` spelled out: Lit derives `timedependent` from the property
   * name, while QTI writes `time-dependent`. Without it the attribute never
   * reached the property, so an item declaring `time-dependent="true"` still
   * reported false to `test-navigation`, which reads this to build the computed
   * item context.
   */
  @property({ type: String, attribute: 'time-dependent' }) timeDependent: 'true' | 'false' | null = null;

  @property({ type: String })
  override get title(): string {
    return this.#itemTitle;
  }
  override set title(value: string) {
    this.#itemTitle = value;
    this.removeAttribute('title');
    this.setAttribute('data-title', value);
  }

  /**
   * Locks the item, for example once it is submitted. Published in the item context, which the
   * interactions inside follow, so the item keeps no list of them to set it on.
   */
  @property({ type: Boolean }) disabled: boolean;

  /**
   * Shows the item for reading only. Published in the item context, which the interactions inside
   * follow, so the item keeps no list of them to set it on.
   */
  @property({ type: Boolean }) readonly: boolean;

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const readonlyChanged = changed.has('readonly') && (this.readonly ?? false) !== (this._context.readonly ?? false);
    const disabledChanged = changed.has('disabled') && (this.disabled ?? false) !== (this._context.disabled ?? false);
    if (readonlyChanged || disabledChanged) {
      this._context = {
        ...this._context,
        ...(readonlyChanged ? { readonly: !!this.readonly } : {}),
        ...(disabledChanged ? { disabled: !!this.disabled } : {})
      };
    }
  }

  @provide({ context: itemContext })
  private _context: ItemContext = {
    variables: itemContextVariables
  };

  /**
   * Sets the identifier for the assessment item reference if this item is in a test.
   * The test sets it right after `qc-item-rendered`, in the same task: a listener reads it in a
   * microtask.
   *
   * @param identifier - The identifier for the assessment item reference.
   */
  public set assessmentItemRefId(identifier: string) {
    this._context = { ...this._context, identifier };
  }

  public get assessmentItemRefId(): string {
    return this._context.identifier;
  }

  /**
   * The item's whole context, declarations included, for reading. `variables` is the trimmed view
   * for hosts; the test needs the declarations too, and used to reach for the private field.
   */
  public get itemContext(): Readonly<ItemContext> {
    return this._context;
  }

  public get variables(): VariableValue<string | string[] | null>[] {
    return this._context.variables.map(v => ({
      identifier: v.identifier,
      value: v.value,
      type: v.type,
      // add externalscored, a fixed prop to the test, so the testcontext can read and decide how to score this item
      ...(v.type === 'outcome' && v.identifier === 'SCORE'
        ? { externalScored: (v as OutcomeVariable).externalScored }
        : {})
    }));
  }

  public set variables(value: VariableValue<string | string[] | null>[]) {
    if (!Array.isArray(value) || value.some(v => !('identifier' in v))) {
      console.warn('variables property should be an array of VariableDeclaration');
      return;
    }
    const previous = this._context.variables;
    // Recognised by their declaration, or by their own type: a template declaration registers after
    // its first render, so a test restoring on connect can get here before it has.
    const restoredTemplates = value.filter(
      v =>
        v.value !== null &&
        v.value !== undefined &&
        (v.type === 'template' ||
          previous.some(declared => declared.identifier === v.identifier && declared.type === 'template'))
    );
    restoredTemplates.forEach(v =>
      this.#restoredTemplateValues.set(v.identifier, v.value as Readonly<string | string[]>)
    );
    const templatesChanged = restoredTemplates.some(
      v =>
        JSON.stringify(previous.find(declared => declared.identifier === v.identifier)?.value) !==
        JSON.stringify(v.value)
    );

    this._context = {
      ...this._context,
      variables: this._context.variables.map(variable => {
        const matchingValue = value.find(v => v.identifier === variable.identifier);
        if (matchingValue) {
          return {
            ...variable,
            ...matchingValue,
            interpolationTable: (variable as OutcomeVariable).interpolationTable,
            matchTable: (variable as OutcomeVariable).matchTable
          };
        }
        return variable;
      })
    };

    // Restored after the first processing run: correct responses still follow the values it drew.
    if (this.#templatesProcessed && templatesChanged) {
      this.#runTemplateProcessing();
    }

    // The interactions take the answers over from the context, some of them a moment from now, and
    // a different answer can mean a different verdict. Look once they have.
    void this.updateComplete.then(() => this.#revalidate());
    if (this.isConnected) this.#beginFirstAttempt();
    this.#stateChanged();
  }

  public get state(): ItemContext['state'] {
    return this._context.state;
  }

  public set state(value: ItemContext['state']) {
    this._context = {
      ...this._context,
      state: value ? { ...value } : undefined
    };
    this.#stateChanged();
  }

  /**
   * The item's persistable state, as `qc-item-state-changed` sends it: the values without their
   * declarations, each interaction's own state, and the seed a `<qti-item>` shuffled it with.
   * `<qti-item>` hands it out as its `state`; in a test the identifier is the item-ref's.
   *
   * @internal
   */
  public get persistableState(): QtiItemState {
    const { variables, state } = this._context;
    const seed = this.dataset.qcSeed;
    return {
      identifier: this.assessmentItemRefId || this.identifier,
      variables: variables.map(({ identifier, type, value }) => ({
        identifier,
        ...(STATE_KINDS.includes(type as (typeof STATE_KINDS)[number])
          ? { type: type as (typeof STATE_KINDS)[number] }
          : {}),
        value: stateValue(value)
      })),
      ...(state && Object.keys(state).length ? { state: { ...state } } : {}),
      ...(seed ? { seed } : {})
    };
  }

  #stateChangePending = false;

  /** Sends `qc-item-state-changed` once, after the changes of this task. */
  #stateChanged(): void {
    if (this.#stateChangePending || !this.isConnected) return;
    this.#stateChangePending = true;
    queueMicrotask(() => {
      this.#stateChangePending = false;
      if (this.isConnected) dispatchPublic(this, 'qc-item-state-changed', this.persistableState);
    });
  }

  #onContextUpdated = () => this.#stateChanged();

  #initialContext: Readonly<ItemContext> = { ...this._context, variables: this._context.variables };
  /**
   * Template values handed in through `variables` — drawn in an earlier visit or session. Template
   * processing keeps them instead of drawing again, so the candidate sees the question they
   * answered, and still runs, so correct responses are derived from them.
   */
  #restoredTemplateValues = new Map<string, Readonly<string | string[]>>();
  #templatesProcessed = false;
  /** Registered candidate-input interactions. Extension point: a subclass may read them to change how they present. */
  protected interactionElements: RegisteredInteraction[] = [];

  /** @deprecated use variables property instead */
  set responses(myResponses: ResponseInteraction[]) {
    if (myResponses) {
      for (const response of myResponses) {
        const responseVariable = this.getResponse(response.responseIdentifier);
        if (responseVariable) {
          this.updateResponseVariable(response.responseIdentifier, response.response);
        }

        const interaction: RegisteredInteraction | undefined = this.interactionElements.find(
          i => i.getAttribute('response-identifier') === response.responseIdentifier
        );
        if (interaction) {
          interaction.response = response.response;
        }
      }
    }
  }

  override render() {
    return html`<slot></slot>`;
  }

  override connectedCallback(): void {
    this.#attachEventListeners();
    super.connectedCallback();
    this.updateComplete.then(() => {
      // The verdict goes in first, so whoever hears the item connect reads it with the rest.
      this.validate(false);
      this.#beginFirstAttempt();
      dispatchPublic(this, 'qc-item-loaded', { identifier: this.identifier });
      dispatchPublic(this, 'qc-item-rendered', this);
      // Internal plumbing: the test and the item container listen for this name.
      this.dispatchEvent(
        new CustomEvent<QtiAssessmentItem>('qti-assessment-item-connected', {
          bubbles: true,
          composed: true,
          detail: this
        })
      );
      this.#processTemplates();
    });
  }

  override disconnectedCallback(): void {
    this.#removeEventListeners();
    super.disconnectedCallback();
  }

  #attachEventListeners() {
    this.addEventListener('qti-register-variable', this.#handleRegisterVariable);
    this.addEventListener('qti-register-interaction', this.#handleRegisterInteraction);
    this.addEventListener('end-attempt', this.#handleEndAttempt);
    this.addEventListener('qc-item-set-outcomes', this.#handleSetOutcomes);
    this.addEventListener('qti-set-template-value', this.#handleSetTemplateValue);
    this.addEventListener('qti-set-correct-response', this.#handleSetCorrectResponse);
    this.addEventListener('qti-interaction-response', this.#handleUpdateResponseVariable);
    this.addEventListener('qti-item-context-updated', this.#onContextUpdated);
  }

  #removeEventListeners() {
    this.removeEventListener('qti-register-variable', this.#handleRegisterVariable);
    this.removeEventListener('qti-register-interaction', this.#handleRegisterInteraction);
    this.removeEventListener('end-attempt', this.#handleEndAttempt);
    this.removeEventListener('qc-item-set-outcomes', this.#handleSetOutcomes);
    this.removeEventListener('qti-set-template-value', this.#handleSetTemplateValue);
    this.removeEventListener('qti-set-correct-response', this.#handleSetCorrectResponse);
    this.removeEventListener('qti-interaction-response', this.#handleUpdateResponseVariable);
    this.removeEventListener('qti-item-context-updated', this.#onContextUpdated);
  }

  #handleRegisterVariable = (e: QtiRegisterVariable) => {
    e.stopImmediatePropagation();
    const { variable } = e.detail;
    const restored = variable.type === 'template' ? this.#restoredTemplateValues.get(variable.identifier) : undefined;
    const registered = restored !== undefined ? { ...variable, value: restored } : variable;
    this._context = { ...this._context, variables: [...this._context.variables, registered] };
    this.#initialContext = this._context;
    e.stopPropagation();
  };

  #handleRegisterInteraction = (e: CustomEvent<{ interaction: string; interactionElement: RegisteredInteraction }>) => {
    e.stopImmediatePropagation();
    this.interactionElements.push(e.detail.interactionElement);
  };

  #handleEndAttempt = (e: CustomEvent<{ responseIdentifier: string; countAttempt: boolean }>) => {
    e.stopImmediatePropagation();
    const { responseIdentifier, countAttempt } = e.detail;
    this.validate();
    this.updateResponseVariable(responseIdentifier, 'true');
    this.#processResponse(countAttempt, true, responseIdentifier);
  };

  /**
   * Applies the outcomes of a processing run, ours or a backend's, in one update, with the
   * interactions' validity.
   *
   * completionStatus is response processing's to set (QTI info model §2.2.2). When an attempt of a
   * non-adaptive item ends and processing left it `unknown`, the item marks it `completed`: the
   * attempt is done. TAO does the same, and the 1EdTech results-reporting reference results expect
   * it. An adaptive item is completed only by its own processing.
   */
  #handleSetOutcomes = (e: CustomEvent<SetOutcomesDetails>) => {
    e.stopImmediatePropagation();
    const { outcomes = [], responseProcessed = false } = e.detail ?? {};
    const completion: OutcomeEntry[] = [];
    if (responseProcessed && this.adaptive === 'false') {
      const sent = outcomes.find(o => o.identifier === 'completionStatus')?.value;
      if ((sent ?? this.getVariable('completionStatus')?.value) === 'unknown') {
        completion.push({ identifier: 'completionStatus', value: 'completed' });
      }
    }
    this.#applyOutcomes([...outcomes, ...completion], this.#checkValidity(false));

    if (responseProcessed) {
      // `responseProcessed` marks this as the end of an attempt (vs. a plain
      // selection, which fires the same event without the flag). Lets listeners
      // react only when an attempt actually ends.
      this.dispatchEvent(
        new CustomEvent<{ itemContext: ItemContext; responseProcessed: boolean }>('qti-item-context-updated', {
          bubbles: true,
          composed: true,
          detail: { itemContext: this._context, responseProcessed: true }
        })
      );
    }
  };

  #handleSetTemplateValue = (e: CustomEvent<{ templateIdentifier: string; value: string | string[] | null }>) => {
    e.stopImmediatePropagation();
    const { templateIdentifier, value } = e.detail;
    if (!this.#restoredTemplateValues.has(templateIdentifier)) {
      this.updateTemplateVariable(templateIdentifier, value ?? undefined);
    }
    e.stopPropagation();
  };

  #handleSetCorrectResponse = (e: CustomEvent<{ responseIdentifier: string; value: string | string[] | null }>) => {
    e.stopImmediatePropagation();
    const { responseIdentifier, value } = e.detail;
    this.updateCorrectResponse(responseIdentifier, value ?? undefined);
    e.stopPropagation();
  };

  #handleUpdateResponseVariable = (e: CustomEvent<ResponseInteraction>) => {
    e.stopImmediatePropagation();

    const { responseIdentifier, response, state } = e.detail;
    this.updateResponseVariable(responseIdentifier, response);
    if (state !== undefined) {
      this._context = {
        ...this._context,
        state: {
          ...(this._context.state || {}),
          [responseIdentifier]: state
        }
      };
    }

    // The interaction has updated its own validity by now; publish the verdict with the answer.
    this.validate(false);

    this.dispatchEvent(
      new CustomEvent<{ itemContext: ItemContext }>('qti-item-context-updated', {
        bubbles: true,
        composed: true,
        detail: { itemContext: this._context }
      })
    );
  };

  async #processTemplates(): Promise<void> {
    const templateDeclarations = Array.from(this.querySelectorAll<LitElement>('qti-template-declaration'));
    if (templateDeclarations.length > 0) {
      await Promise.all(templateDeclarations.map(declaration => declaration.updateComplete));
      await Promise.resolve();
    }

    this.#templateProcessing = this.querySelector<QtiTemplateProcessing>('qti-template-processing');
    this.#templatesProcessed = true;
    // Run template processing before first presentation
    this.#runTemplateProcessing();
  }

  #runTemplateProcessing(): void {
    if (!this.#templateProcessing) return;
    this.#templateProcessing.process();
    this.#initialContext = { ...this._context, variables: this._context.variables };
  }

  /**
   * Scores the attempt. The item does not score itself: its response processing does, like a
   * backend, and sends the outcomes back in `qc-item-set-outcomes`, which the item applies in one
   * update. The item keeps the attempt count (QTI info model §2.2.2: the delivery engine maintains
   * numAttempts) and hands the new count to the run, whose rules may read it. Without response
   * processing the item only counts the attempt. A run that throws still counts the attempt and applies
   * no outcomes.
   *
   * @returns whether the item has response processing.
   */
  public processResponse(countNumAttempts = true, reportValidityAfterScoring = true): boolean {
    return this.#processResponse(countNumAttempts, reportValidityAfterScoring);
  }

  /**
   * Scores the responses as they are now without ending the attempt, for a part with simultaneous
   * submission, which submits all its items at once (QTI 3 info model §2.8.2; roadmap 1 T6). The run
   * sees the attempt begun (`numAttempts` one more than ended) and starts every outcome from its
   * default. Nothing is applied or sent: the item keeps its outcomes, and the outcomes the run gave
   * (without `numAttempts` and `completionStatus`) are returned for the delivery to hold until the
   * part is submitted (`plans/qti-decisions.md` Q-3).
   *
   * @internal `test-navigation` calls it on every response change in a simultaneous part.
   * @returns the outcomes, or null when the item has no response processing.
   */
  public scoreResponse(): OutcomeEntry[] | null {
    const processor = this.querySelector<HTMLElement & Partial<ResponseProcessor>>('qti-response-processing');
    if (typeof processor?.processResponse !== 'function') return null;
    return processor.processResponse({ numAttempts: +this.getVariable('numAttempts')?.value + 1, endsAttempt: false });
  }

  #processResponse(countNumAttempts: boolean, reportValidity: boolean, endedBy?: string): boolean {
    this.#checkValidity(reportValidity);
    this.#resetOtherEndAttempts(endedBy);

    const numAttempts = +this.getVariable('numAttempts')?.value + (countNumAttempts ? 1 : 0);
    const processor = this.querySelector<HTMLElement & Partial<ResponseProcessor>>('qti-response-processing');
    if (typeof processor?.processResponse === 'function') {
      try {
        processor.processResponse({ numAttempts });
      } catch (error) {
        // The attempt started, so it counts (QTI info model §2.2.2), as in TAO and Amp-up; the
        // outcomes of a run that failed are not applied.
        this.#applyOutcomes([{ identifier: 'numAttempts', value: String(numAttempts) }]);
        throw error;
      }
      if (countNumAttempts) this.#sendAttemptEnded();
      return true;
    }
    dispatchPublic(this, 'qc-item-set-outcomes', {
      outcomes: [{ identifier: 'numAttempts', value: String(numAttempts) }],
      responseProcessed: true
    });
    if (countNumAttempts) this.#sendAttemptEnded();
    return false;
  }

  /** Sends `qc-item-attempt-ended`: the attempt's outcomes are applied, so they are final. */
  #sendAttemptEnded(): void {
    dispatchPublic(this, 'qc-item-attempt-ended', {
      item: this.identifier,
      numAttempts: Number(this.getVariable('numAttempts')?.value ?? 0),
      completionStatus: String(this.getVariable('completionStatus')?.value ?? 'unknown')
    });
  }

  /**
   * Sends `qc-item-attempt-ended` for an attempt the test has already scored and submitted. The
   * submit of a simultaneous part applies the held outcomes itself, so no run here ends the attempt.
   *
   * @internal `test-navigation` calls it for each item of a submitted simultaneous part.
   */
  public reportAttemptEnded(): void {
    this.#sendAttemptEnded();
  }

  /**
   * QTI info model §2.4.5: when an attempt ends any other way than through an end-attempt
   * interaction, that interaction's response is `false`.
   */
  #resetOtherEndAttempts(endedBy: string | undefined): void {
    const others = Array.from(this.querySelectorAll('qti-end-attempt-interaction'), el =>
      el.getAttribute('response-identifier')
    ).filter(id => id && id !== endedBy);
    if (others.length === 0) return;
    this._context = {
      ...this._context,
      variables: this._context.variables.map(v => (others.includes(v.identifier) ? { ...v, value: 'false' } : v))
    };
  }

  public resetResponses() {
    this._context = this.#initialContext;
    if (this.isConnected) this.#beginFirstAttempt();
    this.#stateChanged();
  }

  /**
   * QTI info model §2.2.2: completionStatus is `not_attempted` until the first attempt starts, then
   * `unknown`. The attempt starts when the candidate gets the item, so an item on screen is never
   * `not_attempted` — also not after a reset or a restore that says so.
   */
  #beginFirstAttempt(): void {
    if (this.getVariable('completionStatus')?.value !== 'not_attempted') return;
    this._context = {
      ...this._context,
      variables: this._context.variables.map(v =>
        v.identifier === 'completionStatus' ? { ...v, value: 'unknown' } : v
      )
    };
  }

  protected getResponse(identifier: string): Readonly<ResponseVariable> {
    return this.getVariable(identifier) as ResponseVariable;
  }

  public getOutcome(identifier: string): Readonly<OutcomeVariable> {
    return this.getVariable(identifier) as OutcomeVariable;
  }

  protected getVariable(identifier: string): Readonly<VariableDeclaration<string | string[] | null>> {
    return this._context.variables.find(v => v.identifier === identifier) || null;
  }

  /** Extension point for presentation packages reacting to a candidate response change. */
  protected afterResponseVariableUpdated(): void {}

  // saving privates here: ------------------------------------------------------------------------------

  /**
   * Updates the response variable with the specified identifier to the given value.
   *
   * @protected
   *
   * This method is intended for internal use within the class and subclasses.
   * It should not be called externally by third parties.
   *
   * @param identifier - The identifier of the response variable to update.
   * @param value - The new value for the response variable.
   */
  public updateResponseVariable(identifier: string, value: string | string[] | undefined) {
    this._context = {
      ...this._context,
      variables: this._context.variables.map(v => (v.identifier !== identifier ? v : { ...v, value: value }))
    };

    this.afterResponseVariableUpdated();

    dispatchPublic(this, 'qc-item-response-changed', {
      item: this.identifier,
      responseIdentifier: identifier,
      response: Array.isArray(value) ? [...value] : value
    });

    // A different answer can mean a different verdict.
    this.validate(false);
  }

  /**
   * Updates the template variable with the specified identifier to the given value.
   */
  public updateTemplateVariable(identifier: string, value: string | string[] | undefined) {
    const templateVariable = this._context.variables.find(v => v.identifier === identifier && v.type === 'template') as
      | TemplateVariable
      | undefined;

    if (!templateVariable) {
      console.warn(`Can not set qti-template-identifier: ${identifier}, it is not available`);
      return;
    }

    const normalizedValue =
      templateVariable.cardinality === 'single'
        ? Array.isArray(value)
          ? value[0]
          : (value ?? null)
        : value === undefined || value === null
          ? null
          : Array.isArray(value)
            ? value
            : [value];

    this._context = {
      ...this._context,
      variables: this._context.variables.map(v =>
        v.identifier !== identifier
          ? v
          : {
              ...v,
              value: normalizedValue
            }
      )
    };

    this.dispatchEvent(
      new CustomEvent<{ itemContext: ItemContext }>('qti-item-context-updated', {
        bubbles: true,
        composed: true,
        detail: { itemContext: this._context }
      })
    );
  }

  /**
   * Updates the correct response for the specified response variable.
   */
  public updateCorrectResponse(identifier: string, value: string | string[] | undefined) {
    const responseVariable = this.getResponse(identifier);

    if (!responseVariable) {
      console.warn(`Can not set correct response for identifier: ${identifier}, it is not available`);
      return;
    }

    const normalizedValue =
      responseVariable.cardinality === 'single'
        ? Array.isArray(value)
          ? value[0]
          : (value ?? null)
        : value === undefined || value === null
          ? null
          : Array.isArray(value)
            ? value
            : [value];

    this._context = {
      ...this._context,
      variables: this._context.variables.map(v =>
        v.identifier !== identifier
          ? v
          : {
              ...v,
              correctResponse: normalizedValue
            }
      )
    };

    this.dispatchEvent(
      new CustomEvent<{ itemContext: ItemContext }>('qti-item-context-updated', {
        bubbles: true,
        composed: true,
        detail: { itemContext: this._context }
      })
    );
  }

  /**
   * Applies outcomes from a backend or a human scorer, in the shape `qc-item-outcomes-changed`
   * sends (`[{ identifier, value }]`), so a result goes back in unchanged. The item publishes once:
   * one `qc-item-outcome-changed` per outcome and one `qc-item-outcomes-changed`. An identifier the
   * item does not declare is skipped with a warning.
   */
  public setOutcomes(outcomes: readonly OutcomeEntry[]): void {
    this.#applyOutcomes(outcomes);
    this.dispatchEvent(
      new CustomEvent<{ itemContext: ItemContext }>('qti-item-context-updated', {
        bubbles: true,
        composed: true,
        detail: { itemContext: this._context }
      })
    );
  }

  /** @deprecated Use `setOutcomes([{ identifier, value }])`. Warns once; removed in 11. */
  public setOutcomeVariable(identifier: string, value: string | string[] | undefined) {
    this.#warnDeprecated('setOutcomeVariable');
    this.setOutcomes([{ identifier, value }]);
  }

  /**
   * @deprecated Use `setOutcomes([{ identifier, value }])`. Warns once; removed in 11. Unlike
   * `setOutcomes`, it does not send `qti-item-context-updated`.
   */
  public updateOutcomeVariable(identifier: string, value: string | string[] | undefined) {
    this.#warnDeprecated('updateOutcomeVariable');
    this.#applyOutcomes([{ identifier, value }]);
  }

  #warnedDeprecated = new Set<string>();

  #warnDeprecated(name: string): void {
    if (this.#warnedDeprecated.has(name)) return;
    this.#warnedDeprecated.add(name);
    console.warn(
      `[qti-components] \`${name}\` on the item is deprecated and will be removed in 11. ` +
        'Use `setOutcomes([{ identifier, value }])` instead.'
    );
  }

  /**
   * Publishes the outcomes (and the validity) in one update, then a `qc-item-outcome-changed` per
   * outcome with its final value and one `qc-item-outcomes-changed` with all of them.
   * An identifier the item does not declare is skipped with a warning; a later entry for the same
   * identifier wins.
   */
  #applyOutcomes(outcomes: readonly OutcomeEntry[], valid?: boolean) {
    const values = new Map<string, OutcomeEntry['value']>();
    for (const { identifier, value } of outcomes) {
      const variable = this.getVariable(identifier);
      if (!variable) {
        console.warn(`Can not set qti-outcome-identifier: ${identifier}, it is not available`);
        continue;
      }
      // A container outcome takes the container; NULL leaves it NULL, not a container of NULL.
      values.set(
        identifier,
        variable.cardinality === 'single' ? value : Array.isArray(value) ? value : value == null ? null : [value]
      );
    }
    const validChanged = valid !== undefined && valid !== this._context.valid;
    if (values.size === 0 && !validChanged) return;

    this._context = {
      ...this._context,
      ...(validChanged ? { valid } : {}),
      variables: this._context.variables.map(v =>
        values.has(v.identifier) ? { ...v, value: values.get(v.identifier) as string | string[] | null } : v
      )
    };

    if (values.size > 0) {
      for (const [outcomeIdentifier, value] of values) {
        dispatchPublic(this, 'qc-item-outcome-changed', {
          item: this.identifier,
          outcomeIdentifier,
          value: value as string | string[]
        });
      }
      dispatchPublic(this, 'qc-item-outcomes-changed', {
        item: this.identifier,
        outcomes: [...values].map(([identifier, value]) => ({ identifier, value }))
      });
    }
  }

  public validate(reportValidity = true): boolean {
    const isValid = this.#checkValidity(reportValidity);
    this.#publishValidity(isValid);
    return isValid;
  }

  #checkValidity(reportValidity: boolean): boolean {
    const isValid = this.interactionElements.every(interactionElement => interactionElement.validate());
    if (reportValidity) {
      this.reportValidity();
    }
    return isValid;
  }

  /** Puts the verdict in the item context, where the test and anything else can read it. */
  #publishValidity(valid: boolean): void {
    if (this._context.valid !== valid) {
      this._context = { ...this._context, valid };
    }
  }

  /**
   * Checks again after something the interactions' validity depends on changed without them saying
   * so (an answer handed in through `variables`), and tells the test if the verdict moved.
   */
  #revalidate(): void {
    const before = this._context.valid;
    this.validate(false);
    if (this._context.valid !== before) {
      this.dispatchEvent(
        new CustomEvent<{ itemContext: ItemContext }>('qti-item-context-updated', {
          bubbles: true,
          composed: true,
          detail: { itemContext: this._context }
        })
      );
    }
  }

  public reportValidity() {
    for (const interactionElement of this.interactionElements) {
      interactionElement.reportValidity();
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-assessment-item': QtiAssessmentItem;
  }
}
