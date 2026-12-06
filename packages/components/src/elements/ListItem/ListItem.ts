import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

@customElement("strata-list-item")
export class StrataListItem extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      div[role="listitem"] {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        gap: var(--strata-space-3);
        min-width: 0;
        padding: var(--_item-padding, var(--strata-space-3)) 0;
      }
      .content {
        display: grid;
        gap: var(--strata-space-1);
        min-width: 0;
      }
      strong {
        color: var(--strata-color-text-primary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      .description {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      .meta {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      a {
        color: inherit;
        text-decoration: none;
      }
      a:hover strong {
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      a:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 3px;
        border-radius: var(--strata-radius-small);
      }
      .leading,
      .trailing {
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--strata-color-text-secondary);
      }
      ::slotted([slot="leading"]) {
        max-width: 2.5rem;
        max-height: 2.5rem;
      }
      ::slotted([slot="trailing"]) {
        flex-shrink: 0;
      }
      @container (max-width: 28rem) {
        div[role="listitem"] {
          gap: var(--strata-space-2);
        }
      }
    `,
  ];
  @property({ type: String }) title = "";
  @property({ type: String }) description = "";
  @property({ type: String }) href = "";
  @property({ type: String }) meta = "";
  /** Optional search term wrapped in <mark> inside title/description (text only). */
  @property({ type: String }) highlight = "";
  private mark(text: string): unknown {
    const term = this.highlight.trim();
    if (!term || !text) return text;
    const i = text.toLowerCase().indexOf(term.toLowerCase());
    if (i < 0) return text;
    return [
      text.slice(0, i),
      html`<mark>${text.slice(i, i + term.length)}</mark>`,
      text.slice(i + term.length),
    ];
  }
  render() {
    const body = html`<span class="content">
      ${this.title ? html`<strong>${this.mark(this.title)}</strong>` : nothing}
      ${this.description ? html`<span class="description">${this.mark(this.description)}</span>` : nothing}
      ${this.meta ? html`<span class="meta">${this.meta}</span>` : nothing}
      <slot></slot>
    </span>`;
    return html`<div role="listitem">
      <span class="leading"><slot name="leading"></slot></span>
      ${this.href ? html`<a href=${this.href}>${body}</a>` : body}
      <span class="trailing"><slot name="trailing"></slot></span>
    </div>`;
  }
}
