import { html, nothing, css, render, HTMLTemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  submitFormOnEnter,
} from "../../utils/formAssociated.js";
import { positionPanel } from "../../utils/position.js";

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
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      // Una lista con pipe/nuevas líneas no es JSON válido; la dejamos como
      // cadena para que normalizedOptions la parta en opciones.
      return value;
    }
  },
  toAttribute(value: unknown): string {
    return JSON.stringify(value ?? []);
  },
};

type FlatOption = {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
};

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
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      .strata-select__field-label {
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
        display: block;
        margin-bottom: var(--strata-space-1);
      }
      .strata-select {
        position: relative;
        display: inline-flex;
        width: 100%;
        min-width: 0;
      }
      .strata-select__trigger {
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-width: 0;
        min-height: var(--strata-control-height-medium);
        padding: 9px 36px 9px 12px;
        gap: 8px;
        border: var(--strata-border-medium) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        cursor: pointer;
        text-align: left;
      }
      .strata-select__trigger:hover {
        border-color: var(--strata-color-focus-ring);
      }
      .strata-select__trigger:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-select__trigger[data-disabled="true"] {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .strata-select__trigger[data-invalid="true"] {
        border-color: var(--strata-color-status-error);
      }
      .strata-select__value {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .strata-select__placeholder {
        color: var(--strata-color-text-secondary);
      }
      .strata-select__chevron {
        flex: 0 0 auto;
        width: 18px;
        height: 18px;
        font-size: 18px;
        color: var(--strata-color-text-secondary);
        pointer-events: none;
      }
      .strata-listbox {
        position: fixed;
        z-index: 100;
        min-width: max-content;
        max-height: 260px;
        overflow-y: auto;
        border: var(--strata-border-medium) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
        box-shadow: var(--strata-shadow-popover);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        display: flex;
        flex-direction: column;
      }
      .strata-listbox[hidden] {
        display: none;
      }
      .strata-listbox__group-label {
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
        padding: 6px 12px;
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
      }
      .strata-listbox__option {
        display: flex;
        align-items: center;
        width: 100%;
        min-width: 0;
        padding: 8px 12px;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
        text-align: left;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .strata-listbox__option:not(:disabled):hover {
        background: var(--strata-color-surface-hover);
      }
      .strata-listbox__option:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .strata-listbox__option[aria-selected="true"] {
        background: var(--strata-color-action-primary);
        color: var(--strata-color-surface-page);
        font-weight: 700;
      }
      .strata-listbox__option[data-active="true"] {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: -2px;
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
  /** Placeholder shown when nothing is selected. */
  @property({ type: String }) placeholder = "";
  @property({ attribute: "options", converter: jsonConverter })
  options: Array<string | StrataSelectOption> | string = [];

  @query("button") private triggerEl?: HTMLButtonElement;

  private readonly errorId = createUniqueId("strata-select-error");
  private readonly listboxId = createUniqueId("strata-select-listbox");

  private slotOptions: FlatOption[] = [];
  private optionObserver?: MutationObserver;
  private typeaheadBuffer = "";
  private typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

  @state() private open = false;
  @state() private activeIndex = -1;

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
    document.addEventListener("pointerdown", this.handleOutside, true);
    document.addEventListener("keydown", this.handleDocumentKeydown, true);
  }

  disconnectedCallback() {
    this.removeListbox();
    document.removeEventListener("pointerdown", this.handleOutside, true);
    document.removeEventListener("keydown", this.handleDocumentKeydown, true);
    this.optionObserver?.disconnect();
    this.optionObserver = undefined;
    super.disconnectedCallback();
  }

  private handleDocumentKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && this.open) {
      event.preventDefault();
      event.stopPropagation();
      this.closeListbox();
    }
  };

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

  protected override willUpdate() {
    this.syncFormState();
  }

  protected override firstUpdated() {
    this.syncFormState();
  }

  private get isDisabled(): boolean {
    return this.disabled || this.formCtrl.formDisabled;
  }

  private syncSlottedOptions() {
    this.slotOptions = Array.from(
      this.querySelectorAll("option, optgroup"),
    ).flatMap((node) => {
      if (node.tagName === "OPTGROUP") {
        const group = node as HTMLOptGroupElement;
        const label = group.getAttribute("label") || "";
        return Array.from(group.querySelectorAll("option")).map((option) => ({
          value: option.value,
          label: option.textContent?.trim() || option.value,
          disabled: option.disabled || group.disabled,
          group: label,
        }));
      }
      const option = node as HTMLOptionElement;
      return [
        {
          value: option.value,
          label: option.textContent?.trim() || option.value,
          disabled: option.disabled,
        },
      ];
    });
    this.syncFormState();
    this.requestUpdate();
  }

  private normalizedOptions(): FlatOption[] {
    const items: unknown = this.options;
    const fromProp =
      typeof items === "string"
        ? items
            .split(/[|\n]/)
            .map((item) => item.trim())
            .filter(Boolean)
            .map((item) => ({ value: item, label: item }))
        : Array.isArray(items)
          ? (items
              .map((item) => {
                if (typeof item === "string") {
                  return { value: item, label: item };
                }
                if (
                  item &&
                  typeof item === "object" &&
                  typeof (item as StrataSelectOption).value === "string"
                ) {
                  const option = item as StrataSelectOption;
                  return {
                    value: option.value,
                    label: option.label ?? option.value,
                    disabled: option.disabled,
                  };
                }
                return null;
              })
              .filter(Boolean) as FlatOption[])
          : [];
    return fromProp.length ? fromProp : this.slotOptions;
  }

  private get enabledOptions(): FlatOption[] {
    return this.normalizedOptions().filter((o) => !o.disabled);
  }

  private get selectedOption(): FlatOption | undefined {
    return this.normalizedOptions().find((o) => o.value === this.value);
  }

  private get selectedLabel(): string {
    return this.selectedOption?.label ?? "";
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    const effective = this.value;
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
      this.triggerEl ?? null,
    );
  }

  private setValue(value: string) {
    if (this.isDisabled) return;
    this.value = value;
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
  }

  private openListbox() {
    if (this.isDisabled) return;
    this.open = true;
    this.activeIndex = this.enabledOptions.findIndex(
      (o) => o.value === this.value,
    );
    if (this.activeIndex === -1) this.activeIndex = 0;
  }

  private closeListbox(focusTrigger = true) {
    this.open = false;
    this.activeIndex = -1;
    if (focusTrigger) this.triggerEl?.focus();
  }

  private handleTriggerClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    this.open ? this.closeListbox() : this.openListbox();
  };

  private handleTriggerKeydown = (event: KeyboardEvent) => {
    if (this.isDisabled) return;
    submitFormOnEnter(event, this.form);
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.openListbox();
      return;
    }
    if (event.key === "Escape" && this.open) {
      event.preventDefault();
      this.closeListbox();
    }
    // Typeahead on the closed trigger: printable chars jump to options.
    if (!this.open && event.key.length === 1 && !event.ctrlKey) {
      event.preventDefault();
      this.typeaheadJump(event.key);
    }
  };

  private handleListboxKeydown = (event: KeyboardEvent) => {
    if (!this.open) return;
    const enabled = this.enabledOptions;
    if (!enabled.length) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.activeIndex = Math.min(this.activeIndex + 1, enabled.length - 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        this.activeIndex = Math.max(this.activeIndex - 1, 0);
        break;
      case "Home":
        event.preventDefault();
        this.activeIndex = 0;
        break;
      case "End":
        event.preventDefault();
        this.activeIndex = enabled.length - 1;
        break;
      case "PageUp":
        event.preventDefault();
        this.activeIndex = Math.max(this.activeIndex - 5, 0);
        break;
      case "PageDown":
        event.preventDefault();
        this.activeIndex = Math.min(this.activeIndex + 5, enabled.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        this.pick(this.activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        this.closeListbox();
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey) {
          event.preventDefault();
          this.typeaheadJump(event.key);
        }
        break;
    }
  };

  private typeaheadJump(key: string) {
    const enabled = this.enabledOptions;
    if (!enabled.length) return;
    this.typeaheadBuffer += key.toLowerCase();
    clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = setTimeout(() => {
      this.typeaheadBuffer = "";
    }, 400);
    const start = (this.activeIndex + 1) % enabled.length;
    for (let i = 0; i < enabled.length; i++) {
      const opt = enabled[(start + i) % enabled.length];
      if (opt.label.toLowerCase().startsWith(this.typeaheadBuffer)) {
        this.activeIndex = enabled.indexOf(opt);
        return;
      }
    }
  }

  private pick(index: number) {
    const enabled = this.enabledOptions;
    const opt = enabled[index];
    if (!opt) return;
    this.setValue(opt.value);
    this.closeListbox();
  }

  private renderListboxOption(
    opt: FlatOption,
    index: number,
  ): HTMLTemplateResult {
    const active = this.open && this.activeIndex === index;
    return html`<button
      role="option"
      class="strata-listbox__option"
      data-active=${active ? "true" : nothing}
      aria-selected=${opt.value === this.value ? "true" : "false"}
      ?disabled=${opt.disabled}
      @click=${() => this.pick(index)}
    >
      ${opt.group ? html`<span class="strata-listbox__group-label">${opt.group}</span>` : nothing}
      <span class="strata-listbox__label">${opt.label}</span>
      ${
        opt.value === this.value
          ? html`<iconify-icon
              icon="carbon:checkmark"
              aria-hidden="true"
              class="strata-listbox__check"
            ></iconify-icon>`
          : nothing
      }
    </button>`;
  }

  private renderListbox(): HTMLTemplateResult {
    const enabled = this.enabledOptions;
    return html`<div
      role="listbox"
      id=${this.listboxId}
      class="strata-listbox"
      aria-label=${this.label || this.t("control.list")}
      @keydown=${this.handleListboxKeydown}
      @click=${(event: Event) => event.stopPropagation()}
    >
      ${enabled.map((opt, index) => this.renderListboxOption(opt, index))}
    </div>`;
  }

  private renderPopup() {
    this.removeListbox();
    const anchor = this.triggerEl;
    if (!anchor) return;

    const panel = document.createElement("div");
    panel.id = this.listboxId;
    document.body.appendChild(panel);

    render(this.renderListbox(), panel);

    this.positionListbox(panel, anchor);
    window.addEventListener("resize", () =>
      this.positionListbox(panel, anchor),
    );
    window.addEventListener(
      "scroll",
      () => this.positionListbox(panel, anchor),
      true,
    );
  }

  private removeListbox() {
    const existing = document.getElementById(this.listboxId);
    if (existing) existing.remove();
  }

  private positionListbox(panel: HTMLElement, anchor: HTMLElement) {
    const { left, top } = positionPanel({ trigger: anchor, panel });
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
    // Match trigger width when there is room.
    const width = Math.max(anchor.getBoundingClientRect().width, 220);
    panel.style.minWidth = `${width}px`;
  }

  protected override updated(changed: Map<string, unknown>) {
    if (changed.has("open")) {
      if (this.open) {
        this.renderPopup();
      } else {
        this.removeListbox();
      }
    }
    if (this.open && changed.has("activeIndex")) {
      const panel = document.getElementById(this.listboxId);
      if (panel) render(this.renderListbox(), panel);
    }
  }

  private handleOutside = (event: Event) => {
    if (!this.open) return;
    const path = event.composedPath();
    if (!this.triggerEl || !path.includes(this.triggerEl)) this.closeListbox();
  };

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    const triggerText = this.value
      ? this.selectedLabel
      : this.placeholder || this.t("control.select");

    return html`<div class="strata-select-wrapper">
      <div class="strata-select" data-invalid=${isInvalid ? "true" : nothing}>
        ${
          this.label
            ? html`<span class="strata-select__field-label"
                >${this.label}</span
              >`
            : nothing
        }
        <button
          type="button"
          class="strata-select__trigger"
          data-disabled=${this.isDisabled ? "true" : nothing}
          data-invalid=${isInvalid ? "true" : nothing}
          aria-haspopup="listbox"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls=${this.open ? this.listboxId : nothing}
          aria-label=${triggerText}
          title=${triggerText}
          ?disabled=${this.isDisabled}
          @click=${this.handleTriggerClick}
          @keydown=${this.handleTriggerKeydown}
        >
          <span
            class="strata-select__value ${!this.value ? "strata-select__placeholder" : nothing}"
          >
            ${triggerText}
          </span>
          <iconify-icon
            class="strata-select__chevron"
            icon="carbon:chevron-down"
            aria-hidden="true"
          ></iconify-icon>
        </button>
      </div>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
