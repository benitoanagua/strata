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
      button {
        box-sizing: border-box;
        width: 40px;
        height: 24px;
        padding: 2px;
        border: 0;
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-border-subtle);
        cursor: pointer;
      }
      button:hover:not(:disabled) {
        background: var(--strata-color-text-primary);
      }
      button:hover:not(:disabled) .strata-switch__thumb {
        background: var(--strata-color-surface-page);
      }
      button:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 3px;
      }
      button:disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
      .strata-switch__thumb {
        display: block;
        width: 20px;
        height: 20px;
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-text-primary);
        transition:
          transform var(--strata-motion-normal) var(--strata-ease-standard),
          background-color var(--strata-motion-normal)
            var(--strata-ease-standard);
      }
      button[aria-checked="true"] {
        background: var(--strata-color-action-primary);
      }
      button[aria-checked="true"] .strata-switch__thumb {
        background: var(--strata-color-surface-page);
        transform: translateX(16px);
      }
      @media (prefers-reduced-motion: reduce) {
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
      <button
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
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
