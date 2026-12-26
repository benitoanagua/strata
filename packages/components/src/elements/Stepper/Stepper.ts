import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

@customElement("strata-stepper")
export class StrataStepper extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`\n    .strata-stepper { display: inline-flex; align-items: center; gap: 12px; border: 1px solid var(--strata-color-border-strong); border-radius: var(--strata-radius-medium); padding: 4px; }\n    .strata-stepper button { width: var(--strata-control-height-small); height: var(--strata-control-height-small); border: 0; background: transparent; color: inherit; }\n    .strata-stepper__value { min-width: 2ch; text-align: center; font: var(--strata-type-numeric-small) var(--strata-font-mono); font-variant-numeric: tabular-nums; }\n  `,
  ];
  @property({ type: Number }) value = 0;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 10;
  render() {
    return html`<div class="strata-stepper">
      <button
        aria-label=${this.t("common.decrease")}
        @click=${() => {
          if (!this.disabled) this.value = Math.max(this.min, this.value - 1);
        }}
        ?disabled=${this.disabled}
      >
        <iconify-icon icon="carbon:subtract"></iconify-icon></button
      ><output class="strata-stepper__value">${this.value}</output
      ><button
        aria-label=${this.t("common.increase")}
        @click=${() => {
          if (!this.disabled) this.value = Math.min(this.max, this.value + 1);
        }}
        ?disabled=${this.disabled}
      >
        <iconify-icon icon="carbon:add"></iconify-icon>
      </button>
    </div>`;
  }
}
