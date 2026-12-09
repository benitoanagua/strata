import { html, css, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  validateDateConstraints,
} from "../../utils/formAssociated.js";

type DateParts = { y: number; m: number; d: number };

const pad2 = (n: number) => String(n).padStart(2, "0");

function parseYmd(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const parts = {
    y: Number(match[1]),
    m: Number(match[2]) - 1,
    d: Number(match[3]),
  };
  const check = new Date(parts.y, parts.m, parts.d);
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
  return `${parts.y}-${pad2(parts.m + 1)}-${pad2(parts.d)}`;
}

function todayParts(): DateParts {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
}

function addDays(parts: DateParts, delta: number): DateParts {
  const date = new Date(parts.y, parts.m, parts.d + delta);
  return { y: date.getFullYear(), m: date.getMonth(), d: date.getDate() };
}

function addMonths(parts: DateParts, delta: number): DateParts {
  const total = parts.m + delta;
  const y = parts.y + Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  const lastDay = new Date(y, m + 1, 0).getDate();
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
        text-align: left;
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
        z-index: 80;
        top: 0;
        left: 0;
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
  @state() private popoverPos: { top: number; left: number } | null = null;

  @query(".strata-date-field__trigger")
  private triggerEl?: HTMLButtonElement;
  @query(".strata-date-field__popover")
  private popoverEl?: HTMLElement;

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
      if (!event.composedPath().includes(this)) this.closePicker(false);
    };
    document.addEventListener("pointerdown", this.outsideListener, true);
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
    super.disconnectedCallback();
  }

  protected override willUpdate() {
    this.syncFormState();
  }

  protected override firstUpdated() {
    this.syncFormState();
  }

  protected override updated() {
    if (this.open) this.reposition();
    if (this.pendingFocusYmd) {
      const day = this.renderRoot.querySelector<HTMLButtonElement>(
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
    const result = validateDateConstraints({
      value: this.value,
      required: this.required,
      min: this.min,
      max: this.max,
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
    const leadDate = new Date(this.viewYear, this.viewMonth, 1);
    const daysInMonth = new Date(
      this.viewYear,
      this.viewMonth + 1,
      0,
    ).getDate();
    const lead = (leadDate.getDay() - this.weekStartDay() + 7) % 7;
    const total = Math.ceil((lead + daysInMonth) / 7) * 7;
    const cells = [];
    for (let i = 0; i < total; i++) {
      const dayNum = i - lead + 1;
      const date = new Date(this.viewYear, this.viewMonth, dayNum);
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
    return Boolean(
      (this.min && ymd < this.min) || (this.max && ymd > this.max),
    );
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
    }).format(new Date(this.viewYear, this.viewMonth, 1));
  }

  private dayLabel(parts: DateParts): string {
    return new Intl.DateTimeFormat(this.strataLang, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(parts.y, parts.m, parts.d));
  }

  private displayValue(): string {
    const parts = parseYmd(this.value);
    if (!parts) return "";
    return new Intl.DateTimeFormat(this.strataLang, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(parts.y, parts.m, parts.d));
  }

  // --- Open / close / navigation --------------------------------------

  private openPicker() {
    if (this.isDisabled || this.open) return;
    const initial = parseYmd(this.value) ?? todayParts();
    this.viewYear = initial.y;
    this.viewMonth = initial.m;
    this.focusParts = initial;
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
    this.popoverPos = null;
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
    if (!this.open || !trigger || typeof window === "undefined") return;
    const rect = trigger.getBoundingClientRect();
    const gap = 4;
    const width = Math.min(304, window.innerWidth - 24);
    let left = rect.left;
    if (left + width > window.innerWidth - 8) {
      left = rect.right - width;
    }
    left = Math.min(
      Math.max(left, 8),
      Math.max(8, window.innerWidth - width - 8),
    );
    const popHeight = this.popoverEl?.offsetHeight || 340;
    const spaceBelow = window.innerHeight - rect.bottom - gap;
    const spaceAbove = rect.top - gap;
    const top =
      spaceBelow < popHeight && spaceAbove > spaceBelow
        ? rect.top - popHeight - gap
        : rect.bottom + gap;
    const next = { top: Math.max(gap, top), left };
    if (
      !this.popoverPos ||
      Math.abs(next.top - this.popoverPos.top) > 1 ||
      Math.abs(next.left - this.popoverPos.left) > 1
    ) {
      this.popoverPos = next;
    }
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
    const jsDay = new Date(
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

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);
    const display = this.displayValue();
    const labelText = this.label || this.t("field.date");
    const cells = this.viewMonth >= 0 ? this.calendarCells() : [];
    const focusYmd = this.focusParts ? toYmd(this.focusParts) : "";
    const todayYmd = this.todayYmd;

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
        <div
          class="strata-date-field__popover"
          role="dialog"
          aria-label=${this.t("date.calendar")}
          id=${this.popoverId}
          style=${
            this.popoverPos
              ? `top:${this.popoverPos.top}px;left:${this.popoverPos.left}px`
              : "top:0;left:0"
          }
          ?hidden=${!this.open}
          @click=${(event: Event) => event.stopPropagation()}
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
            @keydown=${this.handleGridKeydown}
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
        </div>
      </div>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
