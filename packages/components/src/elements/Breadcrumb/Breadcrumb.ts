import { html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { parseItems, safeHref } from "../../utils/items.js";

/**
 * Breadcrumb navigation. Two sources of truth:
 * - light DOM (`<ol><li><a>…`) rendered by the server — readable before
 *   `strata.js` upgrades the element (SSR-first);
 * - the `items` property (JSON or pipe-separated) as an alternative.
 * When both are present the light DOM wins.
 */
@customElement("strata-breadcrumb")
export class StrataBreadcrumb extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      a {
        color: var(--strata-color-accent-link);
      }
      a:hover {
        text-decoration: underline;
      }
      [aria-current="page"] {
        color: var(--strata-color-text-primary);
        font-weight: 700;
      }
      /*
       * The same layout applies to the shadow-rendered fallback <ol> (items
       * property) and to server-rendered light DOM projected through the
       * slot (SSR path). Separators stay presentational <span aria-hidden>.
       */
      ol,
      ::slotted(ol) {
        display: flex;
        gap: var(--strata-space-2);
        padding: 0;
        margin: 0;
        list-style: none;
        align-items: center;
        flex-wrap: wrap;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      li,
      ::slotted(li) {
        display: flex;
        align-items: center;
        gap: var(--strata-space-2);
      }
      ::slotted(a) {
        color: var(--strata-color-accent-link);
        text-decoration: none;
      }
      ::slotted(a:hover) {
        text-decoration: underline;
      }
      ::slotted([aria-current="page"]) {
        color: var(--strata-color-text-primary);
        font-weight: 700;
      }
    `,
  ];
  /** Pipe-separated labels or a JSON array of `{ label, href }`. */
  @property() items: string | unknown[] = "";
  @property({ type: String }) label = "";

  private markCurrentPage = () => {
    const slot = this.renderRoot?.querySelector<HTMLSlotElement>("slot");
    if (!slot) return;
    const list = slot
      .assignedElements({ flatten: true })
      .find((el) => el.tagName === "OL" || el.tagName === "NAV");
    if (!list) return;
    const items = Array.from(list.querySelectorAll("li"));
    const last = items[items.length - 1];
    if (!last) return;
    const target = last.querySelector("a, span") ?? (last as HTMLElement);
    if (!target.hasAttribute("aria-current")) {
      target.setAttribute("aria-current", "page");
    }
  };

  render() {
    const label = this.label || this.t("nav.breadcrumb");
    const items = parseItems(this.items);
    const last = items.length - 1;
    return html`<nav aria-label=${label}>
      <slot @slotchange=${this.markCurrentPage}>
        <ol>
          ${items.map(
            (item, i) =>
              html`<li>
                ${
                  item.href && i !== last
                    ? html`<a href=${safeHref(item.href)}>${item.label}</a>`
                    : html`<span aria-current=${i === last ? "page" : nothing}
                        >${item.label}</span
                      >`
                }${i < last ? html`<span aria-hidden="true">/</span>` : ""}
              </li>`,
          )}
        </ol>
      </slot>
    </nav>`;
  }
}
