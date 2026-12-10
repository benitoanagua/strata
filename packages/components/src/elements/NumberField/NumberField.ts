import { css, html, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  submitFormOnEnter,
  validateNumberConstraints,
} from "../../utils/formAssociated.js";

@customElement("strata-number-field")
export class StrataNumberField extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`\n    .strata-number-field__input { font-family: var(--strata-font-mono); font-variant-numeric: tabular-nums; }\n  `,
  ];
  static formAssociated = true;

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: Number }) value = 0;
  @property({ type: Number }) min = -Infinity;
  @property({ type: Number }) max = Infinity;
  @property({ type: Number }) step = 1;
  @property({ type: String, reflect: true }) name = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: String }) label = "";
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";

  @query("input") private inputEl?: HTMLInputElement;

  private readonly errorId = createUniqueId("strata-nf-error");
  private isEmpty = false;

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

  protected override willUpdate(changed: Map<PropertyKey, unknown>) {
    if (changed.has("value") && Number.isFinite(this.value)) {
      this.isEmpty = false;
    }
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
    const attr = this.getAttribute("value");
    if (attr === null || attr === "") {
      this.value = 0;
      this.isEmpty = false;
    } else {
      this.value = Number(attr);
      this.isEmpty = Number.isNaN(this.value);
    }
    this.formCtrl.reset();
    this.syncFormState();
  }

  formStateRestoreCallback(state: File | string | FormData | null) {
    if (typeof state === "string") {
      if (state === "") {
        this.isEmpty = true;
      } else {
        this.value = Number(state);
        this.isEmpty = Number.isNaN(this.value);
      }
      this.syncFormState();
    }
  }

  private get isDisabled(): boolean {
    return this.disabled || this.formCtrl.formDisabled;
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    const empty = this.isEmpty || Number.isNaN(this.value);
    this.formCtrl.setValue(disabled || empty ? null : String(this.value));
    const result = validateNumberConstraints({
      value: this.value,
      empty,
      required: this.required,
      min: this.min,
      max: this.max,
      step: this.step,
      lang: this.strataLang,
    });
    this.formCtrl.syncValidity(disabled, result, this.inputEl);
  }

  private handleInput(e: Event) {
    if (this.isDisabled) return;
    const raw = (e.target as HTMLInputElement).value;
    this.isEmpty = raw.trim() === "";
    this.value = this.isEmpty ? Number.NaN : Number(raw);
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
    const renderedValue =
      this.isEmpty || Number.isNaN(this.value) ? "" : String(this.value);

    return html`<div class="strata-field-wrapper">
      <label
        class="strata-field strata-number-field"
        data-invalid=${isInvalid ? "true" : nothing}
        ><span>${this.label || this.t("field.number")}</span
        ><input
          class="strata-number-field__input"
          type="number"
          name=${this.name || nothing}
          .value=${renderedValue}
          min=${Number.isFinite(this.min) ? this.min : nothing}
          max=${Number.isFinite(this.max) ? this.max : nothing}
          step=${this.step}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          @input=${this.handleInput}
          @change=${this.handleChange}
          @keydown=${this.handleKeyDown}
      /></label>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
