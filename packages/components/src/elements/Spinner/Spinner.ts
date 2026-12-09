import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

@customElement("strata-spinner")
export class StrataSpinner extends StrataElement {
  static styles = [strataComponentStyles, css`\n    .strata-spinner { display: inline-block; width: 20px; height: 20px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: strata-spin 0.7s linear infinite; }\n    @keyframes strata-spin { to { transform: rotate(360deg); } }\n  `];
  @property({ type: String }) label = "";
  render() {
    return html`<span
      class="strata-spinner"
      role="status"
      aria-label=${this.label || this.t("common.loading")}
    ></span>`;
  }
}
