import { css, html } from "lit";
import { strataLangFor, strataT } from "../i18n.js";

function tr(
  lang: string | undefined,
  key: string,
  vars?: Record<string, string | number>,
): string {
  return strataT(key, lang, vars);
}

export interface ValidityFlags {
  valueMissing?: boolean;
  typeMismatch?: boolean;
  patternMismatch?: boolean;
  tooLong?: boolean;
  tooShort?: boolean;
  rangeUnderflow?: boolean;
  rangeOverflow?: boolean;
  stepMismatch?: boolean;
  badInput?: boolean;
  customError?: boolean;
}

export interface ValidityResult {
  flags: ValidityFlags;
  message: string;
}

const VALIDITY_KEYS: ReadonlyArray<keyof ValidityFlags> = [
  "badInput",
  "customError",
  "patternMismatch",
  "rangeOverflow",
  "rangeUnderflow",
  "stepMismatch",
  "tooLong",
  "tooShort",
  "typeMismatch",
  "valueMissing",
];

export function createValidityState(flags: ValidityFlags = {}): ValidityState {
  const normalized: Record<string, boolean> = {};
  let hasError = false;
  for (const key of VALIDITY_KEYS) {
    const active = Boolean(flags[key]);
    normalized[key] = active;
    if (active) hasError = true;
  }
  normalized.valid = !hasError;
  return normalized as unknown as ValidityState;
}

export function attachFormInternals(
  el: HTMLElement,
): ElementInternals | undefined {
  if (typeof el.attachInternals !== "function") return undefined;
  try {
    return el.attachInternals();
  } catch {
    return undefined;
  }
}

/** Shared checkbox/radio choice-control anatomy; behavior remains component-owned. */
export const strataChoiceControlStyles = css`
  label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font: var(--strata-type-body-medium) var(--strata-font-sans);
    cursor: pointer;
  }
  input {
    accent-color: var(--strata-color-action-primary);
    width: 16px;
    height: 16px;
    margin: 0;
  }
  input:focus-visible {
    outline: 2px solid var(--strata-color-focus-ring);
    outline-offset: 2px;
  }
  input:disabled {
    cursor: not-allowed;
  }
  :host([disabled]) label,
  :host(:disabled) label {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

/** Shared anatomy for form controls rendered inside STRATA shadow roots. */
export const strataFieldLayoutStyles = css`
  label {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 8px;
  }
  input[type="range"] {
    width: 100%;
    accent-color: var(--strata-color-action-primary);
  }
  .strata-field {
    min-height: var(--strata-control-height-medium);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    border: var(--strata-border-small) solid var(--strata-color-border-strong);
    border-radius: var(--strata-radius-medium);
    /* Same paper surface as strata-text-field and strata-select so every
       single-line control shares one chromatic treatment. */
    background: var(--strata-color-surface-page);
  }
  .strata-field[data-density="compact"] {
    min-height: var(--strata-control-height-small);
    padding: 4px 10px;
  }
  .strata-field[data-density="compact"] input {
    font: var(--strata-type-label-medium) var(--strata-font-sans);
  }
  :host([disabled]) .strata-field,
  :host(:disabled) .strata-field {
    opacity: 0.45;
  }
  .strata-field input {
    border: 0;
    outline: 0;
    min-width: 0;
    flex: 1;
    padding: 0;
    background: transparent;
    color: inherit;
  }
  .strata-field-stack,
  form .strata-field-wrapper + .strata-field-wrapper {
    margin-top: var(--strata-space-3);
  }
`;

export const strataFieldErrorStyles = css`
  .strata-field-wrapper {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }
  .strata-field-error {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font: var(--strata-type-label-medium) var(--strata-font-sans);
    color: var(--strata-color-status-error);
  }
  .strata-field-error iconify-icon {
    font-size: 1em;
    flex: 0 0 auto;
  }
  .strata-field[data-invalid="true"],
  .strata-field input[aria-invalid="true"],
  .strata-field select[aria-invalid="true"],
  .strata-field-wrapper [aria-invalid="true"] {
    border-color: var(--strata-color-status-error);
  }
