import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";

/**
 * Editorial correction notice for wiki/article content. The body is slotted
 * trusted host markup; `date`/`author` render as metadata. Status is carried
 * by text and icon, never color alone.
 */
@customElement("strata-correction")
export class StrataCorrection extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      .correction {
        border: 1px solid var(--strata-color-border-subtle);
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-warning-accent);
        border-radius: var(--strata-radius-small);
        padding: 10px 12px;
        background: var(--strata-color-surface-subtle);
      }
      .head {
        display: flex;
        align-items: baseline;
        gap: 8px;
        flex-wrap: wrap;
      }
      .head h3 {
        margin: 0;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        font-weight: 600;
      }
      .meta {
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .meta a {
        color: var(--strata-color-text-secondary);
      }
      .body {
        margin-top: 6px;
        font: var(--strata-type-reading-small) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
      }
      .body ::slotted(*) {
        margin-top: 0;
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String }) date = "";
  @property({ type: String }) author = "";
  @property({ type: String }) href = "";

  render() {
    const meta = [this.date, this.author].filter(Boolean).join(" · ");
    const link = safeHref(this.href);
    return html`
      <aside
        class="correction"
        aria-label=${this.label || this.t("editorial.correction")}
      >
        <div class="head">
          <h3>${this.label || this.t("editorial.correction")}</h3>
          ${
            meta
              ? html`<span class="meta"
                  >${link ? html`<a href=${link}>${meta}</a>` : meta}</span
                >`
              : nothing
          }
        </div>
        <div class="body"><slot></slot></div>
      </aside>
    `;
  }
}
