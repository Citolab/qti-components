import { css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { consume } from '@lit/context';

import { Interaction, qtiContext } from '@qti-components/base';
import {
  isRecordValue,
  itemContext,
  readRecordFieldValues,
  removeDoubleSlashes,
  responseAttributeConverter
} from '@qti-components/base/internal';
import nativeCss from '@qti-components/theme/native-css';

import styles from './qti-portable-custom-interaction.styles';
import { dataUrlToFile, fileToDataUrl, isFileBaseType } from './file-response';
import {
  coerceBaseValue,
  recordFromQtiVariableJSON,
  recordResponseToQtiVariableJSON,
  recordToQtiVariableJSON
} from './record-response';
import requireJsSource from './vendor/require-js';

import type { CSSResultGroup, PropertyValues } from 'lit';
import type { BaseType, Cardinality, ItemContext, QtiContext } from '@qti-components/base';
import type { RecordValue } from '@qti-components/base';
import type { PciInteractionStatus, PciResponseDeclaration, QtiVariableJSON, ResponseVariableType } from './interface';

/**
 * Text for an inline `<script>`: a `</script` inside it would end the element early.
 *
 * @internal
 */
export const inlineScriptText = (text: string) => text.replace(/<\/(script)/gi, '<\\/$1');

/**
 * Text for an inline `<style>`: a `</style` inside it would end the element early.
 *
 * @internal
 */
export const inlineStyleText = (text: string) => text.replace(/<\/(style)/gi, '<\\/$1');

/** Statuses in which the item is showing the correct response, so a PCI may legitimately see it. */
const STATUSES_SHOWING_CORRECT_RESPONSE: PciInteractionStatus[] = ['solution', 'review'];

/** A response value as this interaction holds it: a record response is its field map. */
type PciResponseValue = string | string[] | RecordValue;

/**
 * Whether a response variable actually declares a correct response.
 *
 * Non-single cardinality yields `[]` for an empty `<qti-correct-response>`, which is "no correct
 * response" and must not be reported as one. A record's correct response is a field map.
 */
function hasCorrectResponseValue(value: PciResponseValue | null | undefined): boolean {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (isRecordValue(value)) return Object.keys(value).length > 0;
  return value !== '';
}

/**
 * Places a Portable Custom Interaction (PCI) in the item: an interaction with its own user
 * interface and behaviour, built as a JavaScript (AMD) module.
 *
 * The PCI runs in an iframe. Its response and its state are part of the item session, like those of
 * any other interaction. Every `data-*` attribute reaches the PCI in its `properties`.
 *
 * A PCI from a content package is prepared before it renders, by the `configurePci` transform, which
 * the host calls in `postLoadTransformCallback`. It sets `data-base-url`, copies the module paths from
 * the package's module resolution files into `qti-interaction-modules`, and gives two PCIs of the
 * same type in one item different type identifiers. It does not add a missing `module`.
 *
 * QTI: [3.2.23 Portable Custom Interaction (PCI)](https://www.imsglobal.org/spec/qti/v3p0/impl#h.98xaka8g51za)
 *
 * @attr {string} response-identifier - Required. Identifier of the bound response variable.
 * @attr {string} custom-interaction-type-identifier - Required. Identifies the type of PCI; QTI
 *   recommends a URN, such as `urn:fdc:example.com:2023:pci:graphing`.
 * @attr {string} module - Required, also with `qti-interaction-modules`, where QTI makes it
 *   optional. Id of the AMD module to load.
 * @attr {string} data-base-url - Not QTI. The folder the module's paths, and every relative URL
 *   inside the PCI, resolve against. The `configurePci` transform sets it; without it, the site's root.
 * @attr {string} data-require-paths - Not QTI. JSON object of extra RequireJS `paths`: module id to URL.
 * @attr {string} data-require-shim - Not QTI. JSON object of RequireJS `shim`, for scripts that are
 *   not AMD modules.
 * @attr {boolean} data-use-default-paths - Not QTI. Has no effect.
 *
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 *
 * @public
 */
export class QtiPortableCustomInteraction extends Interaction {
  #value: PciResponseValue;

  protected _iframeLoaded = false;
  protected _interactionReady = false;
  protected _pendingMessages: Array<{ method: string; params: any }> = [];
  protected iframe: HTMLIFrameElement;
  protected _iframeMessageOrigin: string | null = null;

  // This implementation always renders inside an iframe.
  static override styles: CSSResultGroup = [
    styles,
    css`
      :host {
        display: block;
        width: 100%;
        min-height: 50px;
      }
    `
  ];

  @property({ type: String, attribute: 'module' })
  module: string;

  @property({ type: String, attribute: 'custom-interaction-type-identifier' })
  customInteractionTypeIdentifier: string;

  @property({ type: String, attribute: 'data-require-paths' })
  requirePathsJson: string = '';

  @property({ type: String, attribute: 'data-require-shim' })
  requireShimJson: string = '';

  /** Not QTI. A RequireJS to load in the iframe instead of the built-in copy. */
  @property({ type: String, attribute: 'data-require-js-url' })
  requireJsUrl: string = '';

  @property({ type: String, attribute: 'data-base-url' })
  baseUrl: string = '';

  @property({ type: Boolean, attribute: 'data-use-default-paths' })
  useDefaultPaths = false;

  /**
   * Not QTI. The item status the PCI gets when it starts. It gets the correct response only with
   * `solution` or `review`.
   */
  @property({ type: String, attribute: 'data-status' })
  status: PciInteractionStatus = 'interacting';

  #responseDeclaration: PciResponseDeclaration | null = null;

  /**
   * Response declaration passed into the PCI configuration, so a PCI can render
   * the correct response itself instead of having it pushed in as a response.
   *
   * Derived from the item context, unless a host sets it explicitly - the
   * correct response viewer does, since it has no response declaration of its own.
   *
   * See https://github.com/1EdTech/qti-project-management/issues/210
   */
  set responseDeclaration(declaration: PciResponseDeclaration | null) {
    this.#responseDeclaration = declaration;
  }

  get responseDeclaration(): PciResponseDeclaration | null {
    if (this.#responseDeclaration) {
      return this.#responseDeclaration;
    }

    const variable = this.responseVariable;
    if (!variable) {
      return null;
    }

    const declaration: PciResponseDeclaration = {
      baseType: variable.baseType,
      cardinality: variable.cardinality
    };

    const correctResponse = variable.correctResponse as PciResponseValue | null | undefined;
    if (hasCorrectResponseValue(correctResponse)) {
      declaration.correctResponse = { value: correctResponse };
    }

    return declaration;
  }

  /**
   * The declaration as it goes into the PCI configuration.
   *
   * `correctResponse` is withheld unless the item is actually showing a solution. A PCI is
   * third-party code running in an iframe, and there is no reason for it to hold the answer key
   * while the candidate is still working - the use case this field exists for only applies once
   * the status says the correct response is being shown.
   *
   * The filter sits here rather than in the `responseDeclaration` getter so it also covers a
   * declaration a host set explicitly, not just the one derived from the item context.
   */
  #responseDeclarationForStatus(): PciResponseDeclaration | null {
    const declaration = this.responseDeclaration;
    if (!declaration?.correctResponse) {
      return declaration;
    }
    if (STATUSES_SHOWING_CORRECT_RESPONSE.includes(this.status)) {
      return declaration;
    }

    const { correctResponse: _withheld, ...rest } = declaration;
    return rest;
  }

  @state()
  private _errorMessage: string = null;

  @consume({ context: itemContext, subscribe: true })
  @state()
  protected context?: ItemContext;

  @consume({ context: qtiContext, subscribe: true })
  @state()
  protected qtiContext?: QtiContext;

  @property({ attribute: 'response', reflect: false, converter: responseAttributeConverter({ emptyAs: null }) })
  response: string | string[] | null = null;

  #parsedRequirePaths: Record<string, string | string[]> = null;
  #parsedRequireShim: Record<string, any> = null;
  #pciValidity: boolean | null = null;
  #pciCustomValidityMessage = '';
  /** Whether the PCI in the current iframe has had its say on validity: it is ready, has answered, or failed to load. */
  #pciHeardFrom = false;

  /**
   * Parse the require paths JSON string into an object
   */
  #getRequirePaths(): Record<string, string | string[]> {
    if (this.#parsedRequirePaths === null && this.requirePathsJson) {
      try {
        const parsedJson = JSON.parse(this.requirePathsJson);
        if (Array.isArray(parsedJson) || !parsedJson || typeof parsedJson !== 'object') {
          throw new Error('Require paths must be a JSON object.');
        }
        this.#parsedRequirePaths = parsedJson;
      } catch (e) {
        console.error('Error parsing require paths JSON:', e);
        this._errorMessage = `Error parsing require paths JSON: ${e.message}`;
        this.#parsedRequirePaths = {};
      }
    }
    return this.#parsedRequirePaths || {};
  }

  /**
   * Parse the require shim JSON string into an object
   */
  #getRequireShim(): Record<string, any> {
    if (this.#parsedRequireShim === null && this.requireShimJson) {
      try {
        this.#parsedRequireShim = JSON.parse(this.requireShimJson);
      } catch (e) {
        console.error('Error parsing require shim JSON:', e);
        this._errorMessage = `Error parsing require shim JSON: ${e.message}`;
        this.#parsedRequireShim = {};
      }
    }
    return this.#parsedRequireShim || {};
  }

  /**
   * Get the final require paths by combining defaults with user-provided paths
   */
  #getFinalRequirePaths(): Record<string, string | string[]> {
    // Return only user-provided paths to keep PCI completely self-contained
    return this.#getRequirePaths();
  }

  /**
   * Get the final require shim
   */
  #getFinalRequireShim(): Record<string, any> {
    return this.#getRequireShim();
  }

  /**
   * Converts QtiVariableJSON to a string, a string array, or for a record its field map
   */
  #convertQtiVariableJSON(input: QtiVariableJSON): PciResponseValue | null {
    if (input && Array.isArray(input.record)) {
      const record = recordFromQtiVariableJSON(input.record);
      return Object.keys(record).length ? record : null;
    }
    for (const topLevelKey in input) {
      // eslint-disable-next-line no-prototype-builtins
      if (input.hasOwnProperty(topLevelKey)) {
        const nestedObject = input[topLevelKey as 'list' | 'base'];
        if (nestedObject) {
          for (const nestedKey in nestedObject) {
            // eslint-disable-next-line no-prototype-builtins
            if (nestedObject.hasOwnProperty(nestedKey)) {
              const value = nestedObject[nestedKey as keyof typeof nestedObject];
              if (nestedKey === 'file') {
                // An object, so String() would store "[object Object]": store it as a data URL.
                if (Array.isArray(value)) return value.map(fileToDataUrl).filter((v): v is string => v !== null);
                const dataUrl = fileToDataUrl(value);
                if (dataUrl !== null) return dataUrl;
                continue;
              }
              if (Array.isArray(value)) {
                return value.map(String); // Convert each element in the array to string
              } else if (value !== undefined && value !== null) {
                return String(value); // Convert the single value to string
              }
            }
          }
        }
      }
    }
    return null;
  }

  /**
   * Get direct child elements by tag name
   */
  private getDirectChildrenByTag(tagName: string): Element[] {
    const needle = tagName.toLowerCase();
    return Array.from(this.children).filter(child => child.tagName.toLowerCase() === needle);
  }

  /**
   * Normalize an input into a list form
   */
  private normalizeListValue(value: unknown): unknown[] {
    if (value === null || value === undefined) return [];
    return Array.isArray(value) ? value : [value];
  }

  /**
   * Convert a variable value to QtiVariableJSON
   */
  private variableToQtiVariableJSON(value: unknown, cardinality: Cardinality, baseType: BaseType): QtiVariableJSON {
    if (cardinality === 'record' || baseType === 'record') {
      return recordToQtiVariableJSON(value);
    }

    if (cardinality !== 'single') {
      const listValues = this.normalizeListValue(value).map(v => coerceBaseValue(v, baseType));
      return { list: { [baseType]: listValues } };
    }

    return { base: { [baseType]: coerceBaseValue(value, baseType) } };
  }

  /**
   * Extract default QTI_CONTEXT values from qti-context-declaration elements
   */
  private getQtiContextDefaultsFromItem(): Record<string, unknown> {
    const itemElement = this.closest('qti-assessment-item');
    if (!itemElement) return {};

    const defaults: Record<string, unknown> = {};
    const contextDeclarations = itemElement.querySelectorAll('qti-context-declaration[identifier="QTI_CONTEXT"]');

    contextDeclarations.forEach(declaration => {
      const defaultValueElement = declaration.querySelector('qti-default-value');
      if (!defaultValueElement) return;

      const { value, baseTypes } = readRecordFieldValues(defaultValueElement.querySelectorAll('qti-value'));
      for (const [fieldIdentifier, textContent] of Object.entries(value)) {
        defaults[fieldIdentifier] = coerceBaseValue(textContent, baseTypes[fieldIdentifier] ?? 'string');
      }
    });

    return defaults;
  }

  /**
   * Build a QTI_CONTEXT record for PCI consumption
   */
  private getQtiContextRecord(): QtiVariableJSON | null {
    const defaults = this.getQtiContextDefaultsFromItem();
    const runtime = this.qtiContext?.QTI_CONTEXT || {};
    const merged: Record<string, unknown> = { ...defaults, ...runtime };
    if (!Object.keys(merged).length) return null;

    const normalized = {
      candidateIdentifier: merged.candidateIdentifier ?? '',
      testIdentifier: merged.testIdentifier ?? '',
      environmentIdentifier: merged.environmentIdentifier ?? '',
      ...merged
    };

    return recordToQtiVariableJSON(normalized);
  }

  /**
   * Collect template variables referenced by qti-template-variable children
   */
  private getTemplateVariables(): Record<string, QtiVariableJSON> {
    const templateVariables: Record<string, QtiVariableJSON> = {};
    const templateVariableElements = this.getDirectChildrenByTag('qti-template-variable');
    if (!templateVariableElements.length) return templateVariables;

    templateVariableElements.forEach(el => {
      const identifier = el.getAttribute('template-identifier') || el.getAttribute('identifier') || '';
      if (!identifier) return;

      const variable = this.context?.variables?.find(v => v.identifier === identifier);
      if (!variable) return;

      const cardinality = (variable.cardinality || 'single') as Cardinality;
      const baseType = (variable.baseType || 'string') as BaseType;
      templateVariables[identifier] = this.variableToQtiVariableJSON(variable.value, cardinality, baseType);
    });

    return templateVariables;
  }

  /**
   * Collect context variables referenced by qti-context-variable children
   */
  private getContextVariables(): Record<string, QtiVariableJSON> {
    const contextVariables: Record<string, QtiVariableJSON> = {};
    const contextVariableElements = this.getDirectChildrenByTag('qti-context-variable');
    if (!contextVariableElements.length) return contextVariables;

    contextVariableElements.forEach(el => {
      const identifier = el.getAttribute('identifier') || '';
      if (!identifier) return;

      if (identifier === 'QTI_CONTEXT') {
        const record = this.getQtiContextRecord();
        if (record) contextVariables[identifier] = record;
        return;
      }

      const variable = this.context?.variables?.find(v => v.identifier === identifier);
      if (!variable) return;

      const cardinality = (variable.cardinality || 'single') as Cardinality;
      const baseType = (variable.baseType || 'string') as BaseType;
      contextVariables[identifier] = this.variableToQtiVariableJSON(variable.value, cardinality, baseType);
    });

    return contextVariables;
  }

  /**
   * Adds hyphenated versions of camelCase keys to properties object
   */
  #addHyphenatedKeys(properties: Record<string, any>): Record<string, any> {
    const updatedProperties = { ...properties };

    for (const key in properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key)) {
        const hyphenatedKey = key.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`);
        updatedProperties[hyphenatedKey] = properties[key];
      }
    }

    return updatedProperties;
  }

  #toNestedProperties(properties: Record<string, any>): Record<string, any> {
    const nestedProperties = { ...properties };

    const setNestedValue = (root: Record<string, any>, path: string[], value: any): void => {
      let cursor = root;

      for (let i = 0; i < path.length; i += 1) {
        const segment = path[i];
        const isLast = i === path.length - 1;

        if (isLast) {
          cursor[segment] = value;
          return;
        }

        if (!cursor[segment] || typeof cursor[segment] !== 'object' || Array.isArray(cursor[segment])) {
          cursor[segment] = {};
        }

        cursor = cursor[segment];
      }
    };

    for (const [key, value] of Object.entries(properties)) {
      if (!key.includes('__')) continue;
      const path = key.split('__').filter(Boolean);
      if (path.length < 2) continue;
      setNestedValue(nestedProperties, path, value);
    }

    return nestedProperties;
  }

  /**
   * Converts response variables to QtiVariableJSON
   */
  protected responseVariablesToQtiVariableJSON(
    input: string | string[] | RecordValue,
    cardinality: Cardinality,
    baseType: BaseType,
    fieldBaseTypes?: Record<string, BaseType>
  ): QtiVariableJSON {
    if (cardinality === 'record') {
      // A record declaration has no base-type: the fields carry their own, declared or inferred.
      return recordResponseToQtiVariableJSON(input, fieldBaseTypes);
    }
    if (cardinality !== 'single') {
      const list = { list: {} };
      list.list[baseType] = isFileBaseType(baseType)
        ? this.normalizeListValue(input).map(dataUrlToFile).filter(Boolean)
        : input;
      return list;
    } else {
      const base = { base: {} };
      base.base[baseType] = isFileBaseType(baseType) ? dataUrlToFile(input) : input;
      return base;
    }
  }

  /**
   * Takes over what the PCI says of its own validity. `checkValidity()` is optional and gives
   * undefined when there is nothing to say (implementation guide §3.7.19.3), so a message without a
   * boolean also clears an earlier verdict.
   */
  #takeValidity(params: { valid?: unknown; customValidity?: unknown } | undefined): void {
    this.#pciHeardFrom = true;
    this.#pciValidity = typeof params?.valid === 'boolean' ? params.valid : null;
    if (typeof params?.customValidity === 'string') {
      this.#pciCustomValidityMessage = params.customValidity;
    } else if (this.#pciValidity !== false) {
      this.#pciCustomValidityMessage = '';
    }
  }

  #hasNonEmptyResponse(): boolean {
    const isFilled = (v: unknown) => v !== '' && v !== null && v !== undefined;
    if (isRecordValue(this.response)) return Object.values(this.response).some(isFilled);
    return Array.isArray(this.response) ? this.response.some(isFilled) : isFilled(this.response);
  }

  #setInteractionValidity(isValid: boolean, customMessage?: string): void {
    const fallbackMessage = this.dataset.invalidresponsemessage || 'Invalid response.';
    const message = isValid ? '' : customMessage && customMessage.trim().length > 0 ? customMessage : fallbackMessage;
    this._internals.setValidity(isValid ? {} : { customError: true }, message);
  }

  validate(): boolean {
    // Only the PCI constrains its response; an empty one is `allow-skipping`'s to refuse.
    // Until the PCI has loaded nobody knows whether it accepts an empty one, so that does not pass yet.
    const isValid = this.#pciValidity ?? (this.#pciHeardFrom || this.#hasNonEmptyResponse());
    this.#setInteractionValidity(isValid, this.#pciCustomValidityMessage);
    return isValid;
  }

  override set value(v: string | null) {
    if (v === null) {
      this.#value = [];
    } else {
      this.#value = Array.isArray(v) ? v : v.split(',');
    }
    // PCI handles response setting via boundTo property during initialization
    // No need to call setResponse directly
  }

  override get value(): string | null {
    if (this.#value === null || this.#value === undefined) return null;
    if (isRecordValue(this.#value)) return JSON.stringify(this.#value);
    return Array.isArray(this.#value) ? this.#value.join(',') : String(this.#value);
  }

  set boundTo(newValue: Record<string, ResponseVariableType>) {
    if (!newValue || !newValue[this.responseIdentifier]) {
      return;
    }

    const value = this.#convertQtiVariableJSON(newValue[this.responseIdentifier]);
    this.#value = value;

    // No direct call to setResponse - PCI will handle this during initialization
    // through the boundTo property in the config

    this.saveResponse(value as string | string[]);
  }

  get boundTo(): Record<string, QtiVariableJSON> {
    const responseVariable: Record<string, QtiVariableJSON> = {};
    const variable = this.context?.variables?.find(v => v.identifier === this.responseIdentifier);
    if (variable) {
      const cardinality = variable.cardinality || 'single';
      const baseType = variable.baseType || 'string';
      const value = (variable.value || null) as PciResponseValue;
      const fieldBaseTypes = (variable as { fieldBaseTypes?: Record<string, BaseType> }).fieldBaseTypes;
      const responseVal = this.responseVariablesToQtiVariableJSON(value, cardinality, baseType, fieldBaseTypes);
      responseVariable[this.responseIdentifier] = responseVal;
    }

    return responseVariable;
  }

  /**
   * Unescape HTML entities in a string
   */
  #unescapeHtml(str: string): string {
    if (!str) return str;

    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&#x2F;/g, '/')
      .replace(/&#x60;/g, '`')
      .replace(/&#x3D;/g, '=');
  }

  /**
   * Unescape HTML entities in all values of an object
   */
  #unescapeDataAttributes(obj: Record<string, any>): Record<string, any> {
    const unescaped: Record<string, any> = {};

    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        unescaped[key] = this.#unescapeHtml(value);
      } else {
        unescaped[key] = value;
      }
    }

    return unescaped;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('message', this.handleIframeMessage);
  }

  /**
   * IFRAME MODE: Send message to iframe
   */
  protected sendMessageToIframe(method: string, params: any) {
    const targetWindow = this.iframe?.contentWindow;
    if (!this._iframeLoaded || !targetWindow) {
      this._pendingMessages.push({ method, params });
      return;
    }
    targetWindow.postMessage(
      {
        source: 'qti-portable-custom-interaction',
        responseIdentifier: this.responseIdentifier,
        method,
        params
      },
      '*'
    );
  }

  /**
   * IFRAME MODE: Process pending messages
   */
  #processPendingMessages() {
    if (this._pendingMessages.length) {
      this._pendingMessages.forEach(message => {
        this.sendMessageToIframe(message.method, message.params);
      });
      this._pendingMessages = [];
    }
  }

  /**
   * A closed PCI keeps its answer: its iframe is inert (no pointer, no keyboard, no focus), and an
   * answer it still reports while closed is not published. QTI sets no state for this; the item
   * decides what is closed (info model §2.3), so the host side enforces it, whatever the PCI does.
   */
  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.iframe) this.iframe.inert = this.disabled;
  }

  /**
   * IFRAME MODE: Handle iframe messages
   */
  protected handleIframeMessage = (event: MessageEvent) => {
    const { data } = event;
    // Ensure the message is from our iframe
    if (!data || data.source !== 'qti-pci-iframe') {
      return;
    }
    if (!this.iframe?.contentWindow || event.source !== this.iframe.contentWindow) {
      return;
    }
    if (data.responseIdentifier && data.responseIdentifier !== this.responseIdentifier) {
      return;
    }
    if (this._iframeMessageOrigin === null) {
      this._iframeMessageOrigin = event.origin;
    } else if (event.origin !== this._iframeMessageOrigin) {
      return;
    }
    switch (data.method) {
      case 'iframeReady':
        this._interactionReady = true;
        // The verdict before the candidate's first answer; the item reads it on the event below.
        this.#takeValidity(data.params);
        this.validate();
        this.#initializeInteraction();
        this.#processPendingMessages();
        this.dispatchEvent(
          new CustomEvent('qti-portable-custom-interaction-loaded', {
            bubbles: true
          })
        );
        break;

      case 'resize':
        if (typeof data.height === 'number' && this.iframe) {
          // Only the height follows the content. The width stays 100% of the host, so the PCI keeps
          // following the item's layout when it gets narrower (a column that stacks, a resized window).
          this.iframe.style.height = `${data.height}px`;
        }
        break;
      case 'console':
        this.dispatchEvent(
          new CustomEvent('qti-pci-console', {
            detail: {
              level: data.level,
              args: data.args
            },
            bubbles: true
          })
        );
        break;

      case 'interactionChanged': {
        // Closed: the candidate's answer is kept as it was, whatever the PCI reports.
        if (this.disabled) break;
        const raw = data?.params?.value;
        const converted = raw && typeof raw === 'object' ? this.#convertQtiVariableJSON(raw as QtiVariableJSON) : null;
        this.#takeValidity(data?.params);
        // PCI state "should" be an opaque string, but a lot of existing PCIs (including the
        // IMS conformance examples) return a structured object from getState().
        //
        // We store a string in itemContext.state, so we serialize non-string states with a
        // prefix to safely round-trip them without accidentally parsing user-provided strings.
        const stateRaw = data?.params?.state as unknown;
        let state: string | null | undefined;
        if (stateRaw === undefined) {
          state = undefined;
        } else if (stateRaw === null) {
          state = null;
        } else if (typeof stateRaw === 'string') {
          state = stateRaw;
        } else {
          try {
            state = `__qti_json__::${JSON.stringify(stateRaw)}`;
          } catch {
            state = null;
          }
        }

        // Treat null/undefined or unconvertible responses as "cleared".
        // The iframe side is responsible for not emitting an initial clear on load.
        if (converted === null) {
          const cardinality = this.responseVariable?.cardinality;
          // A record has no empty literal: a cleared record is NULL.
          const emptyResponse = cardinality === 'record' ? null : cardinality === 'single' ? '' : [];
          this.response = emptyResponse;
          this.validate();
          this.saveResponse(emptyResponse, state);
          break;
        }

        // A record response travels as its field map; the shared response types only say string | string[].
        const response = converted as string | string[];
        this.response = response;
        this.validate();
        this.saveResponse(response, state);
        break;
      }
      case 'error':
        this._errorMessage = data.params.message;
        console.error('Error from PCI iframe:', data.params.message);
        // A PCI that failed to load gives no verdict any more; it must not keep the item invalid.
        if (!this.#pciHeardFrom) {
          this.#pciHeardFrom = true;
          this.validate();
          this.dispatchEvent(new CustomEvent('qti-portable-custom-interaction-failed', { bubbles: true }));
        }
        break;
    }
  };

  /**
   * IFRAME MODE: Create iframe element
   */
  protected createIframe() {
    this._interactionReady = false;
    this.#pciHeardFrom = false;
    this.iframe = document.createElement('iframe');
    this.iframe.inert = this.disabled;
    this.iframe.id = `pci-iframe-${this.responseIdentifier}`;
    // Named by `title` only, and no `role="application"`: the frame keeps its native role, so
    // browse-mode navigation by headings and landmarks still works (roadmap 6, C1 and C2).
    this.iframe.setAttribute('title', this.#frameName());
    this.iframe.style.width = '100%';
    this.iframe.style.border = 'none';
    this.iframe.style.display = 'block';

    // Handle iframe load event
    this.iframe.onload = () => {
      this._iframeLoaded = true;
      this.#addMarkupToIframe();
      // Send initialization data to iframe
      this.#sendIframeInitData();
    };

    // Create a unique name for the iframe
    const iframeName = `qti-pci-${this.responseIdentifier}-${Date.now()}`;
    this.iframe.name = iframeName;

    // What the delivery environment decides for every PCI frame (`pci-sandbox` and `pci-allow`, also
    // `configContext.pciIframe`), before the frame loads: a sandbox applies only to a document loaded after it is set.
    const config = this.configContext;
    const sandbox = config?.pciSandbox ?? config?.pciIframe?.sandbox;
    const allow = config?.pciAllow ?? config?.pciIframe?.allow;
    if (sandbox !== undefined) this.iframe.setAttribute('sandbox', sandbox);
    if (allow) this.iframe.setAttribute('allow', allow);

    // Generate iframe HTML content with all required scripts
    const iframeContent = this.generateIframeContent();

    // Use `srcdoc` rather than a `blob:` (or `data:`) URL. Both of those give the iframe document
    // a URL that is out of scope for any http(s) Service Worker registration, so a player that
    // serves package resources through a Service Worker (CacheStorage, virtual paths) would see
    // every request made from inside the PCI - module scripts, images, media, stylesheets, fetches -
    // bypass it and hit the network instead. An `srcdoc` frame inherits this document's URL and
    // stays controlled by the same Service Worker. It is same-origin either way (unless the host sandboxes
    // it, ConfigContext.pciIframe: then it has an opaque origin), and messages are posted with a `'*'`
    // target origin, so nothing about postMessage changes.
    this.iframe.srcdoc = iframeContent;

    // Append iframe to component
    this.appendChild(this.iframe);
  }

  /**
   * The frame's accessible name (roadmap 6, R4 and C1): authored ARIA on the interaction
   * (`aria-labelledby`, then `aria-label`), else its `qti-prompt`, else "Interactive question N",
   * N counting the PCIs in the item. QTI's `label` attribute is never a name.
   */
  #frameName(): string {
    const textOf = (element: Element | null | undefined) => element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    const root = this.getRootNode() as Document | ShadowRoot;
    const labelledBy = (this.getAttribute('aria-labelledby') ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map(id => textOf(root.getElementById(id)))
      .filter(Boolean)
      .join(' ');
    const label = this.getAttribute('aria-label')?.trim() ?? '';
    const prompt = textOf(this.querySelector(':scope > qti-prompt'));
    const scope = this.closest('qti-assessment-item') ?? root;
    const position = Array.from(scope.querySelectorAll(this.localName)).indexOf(this) + 1;
    return labelledBy || label || prompt || `Interactive question ${position}`;
  }

  /**
   * IFRAME MODE: Send initialization data to iframe
   */
  #sendIframeInitData() {
    // Once iframe is loaded, send initialization data
    const properties = this.#addHyphenatedKeys(
      this.#toNestedProperties(this.#unescapeDataAttributes({ ...this.dataset }))
    );
    const storedStateRaw = this.context?.state?.[this.responseIdentifier];
    const storedState = typeof storedStateRaw === 'string' && storedStateRaw.length > 0 ? storedStateRaw : null;
    const initData = {
      module: this.module,
      customInteractionTypeIdentifier: this.customInteractionTypeIdentifier,
      baseUrl: !this.baseUrl
        ? window.location.origin
        : this.baseUrl.startsWith('http') || this.baseUrl.startsWith('blob') || this.baseUrl.startsWith('base64')
          ? this.baseUrl
          : removeDoubleSlashes(`${window.location.origin}${this.baseUrl}`),
      responseIdentifier: this.responseIdentifier,
      properties,
      contextVariables: this.getContextVariables(),
      templateVariables: this.getTemplateVariables(),
      dataAttributes: { ...this.dataset },
      interactionModules: this.#getInteractionModules(),
      boundTo: storedState ? null : this.boundTo,
      responseDeclaration: this.#responseDeclarationForStatus(),
      status: this.status,
      state: storedState
    };

    this.sendMessageToIframe('initialize', initData);
  }

  /**
   * IFRAME MODE: Get interaction modules from DOM
   */
  #getInteractionModules() {
    const modules = [];
    const interactionModules = this.querySelector('qti-interaction-modules');

    if (interactionModules) {
      const moduleElements = interactionModules.querySelectorAll('qti-interaction-module');
      for (const module of moduleElements) {
        modules.push({
          id: module.getAttribute('id'),
          primaryPath: module.getAttribute('primary-path'),
          fallbackPath: module.getAttribute('fallback-path')
        });
      }
    }

    return modules;
  }

  /**
   * IFRAME MODE: Add markup, stylesheets, and properties to iframe
   */
  #addMarkupToIframe() {
    // Get interaction markup if any
    const markup = this.querySelector('qti-interaction-markup');
    if (markup) {
      this.sendMessageToIframe('setMarkup', markup.innerHTML);
    }

    const stylesheets = Array.from(this.querySelectorAll('qti-stylesheet'));
    if (stylesheets.length) {
      const stylesheetsHtml = stylesheets.map(sheet => sheet.outerHTML).join('\n');
      this.sendMessageToIframe('setStylesheets', stylesheetsHtml);
    }

    // Get properties if any
    const properties = this.querySelector('properties');
    if (properties) {
      this.sendMessageToIframe('setProperties', properties.innerHTML);
    }
  }

  /**
   * IFRAME MODE: Initialize the interaction
   */
  #initializeInteraction() {
    // No explicit action needed, as the PCI will initialize
    // with the boundTo property already provided
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#pciValidity = null;
    this.#pciCustomValidityMessage = '';
    // Reflect any pre-existing response (e.g. restored session) for validation/completionStatus.
    // Don't clobber a value already set via the `response="..."` attribute.
    const currentResponse = this.response;
    const hasResponse = Array.isArray(currentResponse) ? currentResponse.length > 0 : !!currentResponse;
    if (!hasResponse) {
      this.response = (this.responseVariable?.value as string | string[] | null) ?? null;
    }
    window.addEventListener('message', this.handleIframeMessage);
    this.createIframe();
  }

  /**
   * IFRAME MODE: Generate iframe HTML content
   */
  protected generateIframeContent(): string {
    const parentStyles = window.getComputedStyle(document.body);

    // Get the configured require paths and shim
    const requirePaths = JSON.stringify(this.#getFinalRequirePaths());
    const requireShim = JSON.stringify(this.#getFinalRequireShim());
    const iframeBaseUrl = this.dataset.baseUrl
      ? this.dataset.baseUrl.startsWith('/')
        ? `${window.location.origin}${this.dataset.baseUrl}`
        : this.dataset.baseUrl
      : '';
    // `data-base-url` names the directory the item was loaded from, so it is also the base every
    // relative URL inside the interaction should resolve against - the markup's `src`/`href`, the
    // stylesheets, and whatever the PCI module resolves itself. Anchoring `<base>` at the site
    // origin instead would send `../assets/x.png` to `/assets/x.png`. Normalise to a trailing
    // slash: without one the last segment counts as a filename and gets dropped.
    const iframeBaseHref = iframeBaseUrl
      ? iframeBaseUrl.endsWith('/')
        ? iframeBaseUrl
        : `${iframeBaseUrl}/`
      : `${window.location.origin}/`;
    const forwardConsole = this.dataset.forwardConsole === 'true';
    // Everything the iframe needs is inline: RequireJS (it loads the PCI module) and the QTI 3 shared vocabulary
    // (qti-layout-row, qti-well, …) that interaction markup may use, both from this version of qti-components. No
    // public CDN is involved. The qti-components bundle and the full item.css are not needed to run a PCI (the markup
    // is plain HTML); a host that wants them in the iframe anyway names its own copy with these attributes.
    const componentsCdnUrl = this.dataset.componentsCdnUrl;
    const componentsCssUrl = this.dataset.componentsCssUrl;
    const requireJsTag = this.requireJsUrl
      ? `<script src="${this.requireJsUrl}"></script>`
      : `<script>${inlineScriptText(requireJsSource)}</script>`;

    // Extract just the font-related properties you want to copy
    const fontStyles = `
    font-family: ${parentStyles.getPropertyValue('font-family')};
    font-size: ${parentStyles.getPropertyValue('font-size')};
    line-height: ${parentStyles.getPropertyValue('line-height')};
    font-weight: ${parentStyles.getPropertyValue('font-weight')};
    color: ${parentStyles.getPropertyValue('color')};
  `;

    // The language of the interaction (the item's xml:lang, or the page's lang), so a PCI that reads
    // `lang` in its iframe shows its own texts in the item's language.
    const langHost = this.closest('[lang], [xml\\:lang]');
    const iframeLang =
      [langHost?.getAttribute('lang'), langHost?.getAttribute('xml:lang'), document.documentElement.lang]
        .map(l => (l ?? '').trim())
        .find(l => /^[A-Za-z]{1,8}(-[A-Za-z0-9]{1,8})*$/.test(l)) ?? 'en';

    return /* html */ `<!DOCTYPE html>
      <html lang="${iframeLang}">
        <head>
          <meta charset="utf-8" />
          ${Object.assign(document.createElement('title'), { textContent: this.#frameName() }).outerHTML}
          <base href="${iframeBaseHref}" />
          ${componentsCdnUrl ? `<script type="module">import '${componentsCdnUrl}';</script>` : ''}
          <style>${inlineStyleText(nativeCss)}</style>
          <style>
            body, html {
              margin: 0;
              padding: 0;
              width: 100%;
              height: auto;
              overflow: hidden;
                /* Add the extracted font styles here */
              ${fontStyles}
            };
            .qti-customInteraction {
              width: 100%;
              height: 100%;
            }
            #pci-container {
              width: 100%;
              /* Keeps the first and last child's margins inside, so scrollHeight is the full height. */
              display: flow-root;
            }
            qti-interaction-markup {
              display: block;
              width: 100%;
              min-height: 50px;
            }
          </style>
          ${componentsCssUrl ? `<link href="${componentsCssUrl}" rel="stylesheet" />` : ''}
          ${requireJsTag}
          <script>
            const forwardConsole = ${forwardConsole ? 'true' : 'false'};
            if (forwardConsole) {
              const originalLog = console.log.bind(console);
              const originalError = console.error.bind(console);
              const stringifyArgs = args =>
                args.map(arg => {
                  if (typeof arg === 'string') return arg;
                  try {
                    return JSON.stringify(arg);
                  } catch (e) {
                    return String(arg);
                  }
                });
              console.log = (...args) => {
                originalLog(...args);
                window.parent.postMessage(
                  {
                    source: 'qti-pci-iframe',
                    responseIdentifier: (window.PCIManager && window.PCIManager.responseIdentifier) || null,
                    method: 'console',
                    level: 'log',
                    args: stringifyArgs(args)
                  },
                  '*'
                );
              };
              console.error = (...args) => {
                originalError(...args);
                window.parent.postMessage(
                  {
                    source: 'qti-pci-iframe',
                    responseIdentifier: (window.PCIManager && window.PCIManager.responseIdentifier) || null,
                    method: 'console',
                    level: 'error',
                    args: stringifyArgs(args)
                  },
                  '*'
                );
              };
            }
            // Define standard paths and shims
            window.requirePaths = ${requirePaths};

            window.requireShim = ${requireShim};

            // Single initial RequireJS configuration with error handling
            window.requirejs.config({
              catchError: true,
              waitSeconds: 30,
              paths: window.requirePaths,
              baseUrl: '${iframeBaseUrl}',
              shim: window.requireShim,
              onNodeCreated: function (node, config, moduleName, url) {
                // Add error handler to script node
                node.addEventListener('error', function (evt) {
                  console.error('Script load error for module:', moduleName, 'URL:', url, 'Event:', evt);
                });
              },
              onError: function (err) {
                console.error('RequireJS error:', {
                  type: err.requireType,
                  modules: err.requireModules,
                  error: err
                });

                if (err.requireType === 'scripterror') {
                  console.error('Script error usually indicates a network or CORS issue with:', err.requireModules);
                }

                // Notify parent window about the error
                window.parent.postMessage(
                  {
                    source: 'qti-pci-iframe',
                    responseIdentifier: (window.PCIManager && window.PCIManager.responseIdentifier) || null,
                    method: 'error',
                    params: {
                      message: 'RequireJS ' + err.requireType + ' error for modules: ' + err.requireModules,
                      details: {
                        type: err.requireType,
                        modules: err.requireModules,
                        error: err.toString()
                      }
                    }
                  },
                  '*'
                );
              }
            });

            // PCI Manager for iframe implementation
            window.PCIManager = {
              pciInstance: null,
              pciConfig: null,
              container: null,
              markupEl: null,
              propertiesEl: null,
              customInteractionTypeIdentifier: null,
              responseIdentifier: null,
              pendingBoundTo: null,
              pendingMarkup: null,
              pendingProperties: null,
              pendingState: null,
              pendingStylesheets: null,
              stylesheetKeys: {},
              interactionChangedViaEvent: false,
              eventBridgeAttached: false,
              lastResponseStr: null,
              hadResponse: false,

              initialize: function (config) {
                this.customInteractionTypeIdentifier = config.customInteractionTypeIdentifier;
                this.responseIdentifier = config.responseIdentifier;
                this.container = document.getElementById('pci-container');
                this.container.classList.add('qti-customInteraction');

                function qtiVariableHasValue(qtiVar) {
                  if (!qtiVar) return false;
                  if (qtiVar.base) {
                    for (const k in qtiVar.base) {
                      if (!Object.prototype.hasOwnProperty.call(qtiVar.base, k)) continue;
                      const v = qtiVar.base[k];
                      if (v !== null && v !== undefined && v !== '') return true;
                    }
                  }
                  if (qtiVar.list) {
                    for (const k in qtiVar.list) {
                      if (!Object.prototype.hasOwnProperty.call(qtiVar.list, k)) continue;
                      const v = qtiVar.list[k];
                      if (Array.isArray(v) && v.some(x => x !== null && x !== undefined && x !== '')) return true;
                    }
                  }
                  if (Array.isArray(qtiVar.record) && qtiVar.record.length > 0) return true;
                  return false;
                }

                const initialBoundTo = config.boundTo && config.boundTo[this.responseIdentifier];
                this.hadResponse = qtiVariableHasValue(initialBoundTo);
                this.lastResponseStr = this.hadResponse ? JSON.stringify(initialBoundTo) : null;
                // Ensure expected DOM structure exists (markup + properties)
                this.markupEl = this.container.querySelector('qti-interaction-markup');
                if (!this.markupEl) {
                  this.markupEl = document.createElement('qti-interaction-markup');
                  this.container.appendChild(this.markupEl);
                }
                this.markupEl.classList.add('qti-customInteraction');
                this.propertiesEl = this.container.querySelector('properties');
                if (!this.propertiesEl) {
                  this.propertiesEl = document.createElement('properties');
                  this.propertiesEl.style.display = 'none';
                  this.container.appendChild(this.propertiesEl);
                } else {
                  this.propertiesEl.style.display = 'none';
                }

                // Apply any markup/properties that arrived before initialization
                if (this.pendingMarkup !== null) {
                  this.setMarkup(this.pendingMarkup);
                  this.pendingMarkup = null;
                }
                if (this.pendingProperties !== null) {
                  this.setProperties(this.pendingProperties);
                  this.pendingProperties = null;
                }
                if (this.pendingStylesheets !== null) {
                  this.setStylesheets(this.pendingStylesheets);
                  this.pendingStylesheets = null;
                }

                // Bridge qti-interaction-changed events (preferred over polling)
                if (!this.eventBridgeAttached) {
                  this.eventBridgeAttached = true;
                  const self = this;
                  this.container.addEventListener(
                    'qti-interaction-changed',
                    function (evt) {
                      try {
                        self.interactionChangedViaEvent = true;
                        const value = evt && evt.detail ? evt.detail.value : undefined;
                        if (value !== undefined) {
                          const validFromEvent =
                            evt && evt.detail && typeof evt.detail.valid === 'boolean' ? evt.detail.valid : undefined;
                          let valid = validFromEvent;
                          if (valid === undefined && self.pciInstance && typeof self.pciInstance.checkValidity === 'function') {
                            try {
                              valid = self.pciInstance.checkValidity();
                            } catch (e) {
                              // Keep undefined on PCI validity read errors.
                            }
                          }
                          const customValidityFromEvent =
                            evt && evt.detail && typeof evt.detail.customValidity === 'string'
                              ? evt.detail.customValidity
                              : undefined;
                          let customValidity = customValidityFromEvent;
                          if (
                            customValidity === undefined &&
                            self.pciInstance &&
                            typeof self.pciInstance.getCustomValidity === 'function'
                          ) {
                            try {
                              customValidity = self.pciInstance.getCustomValidity();
                            } catch (e) {
                              // Keep undefined on PCI custom validity read errors.
                            }
                          }
                          const state =
                            self.pciInstance && typeof self.pciInstance.getState === 'function'
                              ? self.pciInstance.getState()
                              : null;
                          self.notifyInteractionChanged(value, state, valid, customValidity);
                        }
                      } catch (e) {
                        // ignore bridge errors, polling fallback may still work
                      }
                    },
                    true
                  );
                }

                function getResolvablePath(path, basePath) {
                  if (Array.isArray(path)) {
                    return path.map(p => getResolvablePathString(p, basePath));
                  } else {
                    return getResolvablePathString(path, basePath);
                  }
                }

                function removeDoubleSlashes(str) {
                  return str
                    .replace(/([^:\\/])\\/\\/+/g, '$1/')
                    .replace(/\\/\\//g, '/')
                    .replace('http:/', 'http://')
                    .replace('https:/', 'https://');
                }

                function ensureDirectoryBasePath(basePath) {
                  if (!basePath) return basePath;
                  if (basePath.endsWith('/')) return basePath;
                  return basePath + '/';
                }



                function combineRequireResolvePaths(path1, path2, baseUrl) {
                  path1 = getResolvablePath(path1, baseUrl);
                  const path1Array = Array.isArray(path1) ? path1 : [path1];
                  if (!path2) {
                    return path1Array;
                  }
                  path2 = getResolvablePath(path2, baseUrl);
                  const path2Array = Array.isArray(path2) ? path2 : [path2];
                  return path1Array.concat(path2Array).filter((value, index, self) => self.indexOf(value) === index);
                }

                // Update paths with modules from the config
                if (config.interactionModules && config.interactionModules.length > 0) {
                  config.interactionModules.forEach(module => {
                    if (module.id && module.primaryPath) {
                      const currentPath = window.requirePaths[module.id] || [];
                      const currentPaths = Array.isArray(currentPath) ? currentPath : [currentPath];
                      const newPath = combineRequireResolvePaths(
                        module.primaryPath,
                        module.fallbackPath,
                        config.baseUrl
                      );
                      window.requirePaths[module.id] = newPath.concat(currentPaths)
                        .filter((value, index, self) => self.indexOf(value) === index);
                    }
                  });
                }

                // The ONLY other requirejs.config call - with the context for this specific PCI
                window.requirejs.config({
                  context: this.customInteractionTypeIdentifier,
                  paths: window.requirePaths,
                  shim: window.requireShim
                });

                // Define qtiCustomInteractionContext for the PCI
                define('qtiCustomInteractionContext', () => {
                  return {
                    register: pciInstance => {
                      this.pciInstance = pciInstance;
                      // Configure PCI instance
                      const pciConfig = {
                        properties: config.properties || {},
                        contextVariables: config.contextVariables || {},
                        templateVariables: config.templateVariables || {},
                        onready: pciInstance => {
                          this.pciInstance = pciInstance;
                          // Apply any pending updates that arrived before onready
                          if (this.pendingBoundTo) {
                            this.applyBoundTo(this.pendingBoundTo);
                            this.pendingBoundTo = null;
                          }
                          if (this.pendingState && typeof this.pciInstance.setState === 'function') {
                            this.pciInstance.setState(this.pendingState);
                            this.pendingState = null;
                          }
                          this.notifyReady();
                        },
                        ondone: (pciInstance, response, state, status) => {
                          const valid =
                            this.pciInstance && typeof this.pciInstance.checkValidity === 'function'
                              ? this.pciInstance.checkValidity()
                              : undefined;
                          const customValidity =
                            this.pciInstance && typeof this.pciInstance.getCustomValidity === 'function'
                              ? this.pciInstance.getCustomValidity()
                              : undefined;
                          this.notifyInteractionChanged(
                            response,
                            typeof state === 'string' ? state : null,
                            valid,
                            customValidity
                          );
                        },
                        responseIdentifier: config.responseIdentifier,
                        boundTo: config.boundTo,
                        responseDeclaration: config.responseDeclaration || undefined,
                        status: config.status || 'interacting'
                      };

                      if (pciInstance.getInstance) {
                        const dom = this.markupEl || this.container;
                        // Round-trip support for object states (stored as a prefixed JSON string by the host).
                        // For strict string-based PCIs we pass the original string through unchanged.
                        let restoredState = config.state;
                        if (typeof restoredState === 'string' && restoredState.indexOf('__qti_json__::') === 0) {
                          try {
                            restoredState = JSON.parse(restoredState.substring('__qti_json__::'.length));
                          } catch (e) {
                            // If parsing fails, fall back to the raw string.
                            restoredState = config.state;
                          }
                        }
                        // Keep the configuration around next to the instance, it carries the
                        // status and response declaration this PCI was constructed with.
                        this.pciConfig = pciConfig;
                        pciInstance.getInstance(dom, pciConfig, restoredState || undefined);
                      } else {
                        this.notifyError('Loaded PCI module has no getInstance().');
                      }
                    },
                    notifyReady: () => {
                      PCIManager.notifyReady();
                    }
                  };
                });

                function getResolvablePathString(path, basePath) {
                  path = path.replace(/\\.js$/, '');
                  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || !basePath) {
                    return path;
                  }

                  if (path.startsWith('/') && !path.startsWith('//')) {
                    path = path.slice(1);
                  }

                  try {
                    const resolved = new URL(path, ensureDirectoryBasePath(basePath)).toString();
                    return resolved.replace(/\\.js$/, '');
                  } catch (error) {
                    return removeDoubleSlashes(ensureDirectoryBasePath(basePath) + path);
                  }
                }

                // Load the PCI module
                this.loadModule(config.module);
              },

              loadModule: function (modulePath) {
                try {
                  // Get the context-specific require
                  const contextRequire = window.requirejs.config({
                    context: this.customInteractionTypeIdentifier
                  });
                  contextRequire(['require'], require => {
                    // Now load the actual module
                    require([modulePath], () => {}, err => {
                      console.error('Error loading module:', modulePath, err);
                      this.notifyError('Module load error: ' + err.toString());
                    });
                  });
                } catch (error) {
                  console.error('Exception in loadModule:', modulePath);
                  console.error(error);
                  this.notifyError('Error in require call: ' + error.toString());
                }
              },

              notifyReady: function () {
                // The PCI may constrain its response before the candidate gives one.
                let valid;
                let customValidity;
                try {
                  valid = this.pciInstance?.checkValidity?.();
                  customValidity = this.pciInstance?.getCustomValidity?.();
                } catch (e) {
                  // Keep undefined: a PCI that can not tell yet has no verdict.
                }
                window.parent.postMessage(
                  {
                    source: 'qti-pci-iframe',
                    responseIdentifier: this.responseIdentifier,
                    method: 'iframeReady',
                    params: {
                      valid: typeof valid === 'boolean' ? valid : undefined,
                      customValidity: typeof customValidity === 'string' ? customValidity : undefined
                    }
                  },
                  '*'
                );
              },

              notifyInteractionChanged: function (response, state, valid, customValidity) {
                window.parent.postMessage(
                  {
                    source: 'qti-pci-iframe',
                    responseIdentifier: this.responseIdentifier,
                    method: 'interactionChanged',
                    params: {
                      value: response,
                      state: state,
                      valid: typeof valid === 'boolean' ? valid : undefined,
                      customValidity: typeof customValidity === 'string' ? customValidity : undefined
                    }
                  },
                  '*'
                );
              },

              notifyError: function (message) {
                console.error('PCI Error:', message);
                window.parent.postMessage(
                  {
                    source: 'qti-pci-iframe',
                    responseIdentifier: this.responseIdentifier,
                    method: 'error',
                    params: { message: message }
                  },
                  '*'
                );
              },

              setMarkup: function (markupHtml) {
                if (!this.container) {
                  this.container = document.getElementById('pci-container');
                }
                if (!this.container) {
                  this.pendingMarkup = markupHtml;
                  return;
                }
                this.markupEl = this.container.querySelector('qti-interaction-markup');
                if (!this.markupEl) {
                  this.markupEl = document.createElement('qti-interaction-markup');
                  this.container.appendChild(this.markupEl);
                }
                this.markupEl.classList.add('qti-customInteraction');
                this.markupEl.innerHTML = markupHtml || '';
              },

              setProperties: function (propertiesHtml) {
                if (!this.container) {
                  this.container = document.getElementById('pci-container');
                }
                if (!this.container) {
                  this.pendingProperties = propertiesHtml;
                  return;
                }
                this.propertiesEl = this.container.querySelector('properties');
                if (!this.propertiesEl) {
                  this.propertiesEl = document.createElement('properties');
                  this.container.appendChild(this.propertiesEl);
                }
                this.propertiesEl.style.display = 'none';
                this.propertiesEl.innerHTML = propertiesHtml || '';
              },

              minifyCss: function (cssContent) {
                return cssContent
                  .replace(/\\/\\*[\\s\\S]*?\\*\\//g, '')
                  .replace(/\\s+/g, ' ')
                  .replace(/\\s*([{}:;])\\s*/g, '$1')
                  .trim();
              },

              setStylesheets: function (stylesheetsHtml) {
                if (!stylesheetsHtml) return;
                if (!this.container) {
                  this.container = document.getElementById('pci-container');
                }
                const target = this.container || document.body;
                if (!target) return;
                target.insertAdjacentHTML('afterbegin', stylesheetsHtml);
              },


              applyBoundTo: function (boundTo) {
                if (!this.pciInstance || typeof this.pciInstance.setResponse !== 'function') return;
                const value = boundTo && (boundTo[this.responseIdentifier] || boundTo[Object.keys(boundTo)[0]]);
                if (value) this.pciInstance.setResponse(value);
              }
            };

            // Set up message listener for communication with parent
            let expectedParentOrigin = null;
            window.addEventListener('message', function (event) {
              const { data } = event;

              // Ensure the message is from our parent
              if (event.source !== window.parent || !data || data.source !== 'qti-portable-custom-interaction') {
                return;
              }
              if (expectedParentOrigin === null) {
                expectedParentOrigin = event.origin;
              } else if (event.origin !== expectedParentOrigin) {
                return;
              }

              function deepQuerySelector(root, selector) {
                if (!root) return null;
                try {
                  const direct = root.querySelector ? root.querySelector(selector) : null;
                  if (direct) return direct;
                } catch (e) {
                  // ignore invalid selector for this root
                }
                if (!root.querySelectorAll) return null;
                const nodes = root.querySelectorAll('*');
                for (const node of nodes) {
                  if (node && node.shadowRoot) {
                    const found = deepQuerySelector(node.shadowRoot, selector);
                    if (found) return found;
                  }
                }
                return null;
              }

              function deepFindElementByExactText(root, text) {
                if (!root || !text) return null;
                if (root.querySelectorAll) {
                  const nodes = root.querySelectorAll('*');
                  for (const node of nodes) {
                    if ((node.textContent || '').trim() === text) return node;
                    if (node.shadowRoot) {
                      const found = deepFindElementByExactText(node.shadowRoot, text);
                      if (found) return found;
                    }
                  }
                }
                return null;
              }

              switch (data.method) {
                case 'initialize':
                  PCIManager.initialize(data.params);
                  break;

                case 'setMarkup':
                  PCIManager.setMarkup(data.params);
                  break;

                case 'setBoundTo':
                  if (PCIManager.pciInstance) {
                    PCIManager.applyBoundTo(data.params);
                  } else {
                    PCIManager.pendingBoundTo = data.params;
                  }
                  break;

                case 'setProperties':
                  PCIManager.setProperties(data.params);
                  break;

                case 'setStylesheets':
                  PCIManager.setStylesheets(data.params);
                  break;

                case 'setState':
                  if (PCIManager.pciInstance && typeof PCIManager.pciInstance.setState === 'function') {
                    PCIManager.pciInstance.setState((data.params && data.params.state) || data.params);
                  } else {
                    PCIManager.pendingState = (data.params && data.params.state) || data.params;
                  }
                  break;

                case 'getContent': {
                  const messageId = data.params && data.params.messageId;
                  const collectShadowHtml = root => {
                    const parts = [];
                    if (!root || !root.querySelectorAll) return parts;
                    const nodes = root.querySelectorAll('*');
                    for (const node of nodes) {
                      if (node && node.shadowRoot) {
                        parts.push(node.shadowRoot.innerHTML || '');
                        parts.push(...collectShadowHtml(node.shadowRoot));
                      }
                    }
                    return parts;
                  };
                  const shadowHtml = collectShadowHtml(document).join('\\n');
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'getContentResponse',
                      messageId: messageId,
                      content: (document.documentElement ? document.documentElement.outerHTML : '') + '\\n' + shadowHtml
                    },
                    '*'
                  );
                  break;
                }

                case 'simulateClick': {
                  const messageId = data.params && data.params.messageId;
                  const x = data.params && data.params.x;
                  const y = data.params && data.params.y;
                  const el = typeof x === 'number' && typeof y === 'number' ? document.elementFromPoint(x, y) : null;
                  const target = (el && el.closest && el.closest('.hitbox')) || document.querySelector('.hitbox') || el;
                  if (target) {
                    const evt = new MouseEvent('click', {
                      bubbles: true,
                      clientX: x,
                      clientY: y,
                      screenX: x,
                      screenY: y,
                      view: window
                    });
                    target.dispatchEvent(evt);
                  }
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'clickResponse',
                      messageId: messageId
                    },
                    '*'
                  );
                  break;
                }

                case 'getBoundingRect': {
                  const messageId = data.params && data.params.messageId;
                  const selector = data.params && data.params.selector;
                  const el = selector ? deepQuerySelector(document, selector) : null;
                  const rect = el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'getBoundingRectResponse',
                      messageId: messageId,
                      rect: rect
                        ? {
                            left: rect.left,
                            top: rect.top,
                            width: rect.width,
                            height: rect.height
                          }
                        : null
                    },
                    '*'
                  );
                  break;
                }

                case 'clickOnSelector': {
                  const messageId = data.params && data.params.messageId;
                  const selector = data.params && data.params.selector;
                  const el = selector ? deepQuerySelector(document, selector) : null;
                  const success = !!el;
                  if (el && typeof el.click === 'function') el.click();
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'clickSelectorResponse',
                      messageId: messageId,
                      success: success
                    },
                    '*'
                  );
                  break;
                }

                case 'clickOnElementByText': {
                  const messageId = data.params && data.params.messageId;
                  const text = data.params && data.params.text;
                  const target = text ? deepFindElementByExactText(document, text) : null;
                  const success = !!target;
                  if (target && typeof target.click === 'function') target.click();
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'clickTextResponse',
                      messageId: messageId,
                      success: success
                    },
                    '*'
                  );
                  break;
                }

                case 'setValueElement': {
                  const messageId = data.params && data.params.messageId;
                  const selector = data.params && data.params.selector;
                  const value = data.params && data.params.value;
                  const el = selector ? deepQuerySelector(document, selector) : null;
                  let success = false;
                  if (el && 'value' in el) {
                    try {
                      el.value = value;
                      el.dispatchEvent(new Event('input', { bubbles: true }));
                      el.dispatchEvent(new Event('change', { bubbles: true }));
                      success = true;
                    } catch (e) {
                      success = false;
                    }
                  }
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'setValueResponse',
                      messageId: messageId,
                      success: success
                    },
                    '*'
                  );
                  break;
                }

                case 'console':
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'console',
                      level: data.level,
                      args: data.args
                    },
                    '*'
                  );
                  break;
              }
            });

            let resizeTimeout;
            let previousHeight = 0;
            const notifyResize = () => {
              const container = document.getElementById('pci-container');
              // The content's own height (subpixel, rounded up) or what overflows it, e.g. an open popup.
              const newHeight = Math.max(Math.ceil(container.getBoundingClientRect().height), container.scrollHeight);
              if (newHeight !== previousHeight) {
                previousHeight = newHeight;
                clearTimeout(resizeTimeout);
                resizeTimeout = setTimeout(() => {
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'resize',
                      height: newHeight,
                      width: container.scrollWidth
                    },
                    '*'
                  );
                }, 100); // Adjust debounce time as needed
              }
            };

            function setupResizeObserver() {
              const container = document.getElementById('pci-container');
              if (!container || !(container instanceof Element)) {
                console.warn('ResizeObserver: document.container is not an Element');
                return;
              }

              const resizeObserver = new ResizeObserver(() => {
                notifyResize();
              });

              resizeObserver.observe(container);
            }

            // Run setup once DOM is ready
            if (document.readyState === 'loading') {
              document.addEventListener('DOMContentLoaded', () => {
                notifyResize(); // initial resize
                setupResizeObserver();
              });
            } else {
              notifyResize();
              setupResizeObserver();
            }

            window.addEventListener('load', () => {
              notifyResize();
            });
            let lastResponseStr = '';
            setInterval(() => {
              if (PCIManager.interactionChangedViaEvent) return;
              if (PCIManager.pciInstance && PCIManager.pciInstance.getResponse) {
                const response = PCIManager.pciInstance.getResponse();
                const valid =
                  PCIManager.pciInstance && typeof PCIManager.pciInstance.checkValidity === 'function'
                    ? PCIManager.pciInstance.checkValidity()
                    : undefined;
                const customValidity =
                  PCIManager.pciInstance && typeof PCIManager.pciInstance.getCustomValidity === 'function'
                    ? PCIManager.pciInstance.getCustomValidity()
                    : undefined;
                if (response === undefined) {
                  // Don't emit an initial empty on load; only emit a clear if we previously had a value
                  if (!PCIManager.hadResponse) return;
                  PCIManager.hadResponse = false;
                  PCIManager.lastResponseStr = null;
                  const state =
                    PCIManager.pciInstance && typeof PCIManager.pciInstance.getState === 'function'
                      ? PCIManager.pciInstance.getState()
                      : null;
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'interactionChanged',
                      params: { value: null, state: state, valid: valid, customValidity: customValidity }
                    },
                    '*'
                  );
                  return;
                }

                const responseStr = JSON.stringify(response);

                if (responseStr !== PCIManager.lastResponseStr) {
                  PCIManager.lastResponseStr = responseStr;
                  PCIManager.hadResponse = true;
                  const state =
                    PCIManager.pciInstance && typeof PCIManager.pciInstance.getState === 'function'
                      ? PCIManager.pciInstance.getState()
                      : null;
                  window.parent.postMessage(
                    {
                      source: 'qti-pci-iframe',
                      responseIdentifier: PCIManager.responseIdentifier,
                      method: 'interactionChanged',
                      params: { value: response, state: state, valid: valid, customValidity: customValidity }
                    },
                    '*'
                  );
                }
              }
            }, 500); // Check every 500ms
          </script>
        </head>
        <body>
          <div id="pci-container"></div>
        </body>
      </html>`;
  }

  /**
   * Method to disable the PCI for review mode
   * This can be used when showing the correct response
   */
  public disable() {
    // First, store the current state of the PCI
    this.#previousState = {
      pointerEvents: this.style.pointerEvents,
      position: this.style.position
    };

    this.sendMessageToIframe('setState', { state: 'disabled' });

    // Add an overlay to prevent interaction if not already there
    const existingOverlay = this.querySelector('.pci-interaction-overlay');
    if (!existingOverlay) {
      const overlay = document.createElement('div');
      overlay.className = 'pci-interaction-overlay';
      overlay.style.position = 'absolute';
      overlay.style.top = '0';
      overlay.style.left = '0';
      overlay.style.width = '100%';
      overlay.style.height = '100%';
      overlay.style.backgroundColor = 'rgba(200, 200, 200, 0.3)';
      overlay.style.zIndex = '100';
      overlay.style.pointerEvents = 'all';
      overlay.style.cursor = 'not-allowed';

      // Make sure the container is relatively positioned
      if (getComputedStyle(this).position === 'static') {
        this.style.position = 'relative';
      }

      this.appendChild(overlay);
    }
  }

  /**
   * Method to enable the PCI for interactive mode
   */
  public enable() {
    // Remove any overlays
    const overlay = this.querySelector('.pci-interaction-overlay');
    if (overlay) {
      overlay.remove();
    }

    // Restore previous state if available
    if (this.#previousState) {
      if (this.#previousState.pointerEvents) {
        this.style.pointerEvents = this.#previousState.pointerEvents;
      }
      if (this.#previousState.position) {
        this.style.position = this.#previousState.position;
      }
      this.#previousState = null;
    }

    this.sendMessageToIframe('setState', { state: 'interacting' });
  }

  // Add this property to store the previous state
  #previousState: {
    pointerEvents?: string;
    position?: string;
  } = null;

  override render() {
    return html`
      <slot></slot>
      ${this._errorMessage
        ? html`<div style="color:red">
            <h1>Error</h1>
            ${this._errorMessage}
          </div>`
        : ''}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-portable-custom-interaction': QtiPortableCustomInteraction;
  }
}
