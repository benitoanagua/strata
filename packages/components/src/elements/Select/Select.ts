import { html, css, nothing, render } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { emitValueEvent } from "../../events.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { positionAnchoredPanel } from "../../utils/anchored-panel.js";
import {
  disposeFloating,
  floatingLayer,
  floatingLayerHost,
  floatingLayerRoot,
} from "../../utils/floating-layer.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
} from "../../utils/formAssociated.js";

export interface StrataSelectOption {
  value: string;
  label?: string;
  disabled?: boolean;
  /** Optional group label, mirroring `<optgroup label>`. */
  group?: string;
}

type NormalizedOption = {
  value: string;
  label: string;
  disabled?: boolean;
  /** Label of the `<optgroup>` this option belongs to, if any. */
  group?: string;
};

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

@customElement("strata-select")
export class StrataSelect extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      .strata-select-wrapper {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
      }
      .strata-select__label {
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      /* Visually hidden but still part of the accessibility tree: compact
         compositions (e.g. filter bars) keep the accessible name without a
         label row that would break control alignment. */
      .strata-select__label--hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      /* ARIA mirrors: the listbox renders in the body-level floating layer,
         outside this shadow tree, and ARIA IDREFs cannot cross that
         boundary. Visually-hidden clones keep aria-activedescendant and
         aria-labelledby resolvable inside each tree. */
      .strata-select__mirror {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .strata-select {
        position: relative;
      }
      .strata-select__trigger {
        position: relative;
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        min-width: 0;
        min-height: var(--strata-control-height-medium);
        padding: 9px 12px;
        border: var(--strata-border-small) solid
          var(--strata-color-border-strong);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        text-align: start;
      }
      .strata-select__trigger:hover:not(:disabled) {
        background: var(--strata-color-surface-hover);
      }
      /* Focus matches the shared field contract used by strata-text-field and
         strata-search-field: focus-ring border plus the same tinted outline. */
      .strata-select__trigger:focus-visible {
        border-color: var(--strata-color-focus-ring);
        outline: 2px solid
          color-mix(in srgb, var(--strata-color-focus-ring) 25%, transparent);
        outline-offset: 1px;
        transition:
          border-color var(--strata-motion-normal) var(--strata-ease-standard),
          outline-color var(--strata-motion-normal) var(--strata-ease-standard);
      }
      .strata-select__trigger:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .strata-select__trigger[aria-invalid="true"] {
        border-color: var(--strata-color-status-error);
      }
      .strata-select__value {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /* A select with no visible text collapses to a lone chevron: hide the
         empty value span and center the glyph on both axes. */
      .strata-select__value--empty {
        display: none;
      }
      .strata-select__trigger[data-empty="true"] {
        justify-content: center;
      }
      .strata-select__trigger iconify-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        font-size: 16px;
        line-height: 1;
        color: var(--strata-color-text-secondary);
        pointer-events: none;
        transition: transform var(--strata-motion-fast)
          var(--strata-ease-standard);
      }
      .strata-select[data-open="true"] .strata-select__trigger iconify-icon {
        transform: rotate(180deg);
      }
      /* The popup sizes to its longest option (max-content) so labels are
         never clipped; min-width is set to the trigger width on open and
         max-width keeps it inside the viewport. */
      .strata-select__popup {
        position: fixed;
        z-index: var(--strata-z-popover);
        top: 0;
        left: 0;
        /* The popup lives in the body-level floating layer, whose host is
           click-through; the panel itself must receive pointer events. */
        pointer-events: auto;
        box-sizing: border-box;
        width: max-content;
        max-width: calc(100vw - 16px);
        max-height: min(320px, 50vh);
        overflow-y: auto;
        padding: 4px;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
        box-shadow: var(--strata-shadow-popover);
      }
      .strata-select__popup[hidden] {
        display: none;
      }
      .strata-select__option {
        display: flex;
        box-sizing: border-box;
        align-items: center;
        gap: 8px;
        width: 100%;
        min-height: 36px;
        padding: 8px 10px;
        border: 0;
        border-radius: var(--strata-radius-small);
        background: transparent;
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        text-align: start;
        cursor: pointer;
      }
      .strata-select__option:hover:not([aria-disabled="true"]) {
        background: var(--strata-color-surface-hover);
      }
      .strata-select__option[data-active="true"] {
        background: var(--strata-color-surface-subtle);
      }
      .strata-select__option[aria-disabled="true"] {
        color: var(--strata-color-text-disabled);
        cursor: not-allowed;
      }
      .strata-select__option[aria-selected="true"] {
        background: var(--strata-color-surface-selected);
        font-weight: 600;
      }
      .strata-select__option-label {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .strata-select__value--placeholder {
        color: var(--strata-color-text-secondary);
      }
      .strata-select__group-label {
        padding: 6px 10px 2px;
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property() label = "";
  /** Keep the label in the accessibility tree without rendering a visible
     label row (compact single-line compositions such as filter bars). */
  @property({ type: Boolean, attribute: "hide-label" }) hideLabel = false;
  @property() value = "";
  @property({ type: String, reflect: true }) name = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ attribute: "error-message" }) errorMessage = "";
  /** Ghost text shown while the control has no value. Setting it opts the
     select into an explicit empty state: `value=""` stays unset (and can
     fail `required`) instead of falling back to the first option. */
  @property({ type: String }) placeholder = "";
  /**
   * Options as strings or { value, label, disabled } objects. Native <option>
   * children are supported too and are mirrored into the option list.
   */
  @property({ attribute: "options", converter: jsonConverter })
  options: Array<string | StrataSelectOption> | string = [];

  @state() private open = false;
  @state() private activeIndex = -1;

  @query(".strata-select__trigger") private triggerEl?: HTMLButtonElement;

  private readonly errorId = createUniqueId("strata-select-error");
  private readonly listboxId = createUniqueId("strata-select-listbox");
  private readonly labelId = createUniqueId("strata-select-label");
  private readonly valueId = createUniqueId("strata-select-value");
  private slotOptions: NormalizedOption[] = [];
  private optionObserver?: MutationObserver;
  private outsideListener: ((event: Event) => void) | null = null;
  private typeaheadBuffer = "";
  private typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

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
    this.outsideListener = (event: Event) => {
      if (!this.open) return;
      const path = event.composedPath();
      const layerHost = floatingLayerHost(this);
      if (!path.includes(this) && !(layerHost && path.includes(layerHost)))
        this.closePicker();
    };
    document.addEventListener("pointerdown", this.outsideListener, true);
    // The listbox renders in a body-level floating layer so ancestor
    // overflow/transform boxes (panels, modals, the catalog Playground)
    // cannot clip or trap it; it stays mounted while the component lives.
    floatingLayer(this, selectLayerCss());
    this.syncFormState();
  }

  override disconnectedCallback() {
    this.optionObserver?.disconnect();
    this.optionObserver = undefined;
    if (this.outsideListener) {
      document.removeEventListener("pointerdown", this.outsideListener, true);
      this.outsideListener = null;
    }
    if (this.typeaheadTimer !== undefined) {
      clearTimeout(this.typeaheadTimer);
      this.typeaheadTimer = undefined;
    }
    this.typeaheadBuffer = "";
    disposeFloating(this);
    if (typeof window !== "undefined") {
      window.removeEventListener("scroll", this.boundReposition, true);
      window.removeEventListener("resize", this.boundReposition);
    }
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
    this.closePicker();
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
    // `<optgroup>` contributes its label to every child option and its own
    // `disabled` flag is inherited by them, matching native <select>.
    // Only direct children count: native <select> accepts <option> and
    // <optgroup> as direct children, and options nested inside an optgroup
    // must not be picked up a second time as top-level entries.
    this.slotOptions = Array.from(this.children).flatMap((node) => {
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
      if (node.tagName === "OPTION") {
        const option = node as HTMLOptionElement;
        return [
          {
            value: option.value,
            label: option.textContent?.trim() || option.value,
            disabled: option.disabled,
          },
        ];
      }
      return [];
    });
    this.syncFormState();
    this.requestUpdate();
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
            group:
              typeof option.group === "string" && option.group
                ? option.group
                : undefined,
          },
        ];
      }
      return [];
    });
    return normalized.length ? normalized : this.slotOptions;
  }

  private resolveEffectiveValue(options = this.normalizedOptions()): string {
    if (this.value) return this.value;
    // An explicit placeholder opts into the empty state: the control stays
    // unset (form value "", `required` reports valueMissing) instead of
    // silently adopting the first option like a native <select>.
    if (this.placeholder) return "";
    const first = options.find((opt) => !opt.disabled);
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
      this.triggerEl,
    );
  }

  private enabledIndices(options: NormalizedOption[]): number[] {
    return options.flatMap((opt, index) => (opt.disabled ? [] : [index]));
  }

  private openPicker() {
    if (this.isDisabled || this.open) return;
    const options = this.normalizedOptions();
    const effective = this.resolveEffectiveValue(options);
    const selected = options.findIndex((opt) => opt.value === effective);
    this.activeIndex =
      selected >= 0 ? selected : (this.enabledIndices(options)[0] ?? -1);
    this.open = true;
    if (typeof window !== "undefined") {
      window.addEventListener("scroll", this.boundReposition, true);
      window.addEventListener("resize", this.boundReposition);
    }
    this.reposition();
  }

  private closePicker() {
    if (!this.open) return;
    this.open = false;
    this.activeIndex = -1;
    if (typeof window !== "undefined") {
      window.removeEventListener("scroll", this.boundReposition, true);
      window.removeEventListener("resize", this.boundReposition);
    }
  }

  private boundReposition = () => this.reposition();

  /**
   * The popup uses `position: fixed` so ancestor `overflow` containers
   * cannot clip it; it tracks the trigger's viewport rect and flips above
   * the trigger when there is not enough room below.
   */
  private reposition() {
    const trigger = this.triggerEl;
    const popup = floatingLayerRoot(this)?.querySelector<HTMLElement>(
      ".strata-select__popup",
    );
    if (!this.open || !trigger || !popup || typeof window === "undefined")
      return;
    const rect = trigger.getBoundingClientRect();
    // Never narrower than the trigger, never wider than the viewport margins
    // allow; the popup's own max-content width does the rest.
    popup.style.minWidth = `${rect.width}px`;
    positionAnchoredPanel(rect, popup, {
      gap: 4,
      align: "start",
      fallbackHeight: Math.min(320, window.innerHeight * 0.5),
    });
  }

  private togglePicker() {
    if (this.isDisabled) return;
    if (this.open) {
      this.closePicker();
    } else {
      this.openPicker();
    }
  }

  private moveActive(step: number) {
    const options = this.normalizedOptions();
    const enabled = this.enabledIndices(options);
    if (!enabled.length) return;
    const current = enabled.indexOf(this.activeIndex);
    const next =
      current === -1
        ? step > 0
          ? enabled[0]
          : enabled[enabled.length - 1]
        : enabled[(current + step + enabled.length) % enabled.length];
    this.activeIndex = next;
  }

  private moveActiveTo(edge: "first" | "last") {
    const enabled = this.enabledIndices(this.normalizedOptions());
    if (!enabled.length) return;
    this.activeIndex =
      edge === "first" ? enabled[0] : enabled[enabled.length - 1];
  }

  /** PageUp/PageDown jump a page of enabled options (clamped, no wrap). */
  private moveActiveByPage(step: number) {
    const enabled = this.enabledIndices(this.normalizedOptions());
    if (!enabled.length) return;
    const position = enabled.indexOf(this.activeIndex);
    const next =
      position === -1
        ? step > 0
          ? 0
          : enabled.length - 1
        : Math.max(0, Math.min(enabled.length - 1, position + step));
    this.activeIndex = enabled[next];
  }

  /** Case- and accent-insensitive form used by type-ahead matching. */
  private static foldText(text: string): string {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  }

  /**
   * Type-ahead: printable characters accumulate in a 400 ms buffer and jump
   * to the next enabled option whose label starts with the buffer, wrapping
   * around. Matching ignores case and diacritics.
   */
  private typeaheadJump(key: string) {
    const options = this.normalizedOptions();
    const enabled = this.enabledIndices(options);
    if (!enabled.length) return;
    this.typeaheadBuffer += StrataSelect.foldText(key);
    if (this.typeaheadTimer !== undefined) clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = setTimeout(() => {
      this.typeaheadBuffer = "";
      this.typeaheadTimer = undefined;
    }, 400);
    const position = enabled.indexOf(this.activeIndex);
    const start = position === -1 ? 0 : (position + 1) % enabled.length;
    for (let i = 0; i < enabled.length; i++) {
      const index = enabled[(start + i) % enabled.length];
      if (
        StrataSelect.foldText(options[index].label).startsWith(
          this.typeaheadBuffer,
        )
      ) {
        this.activeIndex = index;
        return;
      }
    }
  }

  private isTypeaheadKey(event: KeyboardEvent): boolean {
    return (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    );
  }

  private commitActive() {
    const option = this.normalizedOptions()[this.activeIndex];
    if (!option || option.disabled || this.isDisabled) return;
    this.selectOption(option);
  }

  private selectOption(option: NormalizedOption) {
    if (this.isDisabled || option.disabled) return;
    this.value = option.value;
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
    this.closePicker();
    this.triggerEl?.focus();
  }

  private handleTriggerClick() {
    this.togglePicker();
  }

  private handleTriggerKeydown(event: KeyboardEvent) {
    if (this.isDisabled) return;
    if (!this.open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        // preventDefault stops the button's native click activation, so the
        // picker does not open twice.
        event.preventDefault();
        this.openPicker();
        return;
      }
      // Type-ahead on the closed trigger opens the listbox and jumps.
      if (this.isTypeaheadKey(event)) {
        event.preventDefault();
        this.openPicker();
        this.typeaheadJump(event.key);
      }
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        this.moveActive(-1);
        break;
      case "Home":
        event.preventDefault();
        this.moveActiveTo("first");
        break;
      case "End":
        event.preventDefault();
        this.moveActiveTo("last");
        break;
      case "PageDown":
        event.preventDefault();
        this.moveActiveByPage(10);
        break;
      case "PageUp":
        event.preventDefault();
        this.moveActiveByPage(-10);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        this.commitActive();
        break;
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        this.closePicker();
        break;
      case "Tab":
        this.closePicker();
        break;
      default:
        if (this.isTypeaheadKey(event)) {
          event.preventDefault();
          this.typeaheadJump(event.key);
        }
        break;
    }
  }

  private handlePopupKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && this.open) {
      event.preventDefault();
      event.stopPropagation();
      this.closePicker();
      this.triggerEl?.focus();
    }
  }

  private handleOptionClick(index: number) {
    const option = this.normalizedOptions()[index];
    if (option) this.selectOption(option);
  }

  private handleOptionHover(index: number) {
    const option = this.normalizedOptions()[index];
    if (option && !option.disabled && index !== this.activeIndex) {
      this.activeIndex = index;
    }
  }

  protected override willUpdate() {
    this.syncFormState();
  }

  protected override updated() {
    this.renderPopup();
    if (this.open) this.reposition();
  }

  /** The listbox lives in the floating layer, not the shadow root. */
  private renderPopup() {
    const root = floatingLayerRoot(this);
    if (!root) return;
    render(this.popupTemplate(), root);
    if (!this.open) return;
    const active = root.querySelector<HTMLElement>(
      '.strata-select__option[data-active="true"]',
    );
    active?.scrollIntoView?.({ block: "nearest" });
  }

  private popupTemplate() {
    const options = this.normalizedOptions();
    const effective = this.resolveEffectiveValue(options);
    // The listbox's aria-labelledby must resolve inside the floating layer's
    // tree: mirror the accessible name (field label, else displayed value)
    // with the same id the shadow tree uses.
    const nameId = this.label ? this.labelId : this.valueId;
    const selected = options.find((opt) => opt.value === effective);
    const nameText =
      this.label ||
      selected?.label ||
      this.value ||
      this.placeholder ||
      this.t("control.select");
    // Interleave non-interactive group headers so <optgroup> labels stay
    // visible without becoming focusable/ selectable rows.
    const rows: Array<
      | { kind: "group"; label: string }
      | { kind: "option"; option: NormalizedOption; index: number }
    > = [];
    let lastGroup: string | undefined;
    options.forEach((option, index) => {
      if (option.group && option.group !== lastGroup) {
        rows.push({ kind: "group", label: option.group });
        lastGroup = option.group;
      }
      rows.push({ kind: "option", option, index });
    });
    return html`
      ${
        this.open
          ? html`<span class="strata-select__mirror" id=${nameId}
              >${nameText}</span
            >`
          : nothing
      }
      <div
        class="strata-select__popup"
        role="listbox"
        id=${this.listboxId}
        aria-labelledby=${this.label ? this.labelId : this.valueId}
        ?hidden=${!this.open}
        @keydown=${this.handlePopupKeydown}
      >
        ${rows.map((row) =>
          row.kind === "group"
            ? html`<div class="strata-select__group-label" role="presentation">
                ${row.label}
              </div>`
            : html`
                <div
                  class="strata-select__option"
                  role="option"
                  id=${`${this.listboxId}-opt-${row.index}`}
                  aria-selected=${
                    row.option.value === effective ? "true" : "false"
                  }
                  aria-disabled=${row.option.disabled ? "true" : nothing}
                  data-active=${
                    row.index === this.activeIndex ? "true" : nothing
                  }
                  @click=${() => this.handleOptionClick(row.index)}
                  @pointermove=${() => this.handleOptionHover(row.index)}
                >
                  <span class="strata-select__option-label"
                    >${row.option.label}</span
                  >
                </div>
              `,
        )}
      </div>
    `;
  }

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);
    const options = this.normalizedOptions();
    const effective = this.resolveEffectiveValue(options);
    const selected = options.find((opt) => opt.value === effective);
    const displayLabel = selected?.label ?? this.value;
    const showPlaceholder = !displayLabel && Boolean(this.placeholder);
    const shownLabel =
      displayLabel || (showPlaceholder ? this.placeholder : "");
    const hasText = Boolean(shownLabel);
    const activeDescendant =
      this.open && this.activeIndex >= 0
        ? `${this.listboxId}-opt-${this.activeIndex}`
        : nothing;

    return html`<div class="strata-select-wrapper">
      ${
        this.label
          ? html`<span
              class="strata-select__label${
                this.hideLabel ? " strata-select__label--hidden" : ""
              }"
              id=${this.labelId}
              >${this.label}</span
            >`
          : nothing
      }
      <div class="strata-select" data-open=${this.open ? "true" : nothing}>
        <button
          type="button"
          class="strata-select__trigger"
          data-empty=${hasText ? nothing : "true"}
          ?disabled=${this.isDisabled}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls=${this.listboxId}
          aria-activedescendant=${activeDescendant}
          aria-labelledby=${
            this.label ? `${this.labelId} ${this.valueId}` : this.valueId
          }
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          @click=${this.handleTriggerClick}
          @keydown=${this.handleTriggerKeydown}
        >
          <span
            class="strata-select__value${hasText ? "" : " strata-select__value--empty"}${
              showPlaceholder ? " strata-select__value--placeholder" : ""
            }"
            id=${this.valueId}
            >${shownLabel}</span
          >
          <iconify-icon
            class="strata-select__icon"
            icon="carbon:chevron-down"
            aria-hidden="true"
          ></iconify-icon>
        </button>
      </div>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
      ${
        // Mirror of the listbox id for aria-controls: the real listbox lives
        // in the body-level floating layer, outside this shadow tree, so the
        // IDREF would not resolve without an in-tree element carrying it.
        this.open
          ? html`<span
              class="strata-select__mirror"
              id=${this.listboxId}
              aria-hidden="true"
            ></span>`
          : nothing
      }
      ${
        // Mirror of the active option for aria-activedescendant: IDREFs
        // cannot reach the floating layer, so the trigger's tree gets a
        // single visually-hidden clone with the same id and label text.
        this.open && this.activeIndex >= 0
          ? html`<span
              class="strata-select__mirror"
              id=${`${this.listboxId}-opt-${this.activeIndex}`}
              >${options[this.activeIndex]?.label ?? ""}</span
            >`
          : nothing
      }
    </div>`;
  }
}

/**
 * Stylesheet adopted by the body's floating layer. Only the component's own
 * css block is shared document-wide — `strataComponentStyles` carries global
 * resets (`*`, `button`, …) that must never leak out of the shadow root.
 */
function selectLayerCss(): string {
  return (StrataSelect.styles as unknown as Array<{ cssText?: string }>)
    .filter((style) => (style as unknown) !== strataComponentStyles)
    .map((style) => style.cssText ?? "")
    .join("\n");
}
