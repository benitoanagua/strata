import { LitElement, html, css, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { emitValueEvent } from "../../events.js";
import { strataTranslate } from "../../i18n.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  strataFieldErrorStyles,
} from "../../utils/formAssociated.js";

@customElement("strata-switch")
export class StrataSwitch extends LitElement {
  static formAssociated = true;

  static styles = [
    strataFieldErrorStyles,
    css`
      :host {
        display: inline-block;
      }
      .strata-switch__field {
        display: inline-flex;
        align-items: center;
        gap: var(--strata-space-3);
        cursor: pointer;
      }
      .strata-switch__track {
        box-sizing: border-box;
        flex: none;
        width: 44px;
        height: 24px;
        padding: 3px;
        border: 0;
        border-radius: 9999px;
        background: var(--strata-color-border-subtle);
        cursor: pointer;
        transition: background-color var(--strata-motion-fast)
          var(--strata-ease-standard);
      }
      .strata-switch__track:hover:not(:disabled) {
        background: var(--strata-color-border-strong);
      }
      .strata-switch__track:active:not(:disabled) {
        background: var(--strata-color-text-secondary);
      }
      .strata-switch__track:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 3px;
      }
      .strata-switch__track:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }
      .strata-switch__thumb {
        display: block;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        /* OFF knob stays light in both themes: overlay-foreground resolves
           to the constant sand.1 white, unlike action-foreground which
           inverts to a dark ink on dark surfaces. */
        background: var(--strata-color-overlay-foreground);
        transition:
          transform var(--strata-motion-normal) var(--strata-ease-standard),
          background-color var(--strata-motion-fast) var(--strata-ease-standard),
          scale var(--strata-motion-fast) var(--strata-ease-standard);
      }
      .strata-switch__track:active:not(:disabled) .strata-switch__thumb {
        scale: 0.85;
      }
      .strata-switch__track[aria-checked="true"] {
        background: var(--strata-color-action-primary);
      }
      .strata-switch__track[aria-checked="true"]:hover:not(:disabled) {
        background: var(--strata-color-action-hover);
      }
      .strata-switch__track[aria-checked="true"] .strata-switch__thumb {
        background: var(--strata-color-action-foreground);
        transform: translateX(20px);
      }
      :host(:dir(rtl))
        .strata-switch__track[aria-checked="true"]
        .strata-switch__thumb {
        transform: translateX(-20px);
      }
      .strata-switch__label {
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        color: var(--strata-color-text-primary);
      }
      .strata-switch__label:empty {
        display: none;
      }
      .strata-switch__field:has(.strata-switch__track:disabled) {
        cursor: not-allowed;
      }
      @media (prefers-reduced-motion: reduce) {
        .strata-switch__track,
        .strata-switch__thumb {
          transition: none;
        }
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: String, reflect: true }) name = "";
  @property({ type: String }) value = "on";
  @property({ type: String }) label = "";
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";

  @query("button") private buttonEl?: HTMLButtonElement;

  private readonly errorId = createUniqueId("strata-sw-error");
  private defaultChecked = false;
  private defaultCaptured = false;

  get form(): HTMLFormElement | null {
    return this.formCtrl.form;
  }

  get validity(): ValidityState {
    return this.formCtrl.validity;
  }

  get validationMessage(): string {
    return this.formCtrl.validationMessage;
  }

  get willValidate(): boolean {
    return this.formCtrl.willValidate;
  }

  checkValidity(): boolean {
    this.syncFormState();
    return this.formCtrl.checkValidity();
  }

  reportValidity(): boolean {
    this.syncFormState();
    return this.formCtrl.reportValidity();
  }

  setCustomValidity(message: string): void {
    this.formCtrl.setCustomValidity(message);
    this.syncFormState();
  }

  override connectedCallback() {
    if (!this.defaultCaptured) {
      this.defaultChecked = this.checked || this.hasAttribute("checked");
      this.defaultCaptured = true;
    }
    super.connectedCallback();
    this.formCtrl.connect();
    this.syncFormState();
  }

  protected override willUpdate() {
    this.syncFormState();
  }

  protected override firstUpdated() {
    this.syncFormState();
  }

  formDisabledCallback(disabled: boolean) {
    this.formCtrl.formDisabled = disabled;
    this.syncFormState();
    this.requestUpdate();
  }

  formResetCallback() {
    this.checked = this.defaultChecked;
    this.formCtrl.reset();
    this.syncFormState();
  }

  formStateRestoreCallback(state: File | string | FormData | null) {
    this.checked = state !== null && state !== undefined;
    this.syncFormState();
  }

  private get isDisabled(): boolean {
    return this.disabled || this.formCtrl.formDisabled;
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    this.formCtrl.setValue(
      this.checked && !disabled ? this.value || "on" : null,
    );
    const missing = Boolean(this.required && !this.checked);
    this.formCtrl.syncValidity(
      disabled,
      missing
        ? {
            flags: { valueMissing: true },
            message: strataTranslate(this, "validation.switchOn"),
          }
        : { flags: {}, message: "" },
      this.buttonEl,
    );
  }

  private toggle() {
    if (this.isDisabled) return;
    this.checked = !this.checked;
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.checked);
    emitValueEvent(this, "strata-change", this.checked);
  }

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<div class="strata-field-wrapper">
      <label class="strata-switch__field">
        <button
          class="strata-switch__track"
          type="button"
          role="switch"
          aria-checked=${this.checked}
          aria-label=${this.label || strataTranslate(this, "common.toggle")}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          ?disabled=${this.isDisabled}
          @click=${this.toggle}
        >
          <span class="strata-switch__thumb"></span>
        </button>
        <span class="strata-switch__label"><slot>${this.label}</slot></span>
      </label>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
