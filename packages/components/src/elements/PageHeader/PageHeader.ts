import { html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Page header: breadcrumb row on top, a real `<h1>` title (headline/serif,
 * never display), optional subheading underneath, `meta` row and `actions`
 * aligned at the end. Breadcrumbs use `strata-breadcrumb` with an `<ol>` in
 * light DOM, so the slot keeps working with MamayaWiki's real usage.
 */
@customElement("strata-page-header")
export class StrataPageHeader extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      .strata-page-header {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: var(--strata-space-3);
        align-items: start;
      }
      .strata-page-header__breadcrumb {
        grid-column: 1 / -1;
        font: var(--strata-type-label-medium) var(--strata-font-mono);
        color: var(--strata-color-text-secondary);
      }
      .strata-page-header__content {
        min-width: 0;
      }
      .strata-page-header__heading {
        grid-row: 1;
        margin: 0;
        font: var(--strata-type-headline-medium) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
        line-height: 1.25;
      }
      .strata-page-header__sub {
        grid-row: 2;
        margin: 0;
        font: var(--strata-type-body-medium) var(--strata-font-serif);
        color: var(--strata-color-text-secondary);
      }
      .strata-page-header__meta {
        grid-row: 3;
        margin: 0;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .strata-page-header__actions {
        display: flex;
        align-items: center;
        gap: var(--strata-space-2);
        flex-wrap: wrap;
        justify-self: end;
        align-self: center;
      }
      @media (max-width: 640px) {
        .strata-page-header {
          grid-template-columns: 1fr;
        }
        .strata-page-header__actions {
          justify-self: start;
          margin-top: var(--strata-space-2);
        }
        .strata-page-header__heading,
        .strata-page-header__sub,
        .strata-page-header__meta {
          grid-row: auto;
        }
      }
    `,
  ];

  @property({ type: String }) heading = "";
  @property({ type: String }) subheading = "";
  /** Heading level 1–6; defaults to a real `<h1>`. */
  @property({ type: Number }) level = 1;

  render() {
    const level = Math.min(6, Math.max(1, Number(this.level) || 1));
    const tags = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;
    const tag = tags[level - 1];
    const headingEl =
      level === 1
        ? html`<h1 class="strata-page-header__heading">${this.heading}</h1>`
        : level === 2
          ? html`<h2 class="strata-page-header__heading">${this.heading}</h2>`
          : level === 3
            ? html`<h3 class="strata-page-header__heading">${this.heading}</h3>`
            : level === 4
              ? html`<h4 class="strata-page-header__heading">
                  ${this.heading}
                </h4>`
              : level === 5
                ? html`<h5 class="strata-page-header__heading">
                    ${this.heading}
                  </h5>`
                : html`<h6 class="strata-page-header__heading">
                    ${this.heading}
                  </h6>`;
    void tag;
    return html`<div class="strata-page-header">
      <div class="strata-page-header__breadcrumb">
        <slot name="breadcrumb"></slot>
      </div>
      <div class="strata-page-header__content">
        ${headingEl}
        ${
          this.subheading
            ? html`<p class="strata-page-header__sub">${this.subheading}</p>`
            : nothing
        }
        <div class="strata-page-header__meta"><slot name="meta"></slot></div>
      </div>
      <div class="strata-page-header__actions">
        <slot name="actions"></slot>
      </div>
    </div>`;
  }
}
