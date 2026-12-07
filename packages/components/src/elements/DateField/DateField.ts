import { html, nothing, css, render } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
  submitFormOnEnter,
  validateDateConstraints,
} from "../../utils/formAssociated.js";
import { positionPanel } from "../../utils/position.js";

type CalendarDay = {
  iso: string;
  label: string;
  ariaLabel: string;
  selected: boolean;
  today: boolean;
  disabled: boolean;
  outside: boolean;
};

const DEFAULT_FIRST_DAY = 1;

const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const MONTHS_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];
const DAYS_EN = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const DAYS_ES = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

function monthNames(lang: string): string[] {
  return lang === "es" ? MONTHS_ES : MONTHS_EN;
}
function dayNames(lang: string): string[] {
  return lang === "es" ? DAYS_ES : DAYS_EN;
}

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseISO(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  )
    return null;
  return date;
}

function displayFormat(lang: string): "dmy" | "mdy" {
  return lang === "es" ? "dmy" : "mdy";
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function formatLocal(d: Date, lang: string): string {
  const fmt = displayFormat(lang);
  const dd = pad(d.getDate());
  const mm = pad(d.getMonth() + 1);
  const yyyy = d.getFullYear();
  return fmt === "dmy" ? `${dd}/${mm}/${yyyy}` : `${mm}/${dd}/${yyyy}`;
}

function parseLocal(value: string, lang: string): Date | null {
  const re = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
  const m = value.match(re);
  if (!m) return null;
  const [, a, b, y] = m;
  const day = displayFormat(lang) === "dmy" ? Number(a) : Number(b);
  const month = displayFormat(lang) === "dmy" ? Number(b) : Number(a);
  const date = new Date(Number(y), month - 1, day);
  if (
    date.getFullYear() !== Number(y) ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  )
    return null;
  return date;
}

@customElement("strata-date-field")
export class StrataDateField extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      .strata-date-field {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-height: var(--strata-control-height-medium);
        padding: 8px 10px;
        border: var(--strata-border-medium) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-page);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        cursor: text;
      }
      .strata-date-field input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: inherit;
        font: inherit;
      }
      .strata-date-field:focus-within {
        border-color: var(--strata-color-focus-ring);
        outline: 2px solid
          color-mix(in srgb, var(--strata-color-focus-ring) 25%, transparent);
        outline-offset: 1px;
      }
      .strata-date-field[data-invalid="true"] {
        border-color: var(--strata-color-status-error);
      }
      .strata-date-field[data-disabled="true"] {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .strata-date-field__calendar {
        display: inline-grid;
        place-items: center;
        width: var(--strata-control-height-medium);
        height: var(--strata-control-height-medium);
        padding: 0;
        border: 0;
        border-radius: var(--strata-radius-medium);
        background: transparent;
        color: var(--strata-color-text-secondary);
        cursor: pointer;
      }
      .strata-date-field__calendar:hover {
        background: var(--strata-color-surface-hover);
        color: var(--strata-color-text-primary);
      }
      .strata-date-field__calendar:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-date-field__calendar iconify-icon {
        width: 18px;
        height: 18px;
        font-size: 18px;
      }
      .strata-date-field__clear,
      .strata-date-field__today {
        margin-top: var(--strata-space-2);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      .strata-calendar {
        position: fixed;
        z-index: 100;
        border: var(--strata-border-medium) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
        box-shadow: var(--strata-shadow-popover);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        padding: var(--strata-space-3);
        display: grid;
        gap: var(--strata-space-2);
        min-width: 252px;
      }
      .strata-calendar[hidden] {
        display: none;
      }
      .strata-calendar__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--strata-space-2);
      }
      .strata-calendar__nav {
        display: inline-grid;
        place-items: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 0;
        border-radius: var(--strata-radius-medium);
        background: transparent;
        color: var(--strata-color-text-primary);
        cursor: pointer;
      }
      .strata-calendar__nav:hover {
        background: var(--strata-color-surface-hover);
      }
      .strata-calendar__nav:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-calendar__title {
        font: var(--strata-type-label-large) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
      }
      .strata-calendar__grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 2px;
      }
      .strata-calendar__weekday {
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
        text-align: center;
        padding: 4px 0;
      }
      .strata-calendar__day {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border: 0;
        border-radius: var(--strata-radius-medium);
        background: transparent;
        color: inherit;
        cursor: pointer;
        font: var(--strata-type-body-medium) var(--strata-font-sans);
      }
      .strata-calendar__day:not(:disabled):hover {
        background: var(--strata-color-surface-hover);
      }
      .strata-calendar__day:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .strata-calendar__day--today {
        font-weight: 700;
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      .strata-calendar__day--selected {
        background: var(--strata-color-action-primary);
        color: var(--strata-color-surface-page);
        border-radius: var(--strata-radius-medium);
      }
      .strata-calendar__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--strata-space-2);
        border-top: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        padding-top: var(--strata-space-2);
      }
      .strata-calendar__footer button {
        flex: 1;
        padding: 6px 10px;
        border: 0;
        border-radius: var(--strata-radius-medium);
        background: transparent;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
        cursor: pointer;
        text-align: left;
      }
      .strata-calendar__footer button:hover {
        background: var(--strata-color-surface-hover);
        color: var(--strata-color-text-primary);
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
  @property({ type: String }) description = "";
  @property({ type: Number }) firstDayOfWeek: number = DEFAULT_FIRST_DAY;

  @query("input") private inputEl?: HTMLInputElement;

  @state() private open = false;
  @state() private viewYear = new Date().getFullYear();
  @state() private viewMonth = new Date().getMonth();

  private popup?: HTMLElement;
  private popupAnchor?: HTMLElement;

  private readonly errorId = createUniqueId("strata-df-error");
  private readonly popupId = createUniqueId("strata-df-popup");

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
    document.addEventListener("pointerdown", this.handleOutside, true);
    document.addEventListener("keydown", this.handleEscape, true);
  }

  disconnectedCallback() {
    this.removePopup();
    document.removeEventListener("pointerdown", this.handleOutside, true);
    document.removeEventListener("keydown", this.handleEscape, true);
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

  protected override willUpdate() {
    this.syncFormState();
  }

  protected override firstUpdated() {
    this.syncFormState();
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
    this.formCtrl.syncValidity(disabled, result, this.inputEl);
  }

  private get resolvedLang(): string {
    return this.strataLang;
  }

  private get todayIso(): string {
    return toISO(new Date());
  }

  private get selectedDate(): Date | null {
    return parseISO(this.value);
  }

  private get displayValue(): string {
    if (!this.value) return "";
    const d = parseISO(this.value);
    return d ? formatLocal(d, this.resolvedLang) : this.value;
  }

  private get minDate(): Date | null {
    return parseISO(this.min);
  }

  private get maxDate(): Date | null {
    return parseISO(this.max);
  }

  private handleInput(e: Event) {
    if (this.isDisabled) return;
    const raw = (e.target as HTMLInputElement).value;
    // Accept ISO or the local display format.
    const parsed = parseISO(raw) ?? parseLocal(raw, this.resolvedLang);
    this.value = parsed ? toISO(parsed) : raw;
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
    if (this.isDisabled) return;
    submitFormOnEnter(event, this.form);
    if (event.key === "Enter" || event.key === " ") {
      if (event.key === " ") event.preventDefault();
      this.togglePopup();
    }
  }

  private togglePopup() {
    if (this.isDisabled) return;
    this.open = !this.open;
    if (this.open) {
      const now = new Date();
      this.viewYear = this.selectedDate?.getFullYear() ?? now.getFullYear();
      this.viewMonth = this.selectedDate?.getMonth() ?? now.getMonth();
    }
  }

  private closePopup(focusField = true) {
    this.open = false;
    if (focusField) this.inputEl?.focus();
  }

  private handleCalendarButton = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    this.togglePopup();
  };

  private handlePopupClick = (event: Event) => {
    event.stopPropagation();
  };

  private handleOutside = (event: Event) => {
    if (!this.open) return;
    if (!this.popup || !this.popupAnchor) return;
    const path = event.composedPath();
    if (!path.includes(this.popup) && !path.includes(this.popupAnchor)) {
      this.closePopup();
    }
  };

  private handleEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape" && this.open) {
      event.preventDefault();
      event.stopPropagation();
      this.closePopup();
    }
  };

  protected override updated(changed: Map<string, unknown>) {
    if (changed.has("open")) {
      if (this.open) {
        this.renderPopup();
      } else {
        this.removePopup();
      }
    }
    if (this.open && (changed.has("viewYear") || changed.has("viewMonth"))) {
      this.updatePanel();
      this.positionPanel();
    }
  }

  private renderPopup() {
    this.removePopup();
    const anchor = this.renderRoot.querySelector(
      ".strata-date-field__calendar",
    ) as HTMLElement | null;
    if (!anchor) return;
    this.popupAnchor = anchor;

    const panel = document.createElement("div");
    panel.id = this.popupId;
    panel.className = "strata-calendar";
    this.popup = panel;
    document.body.appendChild(panel);

    this.updatePanel();
    this.positionPanel();
    window.addEventListener("resize", this.positionPanel);
    window.addEventListener("scroll", this.positionPanel, true);
    panel.addEventListener("click", this.handlePopupClick);
    panel.addEventListener("keydown", this.handlePanelKeydown);
  }

  private removePopup() {
    window.removeEventListener("resize", this.positionPanel);
    window.removeEventListener("scroll", this.positionPanel, true);
    if (this.popup) {
      this.popup.remove();
      this.popup = undefined;
    }
    this.popupAnchor = undefined;
  }

  private positionPanel = () => {
    if (!this.popup || !this.popupAnchor) return;
    const { left, top } = positionPanel({
      trigger: this.popupAnchor,
      panel: this.popup,
    });
    this.popup.style.left = `${left}px`;
    this.popup.style.top = `${top}px`;
  };

  private buildDays(): CalendarDay[] {
    const months = monthNames(this.resolvedLang);
    const firstDay = ((this.firstDayOfWeek % 7) + 7) % 7;
    const daysInMonth = new Date(
      this.viewYear,
      this.viewMonth + 1,
      0,
    ).getDate();
    const firstWeekday = new Date(this.viewYear, this.viewMonth, 1).getDay();
    const offset = (7 + firstWeekday - firstDay) % 7;

    const today = this.todayIso;
    const selected = this.value;
    const min = this.minDate;
    const max = this.maxDate;

    const days: CalendarDay[] = [];
    const start = 1 - offset;
    for (let i = start; i <= daysInMonth; i++) {
      const date = new Date(this.viewYear, this.viewMonth, i);
      const iso = toISO(date);
      const disabled = Boolean(
        (min && iso < min.toISOString().slice(0, 10)) ||
        (max && iso > max.toISOString().slice(0, 10)),
      );
      days.push({
        iso,
        label: String(i),
        ariaLabel: `${i} de ${months[this.viewMonth]} de ${this.viewYear}`,
        selected: iso === selected,
        today: iso === today,
        disabled,
        outside: false,
      });
    }
    // Leading cells from previous month.
    for (let i = offset - 1; i >= 0; i--) {
      const prev = new Date(this.viewYear, this.viewMonth, -i);
      days.unshift({
        iso: toISO(prev),
        label: String(prev.getDate()),
        ariaLabel: "",
        selected: false,
        today: false,
        disabled: true,
        outside: true,
      });
    }
    // Trailing cells from next month.
    while (days.length % 7 !== 0) {
      const next = new Date(
        this.viewYear,
        this.viewMonth + 1,
        days.length - daysInMonth + offset,
      );
      days.push({
        iso: toISO(next),
        label: String(next.getDate()),
        ariaLabel: "",
        selected: false,
        today: false,
        disabled: true,
        outside: true,
      });
    }
    return days;
  }

  private updatePanel() {
    if (!this.popup) return;
    const months = monthNames(this.resolvedLang);
    const days = dayNames(this.resolvedLang);
    const gridDays = this.buildDays();

    render(
      html`<div class="strata-calendar__header">
          <button
            class="strata-calendar__nav"
            aria-label=${this.t("control.previousMonth")}
            @click=${this.prevMonth}
          >
            <iconify-icon
              icon="carbon:chevron-left"
              aria-hidden="true"
            ></iconify-icon>
          </button>
          <strong class="strata-calendar__title">
            ${months[this.viewMonth]} ${this.viewYear}
          </strong>
          <button
            class="strata-calendar__nav"
            aria-label=${this.t("control.nextMonth")}
            @click=${this.nextMonth}
          >
            <iconify-icon
              icon="carbon:chevron-right"
              aria-hidden="true"
            ></iconify-icon>
          </button>
        </div>
        <div class="strata-calendar__grid">
          ${days.map(
            (d) => html`<div class="strata-calendar__weekday">${d}</div>`,
          )}
          ${gridDays.map(
            (day) =>
              html`<button
                class="strata-calendar__day ${
                  day.selected ? "strata-calendar__day--selected" : ""
                } ${day.today ? "strata-calendar__day--today" : ""}"
                ?disabled=${day.disabled || day.outside}
                data-iso=${day.iso}
                aria-label=${day.ariaLabel || nothing}
                @click=${() => this.pickDay(day.iso)}
              >
                ${day.label}
              </button>`,
          )}
        </div>
        <div class="strata-calendar__footer">
          <button class="strata-date-field__clear" @click=${this.clearDate}>
            ${this.t("common.clear")}
          </button>
          <button class="strata-date-field__today" @click=${this.pickToday}>
            ${this.t("control.today")}
          </button>
        </div>`,
      this.popup,
    );
  }

  private handlePanelKeydown = (event: KeyboardEvent) => {
    if (!this.popup) return;
    const focusable = Array.from(
      this.popup.querySelectorAll<HTMLElement>(
        ".strata-calendar__day:not(:disabled)",
      ),
    );
    if (!focusable.length) return;
    const current = focusable.indexOf(document.activeElement as HTMLElement);
    let next = current;
    switch (event.key) {
      case "ArrowRight":
        next = (current + 1) % focusable.length;
        break;
      case "ArrowLeft":
        next = (current - 1 + focusable.length) % focusable.length;
        break;
      case "ArrowDown":
        next = (current + 7) % focusable.length;
        break;
      case "ArrowUp":
        next = (current - 7 + focusable.length) % focusable.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = focusable.length - 1;
        break;
      case "PageUp":
        event.preventDefault();
        if (event.shiftKey) {
          this.viewYear--;
        } else {
          this.prevMonth();
        }
        return;
      case "PageDown":
        event.preventDefault();
        if (event.shiftKey) {
          this.viewYear++;
        } else {
          this.nextMonth();
        }
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        if (current >= 0) {
          const iso = focusable[current]?.getAttribute("data-iso");
          if (iso) this.pickDay(iso);
        }
        return;
      default:
        return;
    }
    event.preventDefault();
    focusable[next]?.focus();
  };

  private prevMonth = () => {
    this.viewMonth--;
    if (this.viewMonth < 0) {
      this.viewMonth = 11;
      this.viewYear--;
    }
  };

  private nextMonth = () => {
    this.viewMonth++;
    if (this.viewMonth > 11) {
      this.viewMonth = 0;
      this.viewYear++;
    }
  };

  private pickDay(iso: string) {
    if (this.isDisabled) return;
    this.value = iso;
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
    this.closePopup();
  }

  private pickToday = () => {
    if (this.isDisabled) return;
    const today = this.todayIso;
    const min = this.minDate;
    const max = this.maxDate;
    if (
      (min && today < min.toISOString().slice(0, 10)) ||
      (max && today > max.toISOString().slice(0, 10))
    )
      return;
    this.value = today;
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
    this.closePopup();
  };

  private clearDate = () => {
    if (this.isDisabled) return;
    this.value = "";
    this.syncFormState();
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
    this.closePopup();
  };

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);
    const describedBy = [displayError ? this.errorId : ""]
      .filter(Boolean)
      .join(" ");

    return html`<div class="strata-field-wrapper">
      <label
        class="strata-date-field"
        data-disabled=${this.isDisabled ? "true" : nothing}
        data-invalid=${isInvalid ? "true" : nothing}
        ><input
          type="text"
          name=${this.name || nothing}
          .value=${this.displayValue}
          placeholder=${this.t("field.datePlaceholder")}
          aria-label=${this.label || this.t("field.date")}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          min=${this.min || nothing}
          max=${this.max || nothing}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${describedBy || nothing}
          aria-haspopup="dialog"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls=${this.open ? this.popupId : nothing}
          @input=${this.handleInput}
          @change=${this.handleChange}
          @keydown=${this.handleKeyDown}
        />
        <button
          type="button"
          class="strata-date-field__calendar"
          aria-label=${this.t("control.openCalendar")}
          title=${this.t("control.openCalendar")}
          ?disabled=${this.isDisabled}
          @click=${this.handleCalendarButton}
        >
          <iconify-icon
            icon="carbon:calendar"
            aria-hidden="true"
          ></iconify-icon>
        </button>
      </label>
      ${
        this.description
          ? html`<p class="strata-field-description">${this.description}</p>`
          : nothing
      }
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
