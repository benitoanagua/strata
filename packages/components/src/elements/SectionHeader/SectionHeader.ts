import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Section title with a hairline rule; the part of the rule above the title
 * is drawn heavier. `heading › subheading`, optional trailing slot.
 *
 * Renders a real `<h2>`–`<h6>` element chosen by `level` (not
 * `role="heading"`), an optional `count` badge (no chevron — the subheading
 * chevron read as a breadcrumb crumb, see STRATA-CONSUMERS-MAMAYAWIKI VIS-02)
 * and a `rule`-less variant via `bare`.
 */
@customElement("strata-section-header")
export class StrataSectionHeader extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px;
      }
      .title {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin: 0;
        font: var(--strata-type-title-medium) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
      }
      :host(:not([bare])) .title {
        margin: calc(-1 * var(--strata-border-medium)) 0 0;
        padding-top: 8px;
        border-top: var(--strata-border-medium) solid
          var(--strata-color-border-strong);
      }
      :host(:not([bare])) header {
        border-top: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
      }
      .title__sub {
        color: var(--strata-color-text-secondary);
        font-weight: 400;
      }
      .count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 1.5em;
        padding: 0 var(--strata-space-1);
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        font-variant-numeric: tabular-nums;
        color: var(--strata-color-text-secondary);
      }
      :host([size="small"]) .title {
        font: var(--strata-type-title-small) var(--strata-font-serif);
      }
      :host([size="large"]) .title,
      :host([size="hero"]) .title {
        font: var(--strata-type-headline-small) var(--strata-font-serif);
      }
      .aside {
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
    `,
  ];
  @property({ type: String }) heading = "";
  @property({ type: String }) subheading = "";
  /** Optional count rendered as a neutral badge (never with a chevron). */
  @property({ type: String }) count = "";
  /** ARIA/HTML heading level (2–6). Renders a native `<hN>` element. */
  @property({ type: Number }) level = 2;
  /** `bare` removes the hairline rules above and beside the title. */
  @property({ type: Boolean, reflect: true }) bare = false;

  render() {
    const level = Math.min(6, Math.max(2, Number(this.level) || 2));
    const inner = html`<span>${this.heading}</span>
      ${this.count ? html`<span class="count">${this.count}</span>` : nothing}
      ${
        this.subheading
          ? html`<span class="title__sub">${this.subheading}</span>`
          : nothing
      }`;
    const title =
      level === 2
        ? html`<h2 class="title">${inner}</h2>`
        : level === 3
          ? html`<h3 class="title">${inner}</h3>`
          : level === 4
            ? html`<h4 class="title">${inner}</h4>`
            : level === 5
              ? html`<h5 class="title">${inner}</h5>`
              : html`<h6 class="title">${inner}</h6>`;
    return html`<header>
      ${title}
      <div class="aside"><slot></slot></div>
    </header>`;
  }
}
