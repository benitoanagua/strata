import { html, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { StrataElement } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
} from "../../utils/formAssociated.js";
import type { StrataRadio } from "../Radio/Radio.js";

@customElement("strata-radio-group")
export class StrataRadioGroup extends StrataElement {
  static formAssociated = true;

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: String }) label = "";
  @property({ type: String, reflect: true }) name = "";
  @property({ type: String }) value = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";

  @query("fieldset") private fieldsetEl?: HTMLFieldSetElement;

  private readonly errorId = createUniqueId("strata-rg-error");
  private defaultValue = "";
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

  get isDisabled(): boolean {
    return this.disabled || this.formCtrl.formDisabled;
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
      const attrValue = this.getAttribute("value");
      if (attrValue !== null) {
        this.defaultValue = attrValue;
      } else {
        const initialChecked = this.childRadios().find(
          (r) => r.checked || r.hasAttribute("checked"),
        );
        this.defaultValue =
          initialChecked?.value || initialChecked?.getAttribute("value") || "";
      }
      this.defaultCaptured = true;
    }
    super.connectedCallback();
    this.formCtrl.connect();
    this.syncFromChildren();
    this.syncFormState();
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>) {
    if (changed.has("value") && this.value) {
      this.syncChildrenToValue();
    }
    if (changed.has("disabled") || changed.has("name")) {
      this.notifyChildren();
    }
    this.syncFormState();
  }

  protected override firstUpdated() {
    this.syncFormState();
  }

  formDisabledCallback(disabled: boolean) {
    this.formCtrl.formDisabled = disabled;
    this.notifyChildren();
    this.syncFormState();
    this.requestUpdate();
  }

  formResetCallback() {
    this.value = this.defaultValue;
    for (const radio of this.childRadios()) {
      const radioVal = radio.value || radio.getAttribute("value") || "";
      radio.checked = Boolean(
        this.defaultValue && radioVal === this.defaultValue,
      );
    }
    this.formCtrl.reset();
    this.syncFormState();
  }

  formStateRestoreCallback(state: File | string | FormData | null) {
    if (typeof state === "string") {
      this.value = state;
      this.syncChildrenToValue();
      this.syncFormState();
    }
  }

  private childRadios(): StrataRadio[] {
    return (
      Array.from(this.querySelectorAll("strata-radio")) as StrataRadio[]
    ).filter((radio) => radio.closest("strata-radio-group") === this);
  }

  private notifyChildren() {
    for (const radio of this.childRadios()) {
      radio.requestUpdate();
    }
  }

  private syncFromChildren() {
    if (!this.value) {
      const checked = this.childRadios().find(
        (r) => r.checked || r.hasAttribute("checked"),
      );
      if (checked) {
        this.value = checked.value || checked.getAttribute("value") || "";
      }
    } else {
      this.syncChildrenToValue();
    }
  }

  private syncChildrenToValue() {
    for (const radio of this.childRadios()) {
      const radioVal = radio.value || radio.getAttribute("value") || "";
      radio.checked = radioVal === this.value;
    }
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    if (this.name) {
      this.formCtrl.setValue(disabled || !this.value ? null : this.value);
    } else {
      this.formCtrl.setValue(null);
    }
    const missing = Boolean(this.required && !this.value);
    this.formCtrl.syncValidity(
      disabled,
      missing
        ? {
            flags: { valueMissing: true },
            message: this.t("validation.selectOption"),
          }
        : { flags: {}, message: "" },
      this.fieldsetEl,
    );
  }

  private handleChildChange = (event: Event) => {
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.tagName.toLowerCase() === "strata-radio" &&
      target.closest("strata-radio-group") === this
    ) {
      const detail = (event as CustomEvent<{ value?: string }>).detail;
      const nextValue =
        detail?.value ?? (target as unknown as { value: string }).value ?? "";
      if (this.value !== nextValue) {
        this.value = nextValue;
      }
      this.syncFormState();
      if (event.type === "strata-change") {
        emitValueEvent(this, "strata-change", this.value);
      } else {
        emitValueEvent(this, "strata-input", this.value);
      }
    }
  };

  private handleSlotChange = () => {
    this.syncFromChildren();
    this.notifyChildren();
    this.syncFormState();
  };

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<fieldset
      ?disabled=${this.isDisabled}
      aria-invalid=${isInvalid ? "true" : "false"}
      aria-describedby=${displayError ? this.errorId : nothing}
      @strata-input=${this.handleChildChange}
      @strata-change=${this.handleChildChange}
    >
      <legend>${this.label}</legend>
      <slot @slotchange=${this.handleSlotChange}></slot>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </fieldset>`;
  }
}
