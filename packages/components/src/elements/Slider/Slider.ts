import { html, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { StrataElement } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  validateNumberConstraints,
} from "../../utils/formAssociated.js";

@customElement("strata-slider")
export class StrataSlider extends StrataElement {
  static formAssociated = true;

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: Number }) value = 0;
  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;
  @property({ type: Number }) step = 1;
  @property({ type: String, reflect: true }) name = "";
  @property({ type: String }) label = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";

  @query("input") private inputEl?: HTMLInputElement;

  private readonly errorId = createUniqueId("strata-sl-error");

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
    const attr = this.getAttribute("value");
    this.value = attr !== null && attr !== "" ? Number(attr) : 0;
    this.formCtrl.reset();
    this.syncFormState();
  }

  formStateRestoreCallback(state: File | string | FormData | null) {
    if (typeof state === "string" && state !== "") {
      this.value = Number(state);
      this.syncFormState();
    }
  }

  private get isDisabled(): boolean {
    return this.disabled || this.formCtrl.formDisabled;
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    this.formCtrl.setValue(disabled ? null : String(this.value));
    const result = validateNumberConstraints({
      value: this.value,
      required: this.required,
      min: this.min,
      max: this.max,
      step: this.step,
      lang: this.strataLang,
    });
    this.formCtrl.syncValidity(disabled, result, this.inputEl);
  }

  private handleInput(event: Event) {
    if (this.isDisabled) return;
    this.value = Number((event.target as HTMLInputElement).value);
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
  }

  private handleChange() {
    if (!this.isDisabled) {
      this.syncFormState();
      emitValueEvent(this, "strata-change", this.value);
    }
  }

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<div class="strata-field-wrapper">
      <input
        aria-label=${this.label || this.t("field.slider")}
        type="range"
        name=${this.name || nothing}
        .value=${String(this.value)}
        min=${this.min}
        max=${this.max}
        step=${this.step}
        ?disabled=${this.isDisabled}
        aria-invalid=${isInvalid ? "true" : "false"}
        aria-describedby=${displayError ? this.errorId : nothing}
        @input=${this.handleInput}
        @change=${this.handleChange}
      />
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
