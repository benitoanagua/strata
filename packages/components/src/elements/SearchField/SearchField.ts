import { html, nothing, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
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
      .strata-search-field {
        min-height: var(--strata-control-height-medium);
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-default);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
      }
      .strata-search-field input {
        border: 0;
        outline: 0;
        min-width: 0;
        flex: 1;
        background: transparent;
        color: inherit;
      }
      .strata-search-field input::placeholder {
        color: var(--strata-color-text-secondary);
      }
      .strata-search-field:focus-within {
        border-color: var(--strata-color-focus-ring);
        outline: 2px solid
          color-mix(in srgb, var(--strata-color-focus-ring) 25%, transparent);
        outline-offset: 1px;
      }
      .strata-search-field[data-invalid="true"] {
        border-color: var(--strata-color-status-error);
      }
      .strata-search-field[data-invalid="true"] input {
        border-color: var(--strata-color-status-error);
      }
      .strata-search-field[data-density="compact"] {
        min-height: 36px;
        padding: 5px 10px;
      }
      .strata-search-field__clear {
        display: inline-grid;
        place-items: center;
        width: 32px;
        height: 32px;
        min-width: 32px;
        min-height: 32px;
        padding: 0;
        border: 0;
        border-radius: var(--strata-radius-medium);
        background: transparent;
        color: var(--strata-color-text-secondary);
        cursor: pointer;
        flex: 0 0 auto;
      }
      .strata-search-field__clear:hover {
        background: var(--strata-color-surface-hover);
        color: var(--strata-color-text-primary);
      }
      .strata-search-field__clear:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-search-field__clear:disabled,
      .strata-search-field__clear[aria-disabled="true"] {
        color: color-mix(
          in srgb,
          var(--strata-color-text-secondary) 50%,
          transparent
        );
        cursor: not-allowed;
      }
      .strata-search-field__clear iconify-icon {
        width: 18px;
        height: 18px;
        font-size: 18px;
      }
      @media (prefers-reduced-motion: reduce) {
        .strata-search-field__clear {
          transition: none;
        }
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
  @property({ type: String, attribute: "clear-label" }) clearLabel = "";
  @property({ type: String, reflect: true }) density: "default" | "compact" =
    "default";

  @query("input") private inputEl?: HTMLInputElement;

  @state() private hasValue = false;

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
    this.hasValue = this.value.length > 0;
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

  private handleClear = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled) return;
    this.value = "";
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
    this.inputEl?.focus();
  };

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<div class="strata-field-wrapper">
      <label
        class="strata-field strata-search-field"
        data-density=${this.density}
        data-invalid=${isInvalid ? "true" : nothing}
        ><iconify-icon icon="carbon:search" aria-hidden="true"></iconify-icon
        ><input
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
      /></label>
      ${
        this.hasValue && !this.isDisabled
          ? html`<button
              type="button"
              class="strata-search-field__clear"
              aria-label=${this.clearLabel || this.t("field.clear")}
              title=${this.clearLabel || this.t("field.clear")}
              @click=${this.handleClear}
            >
              <iconify-icon
                icon="carbon:close"
                aria-hidden="true"
              ></iconify-icon>
            </button>`
          : nothing
      }
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
