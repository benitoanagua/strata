import { html, css, nothing, render } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import { positionAnchoredPanel } from "../../utils/anchored-panel.js";
import {
  disposeFloating,
  floatingLayer,
  floatingLayerOwnsEvent,
  floatingLayerRoot,
} from "../../utils/floating-layer.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  validateDateConstraints,
} from "../../utils/formAssociated.js";

type DateParts = { y: number; m: number; d: number };

const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * `new Date(y, m, d)` maps years 0–99 onto 1900–1999; `setFullYear` does not,
 * so every calendar construction goes through this helper to keep years
 * 0001–0099 intact.
 */
function makeDate(y: number, m: number, d: number): Date {
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(y, m, d);
  return date;
}

function parseYmd(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const parts = {
    y: Number(match[1]),
    m: Number(match[2]) - 1,
    d: Number(match[3]),
  };
  const check = makeDate(parts.y, parts.m, parts.d);
  if (
    check.getFullYear() !== parts.y ||
    check.getMonth() !== parts.m ||
    check.getDate() !== parts.d
  ) {
    return null;
  }
  return parts;
}

function toYmd(parts: DateParts): string {
  return `${String(parts.y).padStart(4, "0")}-${pad2(parts.m + 1)}-${pad2(
    parts.d,
  )}`;
}

function todayParts(): DateParts {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
}

function addDays(parts: DateParts, delta: number): DateParts {
  const date = makeDate(parts.y, parts.m, parts.d + delta);
  return { y: date.getFullYear(), m: date.getMonth(), d: date.getDate() };
}

function addMonths(parts: DateParts, delta: number): DateParts {
  const total = parts.m + delta;
  const y = parts.y + Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  const lastDay = makeDate(y, m + 1, 0).getDate();
  return { y, m, d: Math.min(parts.d, lastDay) };
}

