import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";
import { resolveHue, tagHueStyles, type TagHueInput } from "../../utils/hue.js";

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
  hue?: TagHueInput;
}

/** Read-only provenance chain; the host supplies authorized records only. */
@customElement("strata-provenance")
export class StrataProvenance extends StrataElement {
  static styles = [
    strataComponentStyles,
    tagHueStyles,
    css`
      ol {
        display: grid;
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: grid;
        grid-template-columns: 10px minmax(0, 1fr) auto;
        gap: 4px 12px;
        padding: 10px 8px;
        margin: 0 -8px;
        border-bottom: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
      }
      li:last-child {
        border-bottom: 0;
      }
      li:hover {
        background: var(--strata-color-surface-hover);
      }
      .marker {
        width: 8px;
        height: 8px;
        margin-top: 5px;
        border-radius: 50%;
        background: var(--_ink, var(--strata-color-text-secondary));
      }
      h3 {
        margin: 0;
        font: var(--strata-type-title-small) var(--strata-font-serif);
      }
      a {
        color: var(--strata-color-accent-link);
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
        color: var(--_ink, var(--strata-color-text-secondary));
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String }) hue: TagHueInput = "auto";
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
                    const hue = resolveHue(
                      item.hue ?? this.hue,
                      item.relation || item.kind || item.title,
                    );
                    return html`
                      <li class=${`strata-hue--${hue}`}>
                        <span class="marker" aria-hidden="true"></span>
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
