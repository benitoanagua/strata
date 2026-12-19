import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";

/** Editorial annotation anchored by the host to a stable content fragment. */
@customElement("strata-annotation")
export class StrataAnnotation extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      aside {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-border-strong);
        padding: 8px 12px;
        display: grid;
        gap: 6px;
      }
      header,
      .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 4px 10px;
      }
      header {
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
      .meta {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-mono);
      }
      p {
        margin: 0;
      }
      a {
        color: var(--strata-color-action-primary);
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property({ type: String }) author = "";
  @property({ type: String }) date = "";
  @property({ type: String, attribute: "date-time" }) dateTime = "";
  @property({ type: String }) status = "";
  @property({ type: String }) href = "";
  render() {
    const href = safeHref(this.href);
    return html`<aside
      aria-label=${this.label || this.t("editorial.annotation")}
    >
      <header>
        ${this.label || this.t("editorial.annotation")}${this.status ? html`<span> · ${this.status}</span>` : nothing}
      </header>
      <div><slot></slot></div>
      <div class="meta">
        ${this.author ? html`<span>${this.author}</span>` : nothing}
        ${this.date ? html`<time datetime=${this.dateTime || this.date}>${this.date}</time>` : nothing}
        ${href ? html`<a href=${href}>${this.t("editorial.viewAnchor")}</a>` : nothing}
      </div>
    </aside>`;
  }
}
