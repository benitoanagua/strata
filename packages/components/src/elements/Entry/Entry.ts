import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import "../Badge/Badge.js";
import "../Meta/Meta.js";
import { parseItems, safeHref } from "../../utils/items.js";

/**
 * Listing row for articles, search results, category pages and recent
 * changes. Lighter than `strata-card`: no frame, only a bottom filete.
 */
@customElement("strata-entry")
export class StrataEntry extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      article {
        display: grid;
        grid-template-columns: 1fr;
        gap: var(--strata-space-3);
        padding: var(--strata-space-3) 0;
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
      }
      :host([layout="inline"]) article {
        grid-template-columns: minmax(96px, 30%) 1fr;
        align-items: start;
      }
      :host([layout="inline"][media-end]) article {
        grid-template-columns: 1fr minmax(96px, 30%);
      }
      :host([layout="inline"][media-end]) .media {
        order: 2;
      }
      .media img {
        display: block;
        width: 100%;
        aspect-ratio: 4 / 3;
        object-fit: cover;
        border-radius: var(--strata-radius-small);
      }
      .body {
        display: grid;
        gap: var(--strata-space-2);
        min-width: 0;
      }
      h3 {
        margin: 0;
        font: var(--strata-type-title-large) var(--strata-font-serif);
      }
      h3 a {
        color: inherit;
        text-decoration: none;
      }
      h3 a:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      h3 a:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .excerpt {
        margin: 0;
        font: var(--strata-type-reading-small) var(--strata-font-serif);
        color: var(--strata-color-text-secondary);
      }
      /* Badge group: same rhythm contract as .strata-badge-group — flex gap
         owns row and column separation, never line-height. */
      .tags {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        align-content: flex-start;
        gap: var(--strata-space-2);
      }
      mark {
        color: inherit;
        background: var(--strata-color-surface-selected);
        border-radius: var(--strata-radius-small);
        padding-inline: 2px;
      }
    `,
  ];
  @property({ type: String }) heading = "";
  @property({ type: String }) href = "";
  @property({ type: String }) excerpt = "";
  /** Plain-text term to emphasize in heading and excerpt; never treated as markup. */
  @property({ type: String }) highlight = "";
  @property({ type: String }) category = "";
  @property({ type: String }) author = "";
  @property({ type: String }) date = "";
  @property({ type: String }) meta = "";
  @property({ type: String }) tags = "";
  @property({ type: String }) image = "";
  @property({ type: String, attribute: "image-alt" }) imageAlt = "";
  @property({ type: String, reflect: true }) layout: "inline" | "stacked" =
    "stacked";
  @property({ type: Boolean, reflect: true, attribute: "media-end" })
  mediaEnd = false;

  private renderHighlighted(value: string) {
    const term = this.highlight.trim();
    if (!term) return value;
    const lower = value.toLocaleLowerCase();
    const needle = term.toLocaleLowerCase();
    const parts = [];
    let cursor = 0;
    let index = lower.indexOf(needle);
    while (index !== -1) {
      if (index > cursor) parts.push(value.slice(cursor, index));
      parts.push(html`<mark>${value.slice(index, index + term.length)}</mark>`);
      cursor = index + term.length;
      index = lower.indexOf(needle, cursor);
    }
    if (cursor < value.length) parts.push(value.slice(cursor));
    return parts.length ? parts : value;
  }

  render() {
    const href = safeHref(this.href);
    const src = safeHref(this.image);
    const metaItems = [this.date, this.author, ...this.meta.split("|")]
      .map((s) => s.trim())
      .filter(Boolean);
    const tagItems = parseItems(this.tags);
    return html`<article>
      ${
        src
          ? html`<div class="media">
              <img src=${src} alt=${this.imageAlt} loading="lazy" />
            </div>`
          : ""
      }
      <div class="body">
        ${
          this.category
            ? html`<div class="kicker">
                <strata-badge label=${this.category} hue="auto"></strata-badge>
              </div>`
            : ""
        }
        <h3>
          ${href ? html`<a href=${href}>${this.renderHighlighted(this.heading)}</a>` : this.renderHighlighted(this.heading)}
        </h3>
        ${this.excerpt ? html`<p class="excerpt">${this.renderHighlighted(this.excerpt)}</p>` : ""}
        ${
          metaItems.length
            ? html`<strata-meta
                label=${this.t("common.details")}
                .items=${metaItems}
              ></strata-meta>`
            : ""
        }
        ${
          tagItems.length
            ? html`<div
                class="tags"
                role="group"
                aria-label=${this.t("control.entryTags")}
              >
                ${tagItems.map((item) => html`<strata-badge label=${item.label} hue="auto" href=${item.href || ""}></strata-badge>`)}
              </div>`
            : ""
        }
        <slot></slot>
      </div>
    </article>`;
  }
}