`;

export function renderErrorAlert(
  id: string,
  message: string,
  className = "strata-field-error",
) {
  return html`<p id=${id} class=${className} role="alert">
    <iconify-icon icon="carbon:error" aria-hidden="true"></iconify-icon
    >${message}
  </p>`;
}

export function createUniqueId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function hasInvalidFlags(flags: ValidityFlags): boolean {
  return VALIDITY_KEYS.some((key) => Boolean(flags[key]));
}

export function validateTextConstraints(opts: {
  value: string;
  required?: boolean;
  pattern?: string;
  minlength?: number;
  maxlength?: number;
  type?: string;
  input?: HTMLInputElement | null;
  lang?: string;
}): ValidityResult {
  const {
    value,
    required = false,
    pattern = "",
    minlength = 0,
    maxlength = -1,
    type = "text",
    input,
    lang,
  } = opts;

  if (required && value.length === 0) {
    return {
      flags: { valueMissing: true },
      message: tr(lang, "validation.valueMissing"),
    };
  }

  if (value.length > 0) {
    if (
      input?.validity?.typeMismatch ||
      (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
      (type === "url" && !isValidUrl(value))
    ) {
      return {
        flags: { typeMismatch: true },
        message:
          type === "email"
            ? tr(lang, "validation.typeMismatchEmail")
            : type === "url"
              ? tr(lang, "validation.typeMismatchUrl")
              : tr(lang, "validation.typeMismatch"),
      };
    }

    if (minlength > 0 && value.length < minlength) {
      return {
        flags: { tooShort: true },
        message: tr(lang, "validation.tooShort", { minlength }),
      };
    }

    if (maxlength >= 0 && value.length > maxlength) {
      return {
        flags: { tooLong: true },
        message: tr(lang, "validation.tooLong", { maxlength }),
      };
    }

    if (pattern && !matchesPattern(value, pattern)) {
      return {
        flags: { patternMismatch: true },
        message: tr(lang, "validation.patternMismatch"),
      };
    }
  }

  return { flags: {}, message: "" };
}

function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function matchesPattern(value: string, pattern: string): boolean {
  try {
    return new RegExp(`^(?:${pattern})$`, "u").test(value);
  } catch {
    try {
      return new RegExp(`^(?:${pattern})$`).test(value);
    } catch {
      return true;
    }
  }
}

function decimalPlaces(num: number): number {
  if (!Number.isFinite(num)) return 0;
  const str = String(num);
  const dot = str.indexOf(".");
  if (dot === -1) return 0;
  const exp = str.indexOf("e-");
  if (exp !== -1) {
    return Number(str.slice(exp + 2)) + Math.max(0, exp - dot - 1);
  }
  return str.length - dot - 1;
}

export function validateNumberConstraints(opts: {
  value: number;
  empty?: boolean;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
  lang?: string;
}): ValidityResult {
  const {
    value,
    empty = false,
    required = false,
    min = -Infinity,
    max = Infinity,
    step = 1,
    lang,
  } = opts;

  if (required && (empty || Number.isNaN(value))) {
    return {
      flags: { valueMissing: true },
      message: tr(lang, "validation.valueMissing"),
    };
  }

  if (!empty && Number.isNaN(value)) {
    return {
      flags: { badInput: true },
      message: tr(lang, "validation.numberInvalid"),
    };
  }

  if (!empty && Number.isFinite(value)) {
    if (Number.isFinite(min) && value < min) {
      return {
        flags: { rangeUnderflow: true },
        message: tr(lang, "validation.rangeUnderflow", { min }),
      };
    }
    if (Number.isFinite(max) && value > max) {
      return {
        flags: { rangeOverflow: true },
        message: tr(lang, "validation.rangeOverflow", { max }),
      };
    }
    if (Number.isFinite(step) && step > 0) {
      const base = Number.isFinite(min) ? min : 0;
      const scale = Math.pow(
        10,
        Math.min(
          10,
          Math.max(
            decimalPlaces(value),
            decimalPlaces(base),
            decimalPlaces(step),
          ),
        ),
      );
      const scaledDelta = Math.round((value - base) * scale);
      const scaledStep = Math.round(step * scale);
      if (scaledStep > 0 && Math.abs(scaledDelta % scaledStep) > 1e-6) {
        return {
          flags: { stepMismatch: true },
          message: tr(lang, "validation.typeMismatch"),
        };
      }
    }
  }

  return { flags: {}, message: "" };
}

export function validateDateConstraints(opts: {
  value: string;
  required?: boolean;
  min?: string;
  max?: string;
  lang?: string;
}): ValidityResult {
  const { value, required = false, min = "", max = "", lang } = opts;

  if (required && !value) {
    return {
      flags: { valueMissing: true },
      message: tr(lang, "validation.valueMissing"),
    };
  }

  if (value) {
    if (min && value < min) {
      return {
        flags: { rangeUnderflow: true },
        message: tr(lang, "validation.dateUnderflow", { min }),
      };
    }
    if (max && value > max) {
      return {
        flags: { rangeOverflow: true },
        message: tr(lang, "validation.dateOverflow", { max }),
      };
    }
  }

  return { flags: {}, message: "" };
}

export function submitFormOnEnter(
  event: KeyboardEvent,
  form: HTMLFormElement | null,
): void {
  if (event.key !== "Enter" || event.defaultPrevented || !form) return;
  const strataSubmit = form.querySelector<HTMLElement>(
    'strata-button[type="submit"]:not([disabled])',
  );
  const submitter = strataSubmit?.querySelector("button") ?? undefined;
  if (submitter && !submitter.disabled) {
    event.preventDefault();
    form.requestSubmit(submitter);
    return;
  }
  event.preventDefault();
  form.requestSubmit();
}

export class StrataFormController {
  readonly internals: ElementInternals | undefined;
  formDisabled = false;
  validityReported = false;
  private customError = "";
  private fallbackFlags: ValidityFlags = {};
  private fallbackMessage = "";
  private willValidateFlag = true;
  private checkingSilently = false;
  private listenerAttached = false;

  constructor(
    private readonly host: HTMLElement & {
      requestUpdate: () => void;
    },
  ) {
    this.internals = attachFormInternals(host);
  }

  connect(): void {
    if (!this.listenerAttached) {
      this.host.addEventListener("invalid", () => {
        if (!this.checkingSilently && !this.validityReported) {
          this.validityReported = true;
          this.host.requestUpdate();
        }
      });
      this.listenerAttached = true;
    }
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? this.host.closest("form");
  }

  get willValidate(): boolean {
    if (
      this.internals &&
      typeof this.internals.willValidate === "boolean" &&
      typeof this.internals.setValidity === "function"
    ) {
      return this.internals.willValidate;
    }
    return this.willValidateFlag;
  }

  get validity(): ValidityState {
    if (
      this.internals &&
      this.internals.validity &&
      typeof this.internals.setValidity === "function"
    ) {
      return this.internals.validity;
    }
    return createValidityState(this.fallbackFlags);
  }

  get validationMessage(): string {
    if (
      this.internals &&
      typeof this.internals.validationMessage === "string" &&
      typeof this.internals.setValidity === "function"
    ) {
      return this.internals.validationMessage;
    }
    return this.fallbackMessage;
  }

  setValue(
    value: File | string | FormData | null,
    state?: File | string | FormData | null,
  ): void {
    if (typeof this.internals?.setFormValue === "function") {
      this.internals.setFormValue(value, state);
    }
  }

  syncValidity(
    disabled: boolean,
    result: ValidityResult,
    anchor?: HTMLElement | null,
  ): void {
    this.willValidateFlag = !disabled;
    if (disabled) {
      this.fallbackFlags = {};
      this.fallbackMessage = "";
      this.validityReported = false;
      if (typeof this.internals?.setValidity === "function") {
        this.internals.setValidity({});
      }
      return;
    }

    const flags: ValidityFlags = { ...result.flags };
    let message = result.message;
    if (this.customError) {
      flags.customError = true;
      message = this.customError;
    }

    if (hasInvalidFlags(flags)) {
      const msg =
        message || tr(strataLangFor(this.host), "validation.invalidValue");
      this.fallbackFlags = flags;
      this.fallbackMessage = msg;
      if (typeof this.internals?.setValidity === "function") {
        this.internals.setValidity(flags, msg, anchor ?? undefined);
      }
    } else {
      this.fallbackFlags = {};
      this.fallbackMessage = "";
      this.validityReported = false;
      if (typeof this.internals?.setValidity === "function") {
        this.internals.setValidity({});
      }
    }
  }

  setCustomValidity(message: string): void {
    this.customError = message;
  }

  checkValidity(): boolean {
    if (!this.willValidate) return true;
    this.checkingSilently = true;
    try {
      if (typeof this.internals?.checkValidity === "function") {
        return this.internals.checkValidity();
      }
      const valid = this.validity.valid;
      if (!valid) {
        this.host.dispatchEvent(new Event("invalid", { cancelable: true }));
      }
      return valid;
    } finally {
      this.checkingSilently = false;
    }
  }

  reportValidity(): boolean {
    if (!this.willValidate) return true;
    const valid =
      typeof this.internals?.reportValidity === "function"
        ? this.internals.reportValidity()
        : this.checkValidity();
    const nextReported = !valid;
    if (this.validityReported !== nextReported) {
      this.validityReported = nextReported;
      this.host.requestUpdate();
    }
    return valid;
  }

  reset(): void {
    this.customError = "";
    this.validityReported = false;
    this.fallbackFlags = {};
    this.fallbackMessage = "";
    if (typeof this.internals?.setValidity === "function") {
      this.internals.setValidity({});
    }
  }

  activeErrorMessage(
    explicitError: boolean,
    explicitMessage: string,
  ): string | null {
    if (explicitError) {
      return explicitMessage || null;
    }
    if (this.validityReported && !this.validity.valid) {
      return this.validationMessage || null;
    }
    return null;
  }
}

/** Shared single- and multiline text-entry surface; sizing and resize stay local. */
export const strataTextEntryStyles = css`
  label {
    font: var(--strata-type-label-medium) var(--strata-font-sans);
  }
  input,
  textarea {
    width: 100%;
    min-width: 0;
    padding: 9px 12px;
    border: var(--strata-border-small) solid var(--strata-color-border-strong);
    border-radius: var(--strata-radius-medium);
    background: var(--strata-color-surface-page);
    color: var(--strata-color-text-primary);
    font: var(--strata-type-body-medium) var(--strata-font-sans);
  }
  input:disabled,
  textarea:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  input:focus,
  textarea:focus {
    border-color: var(--strata-color-focus-ring);
    outline: 2px solid
      color-mix(in srgb, var(--strata-color-focus-ring) 25%, transparent);
    outline-offset: 1px;
  }
  input[aria-invalid="true"],
  textarea[aria-invalid="true"] {
    border-color: var(--strata-color-status-error);
  }
`;
