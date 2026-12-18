import { html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { consume } from '@lit/context';

import { watch } from '@qti-components/utilities';
import { interactionContext } from '@qti-components/base/internal';

import type { ComplexAttributeConverter, LitElement, PropertyValues } from 'lit';
import type { InteractionContext } from '@qti-components/base';

type Constructor<T = {}> = abstract new (...args: any[]) => T;

/** What a choice element offers the interaction it is in. @public */
export interface ChoiceInterface {
  identifier: string;
  disabled: boolean;
  readonly: boolean;
}

/**
 * Converter to handle boolean attributes for ARIA properties,
 * ensuring they are set as 'true' or 'false' strings.
 */
const ariaBooleanConverter: ComplexAttributeConverter<boolean, boolean> = {
  toAttribute: (value: boolean) => (value ? 'true' : 'false'),
  fromAttribute: (value: string | null) => value === 'true'
};

/**
 * A mixin that adds choice functionality to a LitElement-based class.
 * It dispatches events with a custom `type` and handles selection logic.
 *
 * @param Base - The base class to extend.
 * @param type - The type of the choice, used in event names.
 * @returns A new class extending the base class with choice functionality.
 *
 * @internal
 */
export interface ActiveElementMixinInterface {
  identifier: string;
  tabIndex: number;
  disabled: boolean;
  readonly: boolean;
  internals: ElementInternals;
}

/** @internal */
export interface ActiveElementOptions {
  /*
   * When a pointer activates the element: on `click` (release, the native default) or on `press`
   * (pointer-down). Only for an element that is not also a drag source: there pointer-down has to
   * start the drag, so an element carrying `data-draggable` always waits for the click. Keyboard
   * activation (keyup) and a programmatic `.click()` behave the same either way.
   */
  activateOn?: 'click' | 'press';
}

/** @internal */
export function ActiveElementMixin<T extends Constructor<LitElement>>(
  Base: T,
  type: string,
  { activateOn = 'click' }: ActiveElementOptions = {}
) {
  abstract class QtiChoice extends Base {
    @property({ type: String })
    public identifier = '';

    /*
     * `tabindex` is a native focusability attribute, not an ARIA state — it has to reach the
     * DOM or the element cannot be focused. Reflect it, unlike disabled/readonly below.
     */
    @property({ type: Number, reflect: true, attribute: 'tabindex' })
    public override tabIndex = 0;

    /*
     * Author markup may set `aria-disabled` / `aria-readonly` to seed these, but they are
     * deliberately never reflected back out. The semantics live on ElementInternals: the
     * ARIA property feeds the accessibility tree, the custom state feeds CSS. Style with
     * `:state(disabled)` / `:state(readonly)`, never an attribute selector.
     */
    @property({
      type: Boolean,
      attribute: 'aria-disabled',
      converter: ariaBooleanConverter
    })
    public disabled = false;

    @property({
      type: Boolean,
      attribute: 'aria-readonly',
      converter: ariaBooleanConverter
    })
    public readonly = false;

    /* Set when a press already activated, so the `click` that follows on release does not toggle it
       back. Reset by every pointer-down, so a press that never ends in a click cannot leak. */
    #pressActivated = false;

    public internals: ElementInternals;

    /*
     * The role this element should take — radio, checkbox, or drag chip — is a property of the
     * interaction it sits in, not of the element. It subscribes rather than being told, so it
     * behaves correctly wherever it is placed, and works standalone with no provider above it.
     */
    @consume({ context: interactionContext, subscribe: true })
    @state()
    protected _interactionContext?: Readonly<InteractionContext>;

    #appliedChoiceRole: string | null = null;

    /**
     * Apply what the interaction published. No provider (standalone) means no role.
     *
     * `radio` / `checkbox` are both ARIA roles and custom states.
     *
     * Drag/drop states are owned by the drag-drop mixins, because they already track which
     * elements are draggable or droppable and can update those states directly.
     */
    #syncChoiceRole() {
      const ctx = this._interactionContext;

      const role = ctx?.choiceRole ?? null;
      if (role !== this.#appliedChoiceRole) {
        if (this.#appliedChoiceRole) this.internals.states.delete(this.#appliedChoiceRole);
        this.#appliedChoiceRole = role;
        this.internals.role = role;
        if (role) this.internals.states.add(role);
      }
    }

    /*
     * Also on the first update: a choice disabled after it connected but before it first rendered
     * (its interaction disabled from the start) shows it then. Before that update an enabled choice
     * is left alone, so an authored `tabindex` stays.
     */
    @watch('disabled')
    handleDisabledChange(_oldValue: boolean, disabled: boolean) {
      if (!disabled && !this.hasUpdated) return;
      // Mirror the semantic onto ElementInternals: the ARIA property feeds the accessibility
      // tree, the custom state feeds CSS (`:state(disabled)`). Only assert them when actually
      // disabled and clear them otherwise, so an enabled element carries no disabled semantics.
      if (disabled) {
        this.internals.ariaDisabled = 'true';
        this.internals.states.add('disabled');
        this.blur();
      } else {
        this.internals.ariaDisabled = null;
        this.internals.states.delete('disabled');
      }
      this.tabIndex = disabled ? -1 : 0;
    }

    @watch('readonly')
    handleReadonlyChange(_oldValue: boolean, readonly: boolean) {
      if (!readonly && !this.hasUpdated) return;
      if (readonly) {
        this.internals.ariaReadOnly = 'true';
        this.internals.states.add('readonly');
      } else {
        this.internals.ariaReadOnly = null;
        this.internals.states.delete('readonly');
      }
    }

    constructor(...args: any[]) {
      super(...args);
      this.internals = this.attachInternals();
    }

    /* `PropertyValues`, not `PropertyValues<this>`: the polymorphic `this` narrows the
    parameter per subclass and breaks structural compatibility with LitElement, which
    is what `Constructor<LitElement>` — the standard Lit mixin constraint — checks.
    See Interaction#firstUpdated in @qti-components/base. */
    override willUpdate(changed: PropertyValues) {
      super.willUpdate(changed);
      this.#syncChoiceRole();
    }

    override connectedCallback() {
      super.connectedCallback();

      // Initialize ARIA/state on internals (watchers only fire on change). Only assert
      // disabled/readonly when true — an enabled, editable element carries no such semantics.
      this.internals.ariaChecked = 'false';
      if (this.disabled) {
        this.internals.ariaDisabled = 'true';
        this.internals.states.add('disabled');
        this.tabIndex = -1;
      }
      if (this.readonly) {
        this.internals.ariaReadOnly = 'true';
        this.internals.states.add('readonly');
      }

      this.addEventListener('keyup', this._onKeyUp);
      this.addEventListener('click', this._onClick);
      this.addEventListener('pointerdown', this._onPointerDown);
      this.addEventListener('mousedown', this._onMouseDown);

      this.dispatchEvent(
        new CustomEvent(`register-${type}`, {
          bubbles: true,
          composed: true
        })
      );
    }

    override disconnectedCallback() {
      super.disconnectedCallback();
      this.removeEventListener('keyup', this._onKeyUp);
      this.removeEventListener('click', this._onClick);
      this.removeEventListener('pointerdown', this._onPointerDown);
      this.removeEventListener('mousedown', this._onMouseDown);
      this.dispatchEvent(
        new CustomEvent(`unregister-${type}`, {
          bubbles: true,
          composed: true
        })
      );
    }

    private _onKeyUp(event: KeyboardEvent) {
      if (event.altKey) return;

      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        this._activate();
      }
    }

    /* A disabled element takes no focus, like a disabled native control. tabindex -1 only keeps it
       out of the Tab order; a mouse press would still focus it (and show the ring). Cancelling the
       mousedown is what stops that focus. */
    private _onMouseDown = (event: MouseEvent) => {
      if (this.disabled) event.preventDefault();
    };

    private _onPointerDown = (event: PointerEvent) => {
      this.#pressActivated = false;
      if (activateOn !== 'press' || event.button !== 0 || !event.isPrimary) return;
      if (this.hasAttribute('data-draggable') || this.disabled || this.readonly) return;
      this.#pressActivated = true;
      this.focus();
      this._activate();
    };

    private _onClick() {
      if (this.#pressActivated) {
        this.#pressActivated = false;
        return;
      }
      if (this.disabled || this.readonly) return;
      this.focus();
      this._activate();
    }

    private _activate() {
      if (this.disabled || this.readonly) return;

      this.dispatchEvent(
        new CustomEvent<{ identifier: string }>(`activate-${type}`, {
          bubbles: true,
          composed: true,
          detail: { identifier: this.identifier }
        })
      );
    }

    override render() {
      return html`<slot></slot>`;
    }
  }
  return QtiChoice as Constructor<ActiveElementMixinInterface> & T;
}
