import { LitElement, css } from "lit";
import { property } from "lit/decorators.js";
import { strataLangFor, strataT } from "../i18n.js";

export const strataComponentStyles = css`
  :host {
    display: block;
    min-width: 0;
    font-family: var(--strata-font-sans);
    color: var(--strata-color-text-primary);
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  button,
  input,
  select,
  textarea {
    font: inherit;
  }
  button {
    cursor: pointer;
  }
  button:disabled,
  [aria-disabled="true"] {
    cursor: not-allowed;
  }
  :host {
    --strata-component-radius: var(--strata-radius-medium);
    --strata-component-border: var(--strata-border-medium);
  }
  :host([size="micro"]) {
    --strata-component-radius: var(--strata-radius-micro);
    --strata-component-border: var(--strata-border-micro);
  }
  :host([size="small"]) {
    --strata-component-radius: var(--strata-radius-small);
    --strata-component-border: var(--strata-border-small);
  }
  :host([size="large"]) {
    --strata-component-radius: var(--strata-radius-large);
    --strata-component-border: var(--strata-border-large);
  }
  :host([size="hero"]) {
    --strata-component-radius: var(--strata-radius-hero);
    --strata-component-border: var(--strata-border-hero);
  }
  .strata-title {
    margin: 0;
    font-weight: 500;
  }
  .strata-title--level-1 {
    font: var(--strata-type-headline-large) var(--strata-font-serif);
  }
  .strata-title--level-2 {
    font: var(--strata-type-headline-medium) var(--strata-font-serif);
  }
  .strata-title--level-3 {
    font: var(--strata-type-headline-small) var(--strata-font-serif);
  }
  .strata-title--level-4 {
    font: var(--strata-type-title-large) var(--strata-font-serif);
  }
  .strata-title--level-5 {
    font: var(--strata-type-title-medium) var(--strata-font-serif);
  }
  .strata-title--level-6 {
    font: var(--strata-type-title-small) var(--strata-font-serif);
  }
  .strata-avatar {
    width: 40px;
    height: 40px;
    border-radius: var(--strata-radius-small);
    overflow: hidden;
    display: grid;
    place-items: center;
    background: var(--strata-color-surface-subtle);
    font-weight: 700;
  }
  .strata-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  nav ol {
    display: flex;
    gap: 8px;
    padding: 0;
    margin: 0;
    list-style: none;
    align-items: center;
    flex-wrap: wrap;
    font: var(--strata-type-label-medium) var(--strata-font-mono);
  }
  .strata-control-group {
    display: flex;
    gap: 8px;
    flex-direction: row;
  }
  :host([orientation="vertical"]) .strata-control-group {
    flex-direction: column;
  }
  .strata-menu {
    min-width: 180px;
    padding: 4px;
    border-radius: var(--strata-component-radius);
    background: var(--strata-color-surface-raised);
  }
  .strata-menu button {
    display: flex;
    width: 100%;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border: 0;
    background: transparent;
    color: inherit;
    text-align: left;
    border-radius: var(--strata-radius-small);
  }
  .strata-menu button:hover {
    background: var(--strata-color-surface-subtle);
  }
  .strata-nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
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
    padding: 8px 10px;
    border: var(--strata-border-medium) solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-medium);
    background: var(--strata-color-surface-default);
  }
  .strata-field[data-density="compact"] {
    min-height: 36px;
    padding: 5px 10px;
  }
  .strata-field[data-density="compact"] input {
    font: var(--strata-type-label-medium) var(--strata-font-sans);
  }
  :host([disabled]) .strata-field,
  :host(:disabled) .strata-field {
    opacity: 0.45;
  }
  .strata-field-wrapper {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }
  /* VIS-04: breathing room between stacked fields (labels, hints, errors). */
  .strata-field-stack,
  form .strata-field-wrapper + .strata-field-wrapper {
    margin-top: var(--strata-space-3);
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
  .strata-field select[aria-invalid="true"] {
    border-color: var(--strata-color-status-error);
  }
  .strata-field input {
    border: 0;
    outline: 0;
    min-width: 0;
    flex: 1;
    background: transparent;
    color: inherit;
  }
  .strata-tooltip {
    position: relative;
    display: inline-flex;
  }
  .strata-tooltip [role="tooltip"] {
    position: absolute;
    z-index: 10;
    bottom: calc(100% + 6px);
    left: 50%;
    transform: translateX(-50%);
    padding: 6px 8px;
    background: var(--strata-color-black);
    color: var(--strata-color-white);
    border-radius: var(--strata-radius-micro);
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
  }
  .strata-tooltip[data-open="true"] [role="tooltip"] {
    opacity: 1;
  }
  .strata-popover {
    padding: 12px;
    border-radius: var(--strata-component-radius);
    background: var(--strata-color-surface-raised);
    box-shadow: var(--strata-shadow-popover);
  }
  .strata-drawer,
  .strata-bottom-sheet {
    background: var(--strata-color-surface-raised);
    padding: 16px;
    box-shadow: var(--strata-shadow-modal);
  }
  .strata-drawer {
    position: fixed;
    inset: 0 auto 0 0;
    width: min(88vw, 360px);
    z-index: 100;
  }
  .strata-bottom-sheet {
    position: fixed;
    inset: auto 0 0;
    z-index: 100;
    border-radius: var(--strata-radius-large) var(--strata-radius-large) 0 0;
  }
  .strata-drawer header,
  .strata-bottom-sheet header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .strata-drawer header button,
  .strata-bottom-sheet header button {
    display: inline-grid;
    place-items: center;
    flex: 0 0 auto;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: var(--strata-radius-small);
    background: transparent;
    color: var(--strata-color-text-secondary);
  }
  .strata-drawer header button:hover,
  .strata-bottom-sheet header button:hover {
    background: var(--strata-color-surface-hover);
    color: var(--strata-color-text-primary);
  }
  .strata-drawer header button:focus-visible,
  .strata-bottom-sheet header button:focus-visible {
    outline: 2px solid var(--strata-color-focus-ring);
    outline-offset: 2px;
  }
  .strata-drawer header button iconify-icon,
  .strata-bottom-sheet header button iconify-icon {
    font-size: 16px;
  }
  .strata-tag button,
  .strata-stepper button {
    border: 0;
    background: transparent;
    color: inherit;
  }
  .strata-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 28px;
    padding: 4px 8px;
    border-radius: var(--strata-component-radius);
    background: var(--strata-color-surface-subtle);
    font: var(--strata-type-label-medium) var(--strata-font-mono);
  }
  .strata-list {
    display: grid;
  }
  .strata-list-item {
    padding: 12px 0;
    border-bottom: 1px solid var(--strata-color-border-subtle);
  }
  .strata-list-item strong,
  .strata-list-item span {
    display: block;
  }
  .strata-list-item span {
    color: var(--strata-color-text-secondary);
  }
  .strata-spinner {
    display: inline-block;
    width: 20px;
    height: 20px;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: strata-spin 0.7s linear infinite;
  }
  .strata-file-upload {
    min-height: 100px;
    border: var(--strata-border-medium) dashed var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-medium);
    padding: 16px;
    justify-content: center;
    cursor: pointer;
  }
  .strata-file-upload input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
  .strata-stepper {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-small);
    padding: 4px;
  }
  .strata-stepper button {
    width: 32px;
    height: 32px;
  }
  .strata-stepper__value {
    min-width: 2ch;
    text-align: center;
    font: var(--strata-type-numeric-small) var(--strata-font-mono);
    font-variant-numeric: tabular-nums;
  }
  .strata-number-field__input {
    font-family: var(--strata-font-mono);
    font-variant-numeric: tabular-nums;
  }
  @keyframes strata-spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export abstract class StrataElement extends LitElement {
  static styles = [strataComponentStyles];
  @property({ type: String, reflect: true }) size:
    "micro" | "small" | "medium" | "large" | "hero" = "medium";
  @property({ type: String }) tone = "neutral";

  /** Effective STRATA language for this element (nearest `lang`, else `en`). */
  get strataLang(): string {
    return strataLangFor(this);
  }

  /** Translate an internal UI string; explicit props always win over this. */
  protected t(key: string, vars?: Record<string, string | number>): string {
    return strataT(key, this.strataLang, vars);
  }
}
