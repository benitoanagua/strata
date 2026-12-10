import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";

export interface StrataProvenanceItem {
  id?: string;
  title: string;
  kind?: string;
  actor?: string;
  date?: string;
  dateTime?: string;
  relation?: string;
  status?: string;
  href?: string;
}

/** Read-only provenance chain; the host supplies authorized records only. */
@customElement("strata-provenance")
export class StrataProvenance extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      ol {
        display: grid;
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 8px 12px;
        padding: 10px 0;
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      h3 {
        margin: 0;
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
      a {
        color: var(--strata-color-action-primary);
        text-underline-offset: 3px;
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 10px;
        margin-top: 4px;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-mono);
      }
      .relation {
        align-self: start;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ attribute: false }) items: StrataProvenanceItem[] = [];

  private safeHref(value?: string) {
    if (!value) return "";

    try {
      const url = new URL(value, "https://strata.invalid");
      return ["http:", "https:"].includes(url.protocol) ? value : "";
    } catch {
      return value.startsWith("/") || value.startsWith("#") ? value : "";
    }
  }

  render() {
    const items = arrayProp<StrataProvenanceItem>(this.items);
    return html`
      <section aria-label=${this.label || this.t("common.provenance")}>
        ${
          items.length
            ? html`
                <ol>
                  ${items.map((item) => {
                    const href = this.safeHref(item.href);
                    return html`
                      <li>
                        <div>
                          <h3>
                            ${
                              href
                                ? html`<a href=${href}>${item.title}</a>`
                                : item.title
                            }
                          </h3>
                          <div class="meta">
                            ${item.kind ? html`<span>${item.kind}</span>` : nothing}
                            ${item.actor ? html`<span>${item.actor}</span>` : nothing}
                            ${
                              item.date
                                ? html`<time
                                    datetime=${item.dateTime || item.date}
                                    >${item.date}</time
                                  >`
                                : nothing
                            }
                            ${item.status ? html`<span>${item.status}</span>` : nothing}
                          </div>
                        </div>
                        ${
                          item.relation
                            ? html`<span class="relation"
                                >${item.relation}</span
                              >`
                            : nothing
                        }
                      </li>
                    `;
                  })}
                </ol>
              `
            : html`<slot></slot>`
        }
      </section>
    `;
  }
}
