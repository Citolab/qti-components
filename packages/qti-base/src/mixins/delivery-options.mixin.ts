import { ContextProvider } from '@lit/context';
import { property } from 'lit/decorators.js';

import { configContext } from '../context/config.context';

import type { LitElement, PropertyValues } from 'lit';
import type { ConfigContext, ValidationDisplayMode } from '../context/config.context';

type Constructor<T = {}> = abstract new (...args: any[]) => T;

/**
 * For an option whose default the interaction decides: the attribute takes `true` or `false`
 * (a bare attribute can only switch something on), and an absent attribute is `undefined`.
 *
 * @internal
 */
export const trueFalseAttribute = {
  fromAttribute: (value: string | null): boolean | undefined => (value === null ? undefined : value !== 'false'),
  toAttribute: (value: boolean | undefined | null): string | null => (value == null ? null : String(value))
};

/**
 * The options both `qti-test` and `qti-item` have, by property name.
 *
 * @internal
 */
export const SHARED_DELIVERY_OPTIONS = [
  'validationDisplayMode',
  'disableAtMaxChoices',
  'allowReorder',
  'inlineChoicePrompt',
  'inlineChoiceAutosize',
  'pciSandbox',
  'pciAllow'
] as const satisfies readonly (keyof ConfigContext)[];

/** Plain boolean attributes: off is their default, so the view leaves them out when off. */
const OFF_BY_DEFAULT = new Set<string>(['disableAtMaxChoices', 'pauseWhenHidden']);

/** Old `configContext` keys still accepted until 11, and the option each now sets. */
const RENAMED: Record<string, keyof ConfigContext> = {
  disableAfterMaxReached: 'disableAtMaxChoices',
  disableAfterIfMaxChoicesReached: 'disableAtMaxChoices'
};

/** Keys honoured until 11 that are no attribute: kept as given, and warned about once. */
const DEPRECATED_KEYS: Record<string, string> = {
  reportValidityAfterScoring:
    'validity reports when an attempt ends or a part is submitted; `validation-display-mode="none"` hides it'
};

/**
 * The delivery options `qti-item` and `qti-test` share, as attributes and as `configContext`.
 *
 * @public
 */
export interface DeliveryOptionsInterface {
  /** All delivery options as one object: a view over the option attributes. */
  get configContext(): Readonly<ConfigContext>;
  set configContext(value: Readonly<ConfigContext> | null | undefined);
  validationDisplayMode: ValidationDisplayMode | undefined;
  disableAtMaxChoices: boolean;
  allowReorder: boolean | undefined;
  inlineChoicePrompt: string | undefined;
  inlineChoiceAutosize: boolean | undefined;
  pciSandbox: string | undefined;
  pciAllow: string | undefined;
}

/**
 * The delivery options on a host element (`plans/host-api.md` → Delivery options): each one an
 * attribute with a reflecting property, provided to everything inside as `configContext`, built
 * from the attributes. `configContext` on the element is a view over them, not a second store:
 * reading builds the object, assigning sets the attributes for the keys passed (`undefined`
 * removes one) and leaves the others as they are.
 *
 * An element with options of its own declares them as properties and adds their names to
 * `deliveryOptionNames`.
 *
 * @internal
 */
