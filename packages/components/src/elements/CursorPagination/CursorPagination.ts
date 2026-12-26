import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import { safeHref } from "../../utils/items.js";

/**
 * Server-driven cursor navigation. URLs and range are supplied by the host;
 * this element never creates, decodes or predicts cursors.
 */
@customElement("strata-cursor-pagination")
export class StrataCursorPagination extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    css`
      nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
      }
      .range {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      .links {
        display: flex;
        gap: 8px;
      }
      a {
        display: inline-flex;
        align-items: center;
        min-height: var(--strata-control-height-small);
        padding: 0 12px;
        border: var(--strata-border-small) solid
          var(--strata-color-border-strong);
        border-radius: var(--strata-radius-medium);
        color: var(--strata-color-text-primary);
        text-decoration: none;
      }
      a:hover {
        background: var(--strata-color-surface-hover);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String }) range = "";
  @property({ type: String, attribute: "previous-href" }) previousHref = "";
  @property({ type: String, attribute: "next-href" }) nextHref = "";
  @property({ type: String, attribute: "previous-label" }) previousLabel = "";
  @property({ type: String, attribute: "next-label" }) nextLabel = "";

  render() {
    const previous = safeHref(this.previousHref);
    const next = safeHref(this.nextHref);
    return html`
      <nav aria-label=${this.label || this.t("nav.pagination")}>
        ${this.range ? html`<span class="range">${this.range}</span>` : ""}
        <div class="links">
          ${
            previous
              ? html`<a rel="prev" href=${previous}
                  >${this.previousLabel || this.t("common.previous")}</a
                >`
              : ""
          }
          ${
            next
              ? html`<a rel="next" href=${next}
                  >${this.nextLabel || this.t("common.next")}</a
                >`
              : ""
          }
        </div>
        <slot></slot>
      </nav>
    `;
  }
}
