import { html, css } from "lit";
import { customElement } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Form action bar (submit/cancel). Aligned to the end on desktop; on mobile
 * it stacks in a single column preserving DOM order, so the primary action
 * stays in a predictable place.
 */
@customElement("strata-form-actions")
export class StrataFormActions extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .strata-form-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
      }
      @media (max-width: 640px) {
        .strata-form-actions {
          flex-direction: column;
          align-items: stretch;
        }
      }
    `,
  ];

  render() {
    return html`<div class="strata-form-actions"><slot></slot></div>`;
  }
}
