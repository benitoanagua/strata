import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Responsive grid container for `strata-stat` items. `label` names the group
 * for assistive tech; `heading` optionally renders a visible section title.
 * Contains no domain logic — the host supplies the stats.
 */
@customElement("strata-stat-group")
export class StrataStatGroup extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      .group {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      }
      .heading {
        margin: 0 0 8px;
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String }) heading = "";

  render() {
    return html`
      <section aria-label=${this.label || this.heading || nothing}>
        ${
          this.heading
            ? html`<h2 class="heading">${this.heading}</h2>`
            : nothing
        }
        <div class="group"><slot></slot></div>
      </section>
    `;
  }
}
