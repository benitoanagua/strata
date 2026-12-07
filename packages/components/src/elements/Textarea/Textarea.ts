import { html, css, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { emitValueEvent } from "../../events.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  validateTextConstraints,
} from "../../utils/formAssociated.js";

export type StrataTextareaResize = "none" | "vertical";

/**
 * Form-associated multiline text field. A dedicated element (not a `multiline`
 * mode of TextField) because TextField's contract is a single-line `<input>`;
 * rows/resize/counter semantics would complicate a stable component.
 *
 * SSR channel: the `value` attribute carries the server-rendered text
 * (newlines preserved); light-DOM children are not rendered.
 */
@customElement("strata-textarea")
export class StrataTextarea extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      .strata-textarea {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
      }
      label {
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      textarea {
        width: 100%;
        min-width: 0;
        padding: 9px 12px;
        border: var(--strata-border-medium) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        resize: vertical;
      }
      textarea[data-resize="none"] {
        resize: none;
      }
      textarea:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      textarea:focus {
        border-color: var(--strata-color-focus-ring);
        outline: 2px solid
          color-mix(in srgb, var(--strata-color-focus-ring) 25%, transparent);
        outline-offset: 1px;
      }
      textarea[aria-invalid="true"] {
        border-color: var(--strata-color-status-error);
      }
      .strata-textarea__hint {
        margin: 0;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .strata-textarea__counter {
        margin: 0;
        text-align: right;
        font: var(--strata-type-numeric-small) var(--strata-font-mono);
        font-variant-numeric: tabular-nums;
        color: var(--strata-color-text-secondary);
      }
      .strata-textarea__error {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-status-error);
      }
      .strata-textarea__error iconify-icon {
        font-size: 1em;
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property() label = "";
  @property() hint = "";
  @property() placeholder = "";
  @property() value = "";
  @property({ type: String, reflect: true }) name = "";
  @property({ type: Number }) rows = 3;
  @property({ type: String }) resize: StrataTextareaResize = "vertical";
  @property({ type: Boolean }) counter = false;
  @property({ type: String }) autocomplete = "";
  /**
   * Boolean property, but the attribute understands `spellcheck="false"`
   * (a plain Boolean converter would read any presence as true, breaking SSR
   * HTML emitted by Razor).
   */
  @property({
    type: Boolean,
    converter: {
      fromAttribute: (value) => value !== null && value !== "false",
      toAttribute: (value) => (value ? "true" : "false"),
    },
  })
  spellcheck = true;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Number }) minlength = 0;
  @property({ type: Number }) maxlength = -1;
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";

  @query("textarea") private textareaEl?: HTMLTextAreaElement;

  private readonly errorId = createUniqueId("strata-ta-error");
  private readonly hintId = createUniqueId("strata-ta-hint");
  private readonly inputId = createUniqueId("strata-ta-input");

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
      minlength: this.minlength,
      maxlength: this.maxlength,
      type: "text",
      input: this.textareaEl as unknown as HTMLInputElement | null,
      lang: this.strataLang,
    });
    this.formCtrl.syncValidity(
      disabled || this.readonly,
      result,
      this.textareaEl,
    );
  }

  private handleInput(event: Event) {
    if (this.isDisabled) return;
    this.value = (event.target as HTMLTextAreaElement).value;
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
    const describedBy = [
      this.hint ? this.hintId : "",
      displayError ? this.errorId : "",
    ]
      .filter(Boolean)
      .join(" ");
    const showCounter = this.counter && this.maxlength >= 0;

    return html`<div class="strata-textarea">
      <label for=${this.inputId}>${this.label}</label>
      <textarea
        id=${this.inputId}
        name=${this.name || nothing}
        data-resize=${this.resize}
        rows=${this.rows > 0 ? this.rows : nothing}
        .value=${this.value}
        .placeholder=${this.placeholder}
        ?disabled=${this.isDisabled}
        ?required=${this.required}
        ?readonly=${this.readonly}
        minlength=${this.minlength > 0 ? this.minlength : nothing}
        maxlength=${this.maxlength >= 0 ? this.maxlength : nothing}
        autocomplete=${this.autocomplete || nothing}
        spellcheck=${this.spellcheck ? "true" : "false"}
        aria-invalid=${isInvalid ? "true" : "false"}
        aria-describedby=${describedBy || nothing}
        @input=${this.handleInput}
        @change=${this.handleChange}
      ></textarea>
      ${this.hint ? html`<p id=${this.hintId} class="strata-textarea__hint">${this.hint}</p>` : nothing}
      ${
        showCounter
          ? html`<p class="strata-textarea__counter" aria-live="polite">
              ${this.value.length} / ${this.maxlength}
            </p>`
          : nothing
      }
      ${
        displayError
          ? renderErrorAlert(
              this.errorId,
              displayError,
              "strata-textarea__error",
            )
          : nothing
      }
    </div>`;
  }
}
