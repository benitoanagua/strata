import { html, css, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  submitFormOnEnter,
  validateTextConstraints,
} from "../../utils/formAssociated.js";

@customElement("strata-search-field")
export class StrataSearchField extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      /* The browser-native search cancel/decoration is suppressed; clearing
         is owned entirely by the STRATA clear button below. */
      .strata-search-field input[type="search"]::-webkit-search-cancel-button,
      .strata-search-field input[type="search"]::-webkit-search-decoration,
      .strata-search-field input[type="search"]::-webkit-search-results-button,
      .strata-search-field
        input[type="search"]::-webkit-search-results-decoration {
        -webkit-appearance: none;
        appearance: none;
      }
      .strata-search-field {
        cursor: text;
      }
      /* Align the control border with strata-text-field (border-small) so the
         default and error states share the same line weight. Height (40 px),
         radius (medium), padding and disabled opacity are provided by the
         shared .strata-field anatomy via strataComponentStyles. */
      .strata-field {
        border: var(--strata-border-small) solid
          var(--strata-color-border-strong);
      }
      /* Match strata-text-field typography on the input. */
      .strata-field input {
        font: var(--strata-type-body-medium) var(--strata-font-sans);
      }
      /* Focus — identical contract to strata-text-field (focus-ring border
         colour, 2 px offset outline, same tokens). :focus-within keeps a
         single indicator whether the input or the clear button holds focus,
         so focusing the clear button never hides or doubles the indicator. */
      .strata-field:focus-within {
        border-color: var(--strata-color-focus-ring);
        outline: 2px solid
          color-mix(in srgb, var(--strata-color-focus-ring) 25%, transparent);
        outline-offset: 1px;
        transition:
          border-color var(--strata-motion-normal) var(--strata-ease-standard),
          outline-color var(--strata-motion-normal) var(--strata-ease-standard);
      }
      /* 22px fits inside the field's inner height at both densities
         (default: 40px - 12px padding - 2px border = 26px; compact: 22px)
         without growing the control. */
      .strata-search-field__clear {
        display: inline-grid;
        place-items: center;
        flex: 0 0 auto;
        width: 22px;
        height: 22px;
        padding: 0;
        border: 0;
        border-radius: var(--strata-radius-small);
        background: transparent;
        color: var(--strata-color-text-secondary);
      }
      .strata-search-field__clear:hover {
        background: var(--strata-color-surface-hover);
        color: var(--strata-color-text-primary);
      }
      .strata-search-field__clear:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .strata-search-field__clear iconify-icon {
        font-size: 16px;
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: String }) value = "";
  @property({ type: String }) label = "";
  @property({ type: String }) placeholder = "";
  @property({ type: String, reflect: true }) name = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: String }) pattern = "";
  @property({ type: Number }) minlength = 0;
  @property({ type: Number }) maxlength = -1;
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";
  @property({ type: String, reflect: true }) density: "default" | "compact" =
    "default";

  @query("input") private inputEl?: HTMLInputElement;

  private readonly errorId = createUniqueId("strata-sf-error");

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
      type: "search",
      lang: this.strataLang,
    });
    this.formCtrl.syncValidity(disabled, result, this.inputEl);
  }

  private handleInput(e: Event) {
    if (this.isDisabled) return;
    this.value = (e.target as HTMLInputElement).value;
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

  private handleFieldClick(event: MouseEvent) {
    // Preserve the old wrapping-label affordance: clicking the field box
    // focuses the input, unless the click landed on the clear button.
    if ((event.target as HTMLElement).closest("button")) return;
    this.inputEl?.focus();
  }

  private handleClear() {
    if (this.isDisabled || !this.value) return;
    this.value = "";
    if (this.inputEl) this.inputEl.value = "";
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
    this.inputEl?.focus();
  }

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<div class="strata-field-wrapper">
      <div
        class="strata-field strata-search-field"
        data-density=${this.density}
        data-invalid=${isInvalid ? "true" : nothing}
        @click=${this.handleFieldClick}
      >
        <iconify-icon icon="carbon:search" aria-hidden="true"></iconify-icon>
        <input
          type="search"
          name=${this.name || nothing}
          .value=${this.value}
          placeholder=${this.placeholder || this.t("field.search")}
          aria-label=${this.label || this.placeholder || this.t("field.search")}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          pattern=${this.pattern || nothing}
          minlength=${this.minlength > 0 ? this.minlength : nothing}
          maxlength=${this.maxlength >= 0 ? this.maxlength : nothing}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          @input=${this.handleInput}
          @change=${this.handleChange}
          @keydown=${this.handleKeyDown}
        />
        ${
          this.value
            ? html`<button
                type="button"
                class="strata-search-field__clear"
                aria-label=${this.t("field.clearSearch")}
                ?disabled=${this.isDisabled}
                @click=${this.handleClear}
              >
                <iconify-icon
                  icon="carbon:close"
                  aria-hidden="true"
                ></iconify-icon>
              </button>`
            : nothing
        }
      </div>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
