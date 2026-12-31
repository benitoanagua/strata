import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

@customElement("strata-spinner")
export class StrataSpinner extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      .strata-spinner {
        display: inline-block;
        width: 20px;
        height: 20px;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: strata-spin 0.7s linear infinite;
      }

      :host([size="small"]) .strata-spinner {
        width: 14px;
        height: 14px;
      }
      :host([size="large"]) .strata-spinner {
        width: 28px;
        height: 28px;
      }

      @keyframes strata-spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .strata-spinner {
          animation: none;
        }
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String, reflect: true }) size:
    "small" | "medium" | "large" = "medium";
  /** Hide the spinner when a parent already exposes the busy state. */
  @property({ type: Boolean, reflect: true }) decorative = false;

  render() {
    return html`<span
      class="strata-spinner"
      role=${this.decorative ? nothing : "status"}
      aria-label=${this.decorative ? nothing : this.label || this.t("common.loading")}
      aria-hidden=${this.decorative ? "true" : nothing}
    ></span>`;
  }
}
