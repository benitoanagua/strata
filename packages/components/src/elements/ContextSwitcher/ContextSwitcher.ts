import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import { emitValueEvent } from "../../events.js";
import { arrayProp } from "../../utils/array-prop.js";

export interface StrataContextOption {
  label: string;
  value: string;
  disabled?: boolean;
}
@customElement("strata-context-switcher")
export class StrataContextSwitcher extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    css`
      :host {
        display: inline-block;
      }
      label {
        display: grid;
        gap: 4px;
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      select {
        min-height: 40px;
        min-width: 12rem;
        max-width: 100%;
        padding: 8px 32px 8px 10px;
        border: 1px solid var(--strata-color-border);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-raised);
        color: var(--strata-color-text-primary);
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property({ type: String }) value = "";
  @property({ type: String }) name = "context";
  @property({ attribute: false }) options: StrataContextOption[] = [];
  private changed(e: Event) {
    const value = (e.target as HTMLSelectElement).value;
    this.value = value;
    emitValueEvent(this, "strata-change", value);
  }
  render() {
    const options = arrayProp<StrataContextOption>(this.options);
    return html`<label
      >${this.label || this.t("control.select")}<select
        name=${this.name}
        .value=${this.value}
        @change=${this.changed}
      >
        ${options.map((o) => html`<option value=${o.value} ?disabled=${o.disabled} ?selected=${o.value === this.value}>${o.label}</option>`)}
        <slot></slot></select
    ></label>`;
  }
}
