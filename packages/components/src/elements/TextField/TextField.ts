import { html, css, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { emitValueEvent } from "../../events.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  submitFormOnEnter,
  validateTextConstraints,
} from "../../utils/formAssociated.js";

@customElement("strata-text-field")
export class StrataTextField extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      .strata-text-field {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
      }
      label {
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      input {
        width: 100%;
        min-width: 0;
        min-height: var(--strata-control-height-medium);
        padding: 9px 12px;
        border: var(--strata-border-medium) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
      }
      input:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      input:focus {
        border-color: var(--strata-color-focus-ring);
        outline: 2px solid
          color-mix(in srgb, var(--strata-color-focus-ring) 25%, transparent);
        outline-offset: 1px;
      }
      input[aria-invalid="true"] {
        border-color: var(--strata-color-status-error);
      }
      .strata-text-field__error {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-status-error);
      }
      .strata-text-field__error iconify-icon {
        font-size: 1em;
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property() label = "";
  @property() placeholder = "";
  @property() value = "";
  @property({ type: String, reflect: true }) name = "";
  @property({ type: String }) type = "text";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: String }) pattern = "";
  @property({ type: Number }) minlength = 0;
  @property({ type: Number }) maxlength = -1;
  @property({ type: String }) autocomplete = "";
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ attribute: "error-message" }) errorMessage = "";

  @query("input") private inputEl?: HTMLInputElement;

  private readonly errorId = createUniqueId("strata-tf-error");
  private readonly inputId = createUniqueId("strata-tf-input");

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
    this.value = this.getAttribute("value") ?? "";
    this.formCtrl.reset();
    this.syncFormState();
  }

  formStateRestoreCallback(state: File | string | FormData | null) {
    if (typeof state === "string") {
      this.value = state;
      this.syncFormState();
    }
  }

  private get isDisabled(): boolean {
    return this.disabled || this.formCtrl.formDisabled;
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    this.formCtrl.setValue(disabled ? null : this.value);
    const result = validateTextConstraints({
      value: this.value,
      required: this.required,
      pattern: this.pattern,
      minlength: this.minlength,
      maxlength: this.maxlength,
      type: this.type,
      input: this.inputEl,
      lang: this.strataLang,
    });
    this.formCtrl.syncValidity(disabled || this.readonly, result, this.inputEl);
  }

  private handleInput(event: Event) {
    if (this.isDisabled) return;
    this.value = (event.target as HTMLInputElement).value;
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
  }

  private handleChange() {
    if (!this.isDisabled) {
      this.syncFormState();
      emitValueEvent(this, "strata-change", this.value);
    }
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (!this.isDisabled) submitFormOnEnter(event, this.form);
  }

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<div class="strata-text-field">
      <label for=${this.inputId}>${this.label}</label>
      <input
        id=${this.inputId}
        type=${this.type || "text"}
        name=${this.name || nothing}
        .value=${this.value}
        .placeholder=${this.placeholder}
        ?disabled=${this.isDisabled}
        ?required=${this.required}
        ?readonly=${this.readonly}
        pattern=${this.pattern || nothing}
        minlength=${this.minlength > 0 ? this.minlength : nothing}
        maxlength=${this.maxlength >= 0 ? this.maxlength : nothing}
        autocomplete=${this.autocomplete || nothing}
        aria-invalid=${isInvalid ? "true" : "false"}
        aria-describedby=${displayError ? this.errorId : nothing}
        @input=${this.handleInput}
        @change=${this.handleChange}
        @keydown=${this.handleKeyDown}
      />
      ${
        displayError
          ? renderErrorAlert(
              this.errorId,
              displayError,
              "strata-text-field__error",
            )
          : nothing
      }
    </div>`;
  }
}
