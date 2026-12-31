import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import { safeHref } from "../../utils/items.js";

@customElement("strata-search-result")
export class StrataSearchResult extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    css`
      article {
        display: grid;
        gap: var(--strata-space-2);
        padding: var(--strata-space-3) 0;
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
      }
      h3,
      p {
        margin: 0;
      }
      h3 {
        font: var(--strata-type-title-large) var(--strata-font-serif);
      }
      a {
        color: inherit;
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      .category,
      .meta {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      .excerpt {
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      mark {
        background: var(--strata-color-surface-selected);
        color: inherit;
      }
    `,
  ];
  @property({ type: String }) title = "";
  @property({ type: String }) href = "";
  @property({ type: String }) excerpt = "";
  @property({ type: String }) highlight = "";
  @property({ type: String }) category = "";
  @property({ type: String }) metadata = "";
  private marked(value: string) {
    const term = this.highlight.trim();
    if (!term) return value;
    const lower = value.toLocaleLowerCase(),
      needle = term.toLocaleLowerCase();
    const chunks = [];
    let from = 0,
      at = lower.indexOf(needle);
    while (at >= 0) {
      if (at > from) chunks.push(value.slice(from, at));
      chunks.push(html`<mark>${value.slice(at, at + term.length)}</mark>`);
      from = at + term.length;
      at = lower.indexOf(needle, from);
    }
    if (from < value.length) chunks.push(value.slice(from));
    return chunks.length ? chunks : value;
  }
  render() {
    const href = safeHref(this.href);
    return html`<article>
      <div class="category">${this.category}</div>
      <h3>
        ${href ? html`<a href=${href}>${this.marked(this.title)}</a>` : this.marked(this.title)}
      </h3>
      ${this.excerpt ? html`<p class="excerpt">${this.marked(this.excerpt)}</p>` : ""}
      ${this.metadata ? html`<p class="meta">${this.metadata}</p>` : ""}<slot
      ></slot>
    </article>`;
  }
}