@customElement("strata-date-field")
export class StrataDateField extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      .strata-field {
        position: relative;
      }
      .strata-date-field__label {
        flex: 0 0 auto;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .strata-date-field__trigger {
        display: flex;
        flex: 1;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        text-align: start;
      }
      .strata-date-field__trigger:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
        border-radius: var(--strata-radius-micro);
      }
      .strata-date-field__value {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .strata-date-field__value--placeholder {
        color: var(--strata-color-text-secondary);
      }
      .strata-date-field__trigger iconify-icon {
        flex: 0 0 auto;
        font-size: 16px;
        color: var(--strata-color-text-secondary);
      }
      .strata-date-field__popover {
        position: fixed;
        z-index: var(--strata-z-popover);
        top: 0;
        left: 0;
        /* The popover lives in the body-level floating layer, whose host is
           click-through; the panel itself must receive pointer events. */
        pointer-events: auto;
        width: min(304px, calc(100vw - 24px));
        padding: 12px;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
        box-shadow: var(--strata-shadow-popover);
        animation: strata-date-popover-in var(--strata-motion-normal)
          var(--strata-ease-enter);
      }
      .strata-date-field__popover[hidden] {
        display: none;
      }
      @keyframes strata-date-popover-in {
        from {
          opacity: 0;
          transform: translateY(-4px);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .strata-date-field__popover {
          animation: none;
        }
      }
      .strata-date-field__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        margin-bottom: 8px;
      }
      .strata-date-field__nav {
        display: inline-flex;
        gap: 2px;
      }
      .strata-date-field__nav button {
        display: inline-grid;
        place-items: center;
        width: 32px;
        height: 32px;
        padding: 0;
        border: 0;
        border-radius: var(--strata-radius-small);
        background: transparent;
        color: var(--strata-color-text-secondary);
      }
      .strata-date-field__nav button:hover {
        background: var(--strata-color-surface-hover);
        color: var(--strata-color-text-primary);
      }
      .strata-date-field__nav button:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-date-field__nav iconify-icon {
        font-size: 16px;
      }
      .strata-date-field__title {
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-primary);
      }
      .strata-date-field__weekdays {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 2px;
        margin-bottom: 4px;
      }
      .strata-date-field__weekday {
        text-align: center;
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .strata-date-field__grid {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .strata-date-field__week {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 2px;
      }
      .strata-date-field__cell {
        display: grid;
      }
      .strata-date-field__day {
        display: grid;
        place-items: center;
        width: 100%;
        height: 36px;
        padding: 0;
        border: 0;
        border-radius: var(--strata-radius-small);
        background: transparent;
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
      }
      .strata-date-field__day:hover:not([aria-disabled="true"]) {
        background: var(--strata-color-surface-hover);
      }
      .strata-date-field__day[data-focused="true"] {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: -2px;
      }
      .strata-date-field__day--outside {
        color: var(--strata-color-text-secondary);
      }
      .strata-date-field__day--today {
        font-weight: 700;
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      .strata-date-field__day--selected {
        background: var(--strata-color-surface-selected);
        font-weight: 700;
      }
      .strata-date-field__day--selected:hover {
        background: var(--strata-color-surface-selected);
      }
      .strata-date-field__day[aria-disabled="true"] {
        color: var(--strata-color-text-disabled);
        cursor: not-allowed;
      }
      .strata-date-field__footer {
        display: grid;
        gap: 8px;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--strata-color-border-subtle);
      }
      .strata-date-field__manual {
        width: 100%;
        box-sizing: border-box;
        min-height: var(--strata-control-height-small);
        padding: 6px 10px;
        border: var(--strata-border-small) solid
          var(--strata-color-border-strong);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
      }
      .strata-date-field__manual:focus-visible {
        border-color: var(--strata-color-focus-ring);
        outline: 2px solid
          color-mix(in srgb, var(--strata-color-focus-ring) 25%, transparent);
        outline-offset: 1px;
      }
      .strata-date-field__actions {
        display: flex;
        gap: 8px;
      }
      .strata-date-field__action {
        flex: 1;
        min-height: var(--strata-control-height-small);
        padding: 4px 10px;
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: transparent;
        color: var(--strata-color-text-primary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        cursor: pointer;
      }
      .strata-date-field__action:hover:not(:disabled) {
        background: var(--strata-color-surface-hover);
      }
      .strata-date-field__action:disabled {
        color: var(--strata-color-text-disabled);
        cursor: not-allowed;
      }
      .strata-date-field__manual-error {
        margin: 8px 0 0;
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-status-error);
      }
      /* ARIA mirror: the calendar renders in the body-level floating layer,
         outside this shadow tree, so aria-controls needs an in-tree element
         carrying the same id while the dialog is open. */
      .strata-date-field__mirror {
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
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: String }) value = "";
  @property({ type: String }) label = "";
  @property({ type: String, reflect: true }) name = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: String }) min = "";
  @property({ type: String }) max = "";
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";

  @state() private open = false;
  @state() private viewYear = 0;
  @state() private viewMonth = -1;
  @state() private focusParts: DateParts | null = null;
  @state() private manualText = "";
  @state() private manualError = "";

  @query(".strata-date-field__trigger")
  private triggerEl?: HTMLButtonElement;

  private readonly errorId = createUniqueId("strata-df-error");
  private readonly popoverId = createUniqueId("strata-df-calendar");
  private readonly labelId = createUniqueId("strata-df-label");
  private readonly valueId = createUniqueId("strata-df-value");
  private pendingFocusYmd: string | null = null;
  private outsideListener: ((event: Event) => void) | null = null;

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
    this.outsideListener = (event: Event) => {
      if (!this.open) return;
      const path = event.composedPath();
      if (!path.includes(this) && !floatingLayerOwnsEvent(event, this))
        this.closePicker(false);
    };
    document.addEventListener("pointerdown", this.outsideListener, true);
    // The calendar renders in a body-level floating layer so ancestor
    // overflow/transform/contain boxes cannot clip or trap it.
    floatingLayer(this, dateFieldLayerCss());
    this.syncFormState();
  }

  override disconnectedCallback() {
    if (this.outsideListener) {
      document.removeEventListener("pointerdown", this.outsideListener, true);
      this.outsideListener = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("scroll", this.boundReposition, true);
      window.removeEventListener("resize", this.boundReposition);
    }
    disposeFloating(this);
    super.disconnectedCallback();
  }

  protected override willUpdate() {
    this.syncFormState();
  }

  protected override firstUpdated() {
    this.syncFormState();
  }

  protected override updated() {
    this.renderPopup();
    if (this.open) this.reposition();
    if (this.pendingFocusYmd) {
      const day = floatingLayerRoot(this)?.querySelector<HTMLButtonElement>(
        `.strata-date-field__day[data-ymd="${this.pendingFocusYmd}"]`,
      );
      this.pendingFocusYmd = null;
      day?.focus();
    }
  }

  formDisabledCallback(disabled: boolean) {
    this.formCtrl.formDisabled = disabled;
    this.syncFormState();
    this.requestUpdate();
  }

  formResetCallback() {
    this.value = this.getAttribute("value") ?? "";
    this.formCtrl.reset();
    this.closePicker(false);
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
    // A non-empty value that is not a real ISO calendar date is bad input
    // (mirrors the native date input's badInput validity flag); range checks
    // only run on values that parse.
    const result =
      this.value && !parseYmd(this.value)
        ? {
            flags: { badInput: true },
            message: this.t("validation.invalidValue"),
          }
        : validateDateConstraints({
            value: this.value,
            required: this.required,
            min: parseYmd(this.min) ? this.min : "",
            max: parseYmd(this.max) ? this.max : "",
            lang: this.strataLang,
          });
    this.formCtrl.syncValidity(disabled, result, this.triggerEl);
  }

  // --- Calendar model -------------------------------------------------

  private get todayYmd(): string {
    return toYmd(todayParts());
  }

  private weekStartDay(): number {
    // JS convention: 0 = Sunday … 6 = Saturday.
    try {
      const locale = new Intl.Locale(this.strataLang);
      const info =
        (locale as unknown as { weekInfo?: { firstDay?: number } }).weekInfo ??
        (
          locale as unknown as {
            getWeekInfo?: () => { firstDay?: number };
          }
        ).getWeekInfo?.();
      // Unicode firstDay: 1 = Monday … 7 = Sunday.
      if (info?.firstDay) return info.firstDay % 7;
    } catch {
      // Intl.Locale.weekInfo unsupported — fall through.
    }
    return 1;
  }

  private calendarCells(): {
    parts: DateParts;
    ymd: string;
    inMonth: boolean;
  }[] {
    const lead =
      (makeDate(this.viewYear, this.viewMonth, 1).getDay() -
        this.weekStartDay() +
        7) %
      7;
    const daysInMonth = makeDate(
      this.viewYear,
      this.viewMonth + 1,
      0,
    ).getDate();
    const total = Math.ceil((lead + daysInMonth) / 7) * 7;
    const cells = [];
    for (let i = 0; i < total; i++) {
      const dayNum = i - lead + 1;
      const date = makeDate(this.viewYear, this.viewMonth, dayNum);
      cells.push({
        parts: {
          y: date.getFullYear(),
          m: date.getMonth(),
          d: date.getDate(),
        },
        ymd: "",
        inMonth: dayNum >= 1 && dayNum <= daysInMonth,
      });
    }
    return cells.map((cell) => ({ ...cell, ymd: toYmd(cell.parts) }));
  }

  private isDayUnavailable(ymd: string): boolean {
    // min/max only constrain the grid when they are themselves valid ISO
    // dates; malformed bounds are ignored rather than compared lexically.
    const min = parseYmd(this.min);
    const max = parseYmd(this.max);
    return Boolean((min && ymd < toYmd(min)) || (max && ymd > toYmd(max)));
  }

  private weekdayLabels(): string[] {
    const format = new Intl.DateTimeFormat(this.strataLang, {
      weekday: "short",
    });
    const weekStart = this.weekStartDay();
    // 2024-01-07 is a Sunday; offset by each weekday's JS day index.
    return Array.from({ length: 7 }, (_, i) => {
      const jsDay = (weekStart + i) % 7;
      return format.format(new Date(2024, 0, 7 + jsDay));
    });
  }

  private monthTitle(): string {
    return new Intl.DateTimeFormat(this.strataLang, {
      month: "long",
      year: "numeric",
    }).format(makeDate(this.viewYear, this.viewMonth, 1));
  }

  private dayLabel(parts: DateParts): string {
    return new Intl.DateTimeFormat(this.strataLang, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(makeDate(parts.y, parts.m, parts.d));
  }

  private displayValue(): string {
    const parts = parseYmd(this.value);
    if (!parts) return "";
    return new Intl.DateTimeFormat(this.strataLang, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(makeDate(parts.y, parts.m, parts.d));
  }

  // --- Open / close / navigation --------------------------------------

  private openPicker() {
    if (this.isDisabled || this.open) return;
    const initial = parseYmd(this.value) ?? todayParts();
    this.viewYear = initial.y;
    this.viewMonth = initial.m;
    this.focusParts = initial;
    this.manualText = this.value;
    this.manualError = "";
    this.open = true;
    this.pendingFocusYmd = toYmd(initial);
    if (typeof window !== "undefined") {
      window.addEventListener("scroll", this.boundReposition, true);
      window.addEventListener("resize", this.boundReposition);
    }
    this.reposition();
  }

  private closePicker(refocus = true) {
    if (!this.open) return;
    this.open = false;
    this.pendingFocusYmd = null;
    if (typeof window !== "undefined") {
      window.removeEventListener("scroll", this.boundReposition, true);
      window.removeEventListener("resize", this.boundReposition);
    }
    if (refocus) this.triggerEl?.focus();
  }

  private boundReposition = () => this.reposition();

  /**
   * The popover uses `position: fixed` so ancestor `overflow` containers
   * cannot clip it; coordinates come from the trigger's viewport rect and
   * are recomputed on scroll/resize while open.
   */
  private reposition() {
    const trigger = this.triggerEl;
    const popover = floatingLayerRoot(this)?.querySelector<HTMLElement>(
      ".strata-date-field__popover",
    );
    if (!this.open || !trigger || !popover || typeof window === "undefined")
      return;
    positionAnchoredPanel(trigger.getBoundingClientRect(), popover, {
      gap: 4,
      width: Math.min(304, window.innerWidth - 24),
      align: "start",
      fallbackHeight: 340,
    });
  }

  private togglePicker() {
    if (this.isDisabled) return;
    if (this.open) {
      this.closePicker(false);
    } else {
      this.openPicker();
    }
  }

  private shiftView(months: number) {
    const delta = addMonths(
      { y: this.viewYear, m: this.viewMonth, d: 1 },
      months,
    );
    this.viewYear = delta.y;
    this.viewMonth = delta.m;
    if (this.focusParts) {
      this.focusParts = addMonths(this.focusParts, months);
      this.pendingFocusYmd = toYmd(this.focusParts);
    }
  }

  private shiftFocus(delta: { days?: number; months?: number }) {
    if (!this.focusParts) return;
    const next =
      delta.days !== undefined
        ? addDays(this.focusParts, delta.days)
        : addMonths(this.focusParts, delta.months ?? 0);
    this.focusParts = next;
    // Keep the focused day inside the visible month.
    if (next.m !== this.viewMonth || next.y !== this.viewYear) {
      this.viewYear = next.y;
      this.viewMonth = next.m;
    }
    this.pendingFocusYmd = toYmd(next);
  }

  private handleGridKeydown(event: KeyboardEvent) {
    if (!this.open || !this.focusParts) return;
    const weekStart = this.weekStartDay();
    const jsDay = makeDate(
      this.focusParts.y,
      this.focusParts.m,
      this.focusParts.d,
    ).getDay();
    const weekOffset = (jsDay - weekStart + 7) % 7;
    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        this.shiftFocus({ days: -1 });
        break;
      case "ArrowRight":
        event.preventDefault();
        this.shiftFocus({ days: 1 });
        break;
      case "ArrowUp":
        event.preventDefault();
        this.shiftFocus({ days: -7 });
        break;
      case "ArrowDown":
        event.preventDefault();
        this.shiftFocus({ days: 7 });
        break;
      case "PageUp":
        event.preventDefault();
        this.shiftView(event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        event.preventDefault();
        this.shiftView(event.shiftKey ? 12 : 1);
        break;
      case "Home":
        event.preventDefault();
        this.shiftFocus({ days: -weekOffset });
        break;
      case "End":
        event.preventDefault();
        this.shiftFocus({ days: 6 - weekOffset });
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (this.focusParts && !this.isDayUnavailable(toYmd(this.focusParts))) {
          this.selectDay(this.focusParts);
        }
        break;
    }
  }

  private handleWrapperKeydown(event: KeyboardEvent) {
    if (!this.open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.closePicker();
    } else if (event.key === "Tab") {
      // Let focus move naturally; the picker just dismisses.
      this.closePicker(false);
    }
  }

  private selectDay(parts: DateParts) {
    if (this.isDisabled) return;
    const ymd = toYmd(parts);
    if (this.isDayUnavailable(ymd)) return;
    this.value = ymd;
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
    this.closePicker();
  }

  private handleTriggerClick() {
    this.togglePicker();
  }

  private handleFieldClick(event: Event) {
    // Clicking the field chrome (label padding) focuses the trigger, like
    // the previous native input did; interactive children handle themselves.
    const path = event.composedPath();
    if (this.triggerEl && path.includes(this.triggerEl)) return;
    this.triggerEl?.focus();
  }

  // --- Manual entry, Clear and Today ------------------------------------

  /**
   * Manual entry accepts the ISO `YYYY-MM-DD` form or the locale's numeric
   * short form (`DD/MM/YYYY` for `es`, `MM/DD/YYYY` otherwise), matching the
   * documented `field.datePlaceholder` hint.
   */
  private parseManualDate(raw: string): DateParts | null {
    const text = raw.trim();
    const iso = parseYmd(text);
    if (iso) return iso;
    const match = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(text);
    if (!match) return null;
    const es = this.strataLang === "es";
    const first = Number(match[1]);
    const second = Number(match[2]);
    const y = Number(match[3]);
    const d = es ? first : second;
    const m = (es ? second : first) - 1;
    const check = makeDate(y, m, d);
    if (
      check.getFullYear() !== y ||
      check.getMonth() !== m ||
      check.getDate() !== d
    ) {
      return null;
    }
    return { y, m, d };
  }

  private commitManualDate() {
    const parts = this.parseManualDate(this.manualText);
    if (!parts) {
      this.manualError = this.t("validation.invalidValue");
      return;
    }
    const ymd = toYmd(parts);
    const min = parseYmd(this.min);
    const max = parseYmd(this.max);
    if (min && ymd < toYmd(min)) {
      this.manualError = this.t("validation.dateUnderflow", {
        min: this.min,
      });
      return;
    }
    if (max && ymd > toYmd(max)) {
      this.manualError = this.t("validation.dateOverflow", {
        max: this.max,
      });
      return;
    }
    this.selectDay(parts);
  }

  private handleManualInput(event: Event) {
    this.manualText = (event.target as HTMLInputElement).value;
    this.manualError = "";
  }

  private handleManualKeydown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      this.commitManualDate();
    }
  }

  private pickToday = () => {
    if (this.isDisabled) return;
    const today = todayParts();
    if (this.isDayUnavailable(toYmd(today))) return;
    this.selectDay(today);
  };

  private clearDate = () => {
    if (this.isDisabled || !this.value) return;
    this.value = "";
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
    this.closePicker();
  };

  // --- Floating-layer popup ---------------------------------------------

  /** The calendar lives in the body-level floating layer, not the shadow
   *  root, so ancestor overflow/transform/contain boxes cannot clip it. */
  private renderPopup() {
    const root = floatingLayerRoot(this);
    if (!root) return;
    render(this.popupTemplate(), root);
  }

  private handlePopoverKeydown(event: KeyboardEvent) {
    if (!this.open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.closePicker();
    } else if (event.key === "Tab") {
      // The popover is not modal: Tab dismisses it and returns focus to the
      // trigger so the next Tab continues from the field.
      this.closePicker();
    }
  }

  private popupTemplate() {
    const cells = this.viewMonth >= 0 ? this.calendarCells() : [];
    const focusYmd = this.focusParts ? toYmd(this.focusParts) : "";
    const todayYmd = this.todayYmd;
    return html`
      <div
        class="strata-date-field__popover"
        role="dialog"
        aria-label=${this.t("date.calendar")}
        id=${this.popoverId}
        ?hidden=${!this.open}
        @keydown=${(event: KeyboardEvent) => this.handlePopoverKeydown(event)}
      >
        <div class="strata-date-field__header">
          <span class="strata-date-field__nav">
            <button
              type="button"
              aria-label=${this.t("date.previousYear")}
              @click=${() => this.shiftView(-12)}
            >
              <iconify-icon
                icon="carbon:double-chevron-left"
                aria-hidden="true"
              ></iconify-icon>
            </button>
            <button
              type="button"
              aria-label=${this.t("date.previousMonth")}
              @click=${() => this.shiftView(-1)}
            >
              <iconify-icon
                icon="carbon:chevron-left"
                aria-hidden="true"
              ></iconify-icon>
            </button>
          </span>
          <span class="strata-date-field__title" aria-live="polite"
            >${this.monthTitle()}</span
          >
          <span class="strata-date-field__nav">
            <button
              type="button"
              aria-label=${this.t("date.nextMonth")}
              @click=${() => this.shiftView(1)}
            >
              <iconify-icon
                icon="carbon:chevron-right"
                aria-hidden="true"
              ></iconify-icon>
            </button>
            <button
              type="button"
              aria-label=${this.t("date.nextYear")}
              @click=${() => this.shiftView(12)}
            >
              <iconify-icon
                icon="carbon:double-chevron-right"
                aria-hidden="true"
              ></iconify-icon>
            </button>
          </span>
        </div>
        <div class="strata-date-field__weekdays" aria-hidden="true">
          ${this.weekdayLabels().map(
            (label) =>
              html`<span class="strata-date-field__weekday">${label}</span>`,
          )}
        </div>
        <div
          class="strata-date-field__grid"
          role="grid"
          @keydown=${(event: KeyboardEvent) => this.handleGridKeydown(event)}
        >
          ${Array.from({ length: Math.ceil(cells.length / 7) }, (_, row) => {
            const week = cells.slice(row * 7, row * 7 + 7);
            return html`<div class="strata-date-field__week" role="row">
              ${week.map((cell) => {
                const selected = cell.ymd === this.value;
                const today = cell.ymd === todayYmd;
                const unavailable = this.isDayUnavailable(cell.ymd);
                const focused = cell.ymd === focusYmd;
                return html`<div
                  class="strata-date-field__cell"
                  role="gridcell"
                  aria-selected=${selected ? "true" : "false"}
                >
                  <button
                    type="button"
                    class="strata-date-field__day ${
                      cell.inMonth ? "" : "strata-date-field__day--outside"
                    } ${today ? "strata-date-field__day--today" : ""} ${
                      selected ? "strata-date-field__day--selected" : ""
                    }"
                    data-ymd=${cell.ymd}
                    data-focused=${focused ? "true" : nothing}
                    aria-disabled=${unavailable ? "true" : nothing}
                    aria-label=${this.dayLabel(cell.parts)}
                    tabindex=${focused ? 0 : -1}
                    @click=${() => this.selectDay(cell.parts)}
                  >
                    ${cell.parts.d}
                  </button>
                </div>`;
              })}
            </div>`;
          })}
        </div>
        <div class="strata-date-field__footer">
          <input
            type="text"
            class="strata-date-field__manual"
            placeholder=${this.t("field.datePlaceholder")}
            aria-label=${this.t("field.date")}
            .value=${this.manualText}
            @input=${(event: Event) => this.handleManualInput(event)}
            @keydown=${(event: KeyboardEvent) => this.handleManualKeydown(event)}
          />
          <div class="strata-date-field__actions">
            <button
              type="button"
              class="strata-date-field__action"
              ?disabled=${this.isDisabled || !this.value}
              @click=${this.clearDate}
            >
              ${this.t("field.clear")}
            </button>
            <button
              type="button"
              class="strata-date-field__action"
              ?disabled=${this.isDisabled || this.isDayUnavailable(todayYmd)}
              @click=${this.pickToday}
            >
              ${this.t("date.today")}
            </button>
          </div>
        </div>
        ${
          this.manualError
            ? html`<p class="strata-date-field__manual-error" role="alert">
                ${this.manualError}
              </p>`
            : nothing
        }
      </div>
    `;
  }

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);
    const display = this.displayValue();
    const labelText = this.label || this.t("field.date");

    return html`<div class="strata-field-wrapper">
      <div
        class="strata-field strata-date-field"
        data-invalid=${isInvalid ? "true" : nothing}
        @click=${this.handleFieldClick}
        @keydown=${this.handleWrapperKeydown}
      >
        <span class="strata-date-field__label" id=${this.labelId}
          >${labelText}</span
        >
        <button
          type="button"
          class="strata-date-field__trigger"
          ?disabled=${this.isDisabled}
          aria-haspopup="dialog"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls=${this.popoverId}
          aria-labelledby=${`${this.labelId} ${this.valueId}`}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          @click=${this.handleTriggerClick}
        >
          <span
            class="strata-date-field__value ${
              display ? "" : "strata-date-field__value--placeholder"
            }"
            id=${this.valueId}
            >${display || this.t("field.chooseDate")}</span
          >
          <iconify-icon
            icon="carbon:calendar"
            aria-hidden="true"
          ></iconify-icon>
        </button>
        ${
          // Mirror of the popover id for aria-controls: the dialog lives in
          // the body-level floating layer, outside this shadow tree, so the
          // IDREF needs an in-tree element carrying the same id.
          this.open
            ? html`<span
                class="strata-date-field__mirror"
                id=${this.popoverId}
                aria-hidden="true"
              ></span>`
            : nothing
        }
      </div>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}

/**
 * Stylesheet adopted by the body's floating layer. Only the component's own
 * css block is shared document-wide — `strataComponentStyles` carries global
 * resets (`*`, `button`, …) that must never leak out of the shadow root.
 */
function dateFieldLayerCss(): string {
  return (StrataDateField.styles as unknown as Array<{ cssText?: string }>)
    .filter((style) => (style as unknown) !== strataComponentStyles)
    .map((style) => style.cssText ?? "")
    .join("\n");
}
