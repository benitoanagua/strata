import { html, css, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { emitValueEvent } from "../../events.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
} from "../../utils/formAssociated.js";

export interface StrataSelectOption {
  value: string;
  label?: string;
  disabled?: boolean;
}

const jsonConverter = {
  fromAttribute(value: string | null): unknown {
    if (!value) return [];
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },
  toAttribute(value: unknown): string {
    return JSON.stringify(value ?? []);
  },
};

type NormalizedOption = { value: string; label: string; disabled?: boolean };

// Kept as a standalone template (not nested in the select markup) so option
// labels render without template whitespace inside <option> text.
const renderOption = ({ value, label, disabled }: NormalizedOption) =>
  html`<option value=${value} ?disabled=${disabled}>${label}</option>`;

@customElement("strata-select")
export class StrataSelect extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      .strata-select-wrapper {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
      }
      label {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      .strata-select-wrapper {
        position: relative;
      }
      .strata-select-wrapper iconify-icon {
        position: absolute;
        right: 12px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--strata-color-text-secondary);
        pointer-events: none;
      }
      select {
        width: 100%;
        min-width: 0;
        min-height: 44px;
        padding: 9px 36px 9px 12px;
        appearance: none;
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
      }
      select:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      select:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      select[aria-invalid="true"] {
        border-color: var(--strata-color-status-error);
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property() label = "";
  @property() value = "";
  @property({ type: String, reflect: true }) name = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ attribute: "error-message" }) errorMessage = "";
  /**
   * Options as strings or { value, label, disabled } objects. Native <option>
   * children are supported too and are mirrored into the internal select.
   */
  @property({ attribute: "options", converter: jsonConverter })
  options: Array<string | StrataSelectOption> | string = [];

  @query("select") private selectEl?: HTMLSelectElement;

  private readonly errorId = createUniqueId("strata-select-error");
  private slotOptions: NormalizedOption[] = [];
  private optionObserver?: MutationObserver;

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
    this.syncSlottedOptions();
    this.optionObserver = new MutationObserver(() => this.syncSlottedOptions());
    this.optionObserver.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    });
    this.syncFormState();
  }

  override disconnectedCallback() {
    this.optionObserver?.disconnect();
    this.optionObserver = undefined;
    super.disconnectedCallback();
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

  private syncSlottedOptions() {
    this.slotOptions = Array.from(this.querySelectorAll("option")).map(
      (option) => ({
        value: option.value,
        label: option.textContent?.trim() || option.value,
        disabled: option.disabled,
      }),
    );
    this.syncFormState();
    this.requestUpdate();
  }

  private resolveEffectiveValue(): string {
    if (this.value) return this.value;
    if (this.selectEl) return this.selectEl.value;
    const first = this.normalizedOptions().find((opt) => !opt.disabled);
    return first ? first.value : "";
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    const effective = this.resolveEffectiveValue();
    this.formCtrl.setValue(disabled ? null : effective);
    const missing = Boolean(this.required && !effective);
    this.formCtrl.syncValidity(
      disabled,
      missing
        ? {
            flags: { valueMissing: true },
            message: this.t("validation.selectItem"),
          }
        : { flags: {}, message: "" },
      this.selectEl,
    );
  }

  private handleInput(event: Event) {
    if (this.isDisabled) return;
    this.value = (event.target as HTMLSelectElement).value;
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
  }

  private handleChange() {
    if (!this.isDisabled) {
      this.syncFormState();
      emitValueEvent(this, "strata-change", this.value);
    }
  }

  protected override willUpdate() {
    this.syncFormState();
  }

  protected override updated() {
    // `.value` is bound before the option list commits, so re-assert it once
    // the options exist; otherwise the select falls back to the first option.
    const select = this.renderRoot.querySelector("select");
    if (!select) return;
    if (this.value) {
      if (select.value !== this.value) select.value = this.value;
    } else if (select.selectedIndex === -1) {
      select.selectedIndex = 0;
    }
    this.syncFormState();
  }

  private normalizedOptions(): NormalizedOption[] {
    const items: unknown = this.options;
    // The catalog exposes `options` as a pipe/newline-delimited list control,
    // so a plain string is accepted as shorthand for string options.
    const list =
      typeof items === "string"
        ? items
            .split(/[|\n]/)
            .map((item) => item.trim())
            .filter(Boolean)
        : Array.isArray(items)
          ? items
          : [];
    const normalized = list.flatMap((item) => {
      if (typeof item === "string") {
        return [{ value: item, label: item }];
      }
      if (
        item &&
        typeof item === "object" &&
        typeof (item as StrataSelectOption).value === "string"
      ) {
        const option = item as StrataSelectOption;
        return [
          {
            value: option.value,
            label: option.label ?? option.value,
            disabled: option.disabled,
          },
        ];
      }
      return [];
    });
    return normalized.length ? normalized : this.slotOptions;
  }

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<div class="strata-select-wrapper">
      <label>
        ${this.label}
        <select
          name=${this.name || nothing}
          .value=${this.value}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          @input=${this.handleInput}
          @change=${this.handleChange}
        >
          ${this.normalizedOptions().map(renderOption)}
        </select>
        <iconify-icon
          icon="carbon:chevron-down"
          aria-hidden="true"
        ></iconify-icon>
      </label>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
