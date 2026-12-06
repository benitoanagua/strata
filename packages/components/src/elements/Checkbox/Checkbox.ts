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

@customElement("strata-checkbox")
export class StrataCheckbox extends LitElement {
  static formAssociated = true;

  static styles = [
    strataFieldErrorStyles,
    css`
      :host {
        display: inline-block;
      }
      label {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        cursor: pointer;
      }
      input {
        accent-color: var(--strata-color-action-primary);
        width: 16px;
        height: 16px;
      }
      input:disabled {
        cursor: not-allowed;
      }
      :host([disabled]) label,
      :host(:disabled) label {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: String, reflect: true }) name = "";
  @property({ type: String }) value = "on";
  @property() label = "";
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ attribute: "error-message" }) errorMessage = "";

  @query("input") private inputEl?: HTMLInputElement;

  private readonly errorId = createUniqueId("strata-cb-error");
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
            message: strataTranslate(this, "validation.checkBox"),
          }
        : { flags: {}, message: "" },
      this.inputEl,
    );
  }

  private handleChange(event: Event) {
    if (this.isDisabled) return;
    this.checked = (event.target as HTMLInputElement).checked;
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
      <label
        ><input
          type="checkbox"
          name=${this.name || nothing}
          value=${this.value || "on"}
          .checked=${this.checked}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          @change=${this.handleChange}
        /><slot>${this.label}</slot></label
      >
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
