import { html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Responsive row for 1–3 sibling controls. `columns` picks the desktop
 * column count; below 640px the row always collapses to a single column.
 */
@customElement("strata-form-row")
export class StrataFormRow extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .strata-form-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      :host([columns="2"]) .strata-form-row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      :host([columns="3"]) .strata-form-row {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      @media (max-width: 640px) {
        .strata-form-row,
        :host([columns="2"]) .strata-form-row,
        :host([columns="3"]) .strata-form-row {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ];

  /** Desktop column count: 1, 2 or 3 (any other value renders 1). */
  @property({ type: Number, reflect: true }) columns = 1;

  render() {
    return html`<div class="strata-form-row"><slot></slot></div>`;
  }
}