export const DeliveryOptionsMixin = <T extends Constructor<LitElement>>(superClass: T) => {
  abstract class DeliveryOptionsElement extends superClass implements DeliveryOptionsInterface {
    /** Where a validity message shows: `inline` (default), `native`, `both` or `none`. */
    @property({ attribute: 'validation-display-mode', reflect: true })
    validationDisplayMode: ValidationDisplayMode | undefined;

    /** Disable the remaining choices once `max-choices` is reached. */
    @property({ type: Boolean, attribute: 'disable-at-max-choices', reflect: true })
    disableAtMaxChoices = false;

    /** Let a placed chip be moved to another position (`true`/`false`; unset: per interaction). */
    @property({ attribute: 'allow-reorder', reflect: true, converter: trueFalseAttribute })
    allowReorder: boolean | undefined;

    /** The empty option's label in an inline choice (default `select`). */
    @property({ attribute: 'inline-choice-prompt', reflect: true })
    inlineChoicePrompt: string | undefined;

    /** Size an inline choice to its widest option (`true`/`false`; default `true`). */
    @property({ attribute: 'inline-choice-autosize', reflect: true, converter: trueFalseAttribute })
    inlineChoiceAutosize: boolean | undefined;

    /** The `sandbox` attribute of every portable custom interaction's iframe. */
    @property({ attribute: 'pci-sandbox', reflect: true })
    pciSandbox: string | undefined;

    /** The `allow` attribute (permissions policy) of every portable custom interaction's iframe. */
    @property({ attribute: 'pci-allow', reflect: true })
    pciAllow: string | undefined;

    /** Keys that are no attribute, kept as assigned. */
    #passThrough: Record<string, unknown> = {};
    #published = '{}';
    #warned = new Set<string>();
    #provider = new ContextProvider(this, { context: configContext, initialValue: {} });

    constructor(...args: any[]) {
      super(...args);
      // A framework may set `configContext` before the element is defined: that own property
      // hides the accessor below. Take its value over.
      if (Object.prototype.hasOwnProperty.call(this, 'configContext')) {
        const early = (this as { configContext?: ConfigContext }).configContext;
        delete (this as { configContext?: ConfigContext }).configContext;
        this.configContext = early;
      }
    }

    /** The property names of this element's delivery options. */
    protected get deliveryOptionNames(): readonly string[] {
      return SHARED_DELIVERY_OPTIONS;
    }

    get configContext(): Readonly<ConfigContext> {
      const config: Record<string, unknown> = { ...this.#passThrough };
      for (const name of this.deliveryOptionNames) {
        const value = (this as Record<string, unknown>)[name];
        if (value == null || (value === false && OFF_BY_DEFAULT.has(name))) continue;
        config[name] = value;
      }
      if (config.pciSandbox !== undefined || config.pciAllow !== undefined) {
        config.pciIframe = {
          ...(config.pciSandbox !== undefined && { sandbox: config.pciSandbox }),
          ...(config.pciAllow !== undefined && { allow: config.pciAllow })
        };
      }
      return config as ConfigContext;
    }

    set configContext(value: Readonly<ConfigContext> | null | undefined) {
      for (const [key, option] of Object.entries(value ?? {})) this.#assign(key, option);
      // At once, as the provided object used to be: whatever reads the context right after the
      // assignment sees it. The attributes reflect at the next update.
      this.#publish();
    }

    #assign(key: string, value: unknown): void {
      if (key in RENAMED) {
        this.#warnOnce(
          key,
          `\`${key}\` in \`configContext\` is deprecated and will be removed in 11. ` +
            `Use \`${RENAMED[key]}\` (the \`disable-at-max-choices\` attribute) instead.`
        );
        key = RENAMED[key];
      }
      if (key === 'pciIframe') {
        // Like the view: a key left out keeps its attribute; `pciIframe: undefined` removes both.
        const iframe = value as ConfigContext['pciIframe'];
        if (!iframe || 'sandbox' in iframe) this.pciSandbox = iframe?.sandbox;
        if (!iframe || 'allow' in iframe) this.pciAllow = iframe?.allow;
        return;
      }
      if (this.deliveryOptionNames.includes(key)) {
        (this as Record<string, unknown>)[key] = value;
        return;
      }
      if (key in DEPRECATED_KEYS) {
        this.#warnOnce(
          key,
          `\`${key}\` in \`configContext\` is deprecated and will be removed in 11: ${DEPRECATED_KEYS[key]}.`
        );
      }
      if (value === undefined) delete this.#passThrough[key];
      else this.#passThrough[key] = value;
    }

    /** Provides the options as they are now, unless that is what was provided last. */
    #publish(): void {
      const config = this.configContext;
      const key = JSON.stringify(config);
      if (key === this.#published) return;
      this.#published = key;
      this.#provider.setValue(config);
    }

    #warnOnce(key: string, message: string): void {
      if (this.#warned.has(key)) return;
      this.#warned.add(key);
      console.warn(`[qti-components] ${message}`);
    }

    protected override willUpdate(changed: PropertyValues): void {
      super.willUpdate(changed);
      if (this.deliveryOptionNames.some(name => changed.has(name))) this.#publish();
    }
  }
  return DeliveryOptionsElement as Constructor<DeliveryOptionsInterface> & T;
};
