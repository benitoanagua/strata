import { html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Page header with breadcrumb, semantic heading, description, metadata and
 * actions. Use the default size for editorial hierarchy and small/micro for
 * operational screens. Existing named slots remain stable.
 */
@customElement("strata-page-header")
export class StrataPageHeader extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .strata-page-header {
        display: grid;
        gap: var(--strata-space-2);
      }
      .strata-page-header__breadcrumb {
        min-width: 0;
        font: var(--strata-type-label-medium) var(--strata-font-mono);
        color: var(--strata-color-text-secondary);
      }
      .strata-page-header__row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--strata-space-3);
        flex-wrap: wrap;
      }
      .strata-page-header__copy {
        min-width: 0;
      }
      .strata-page-header__heading {
        margin: 0;
        font: var(--strata-type-display-medium) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
        letter-spacing: -0.025em;
        line-height: 1.08;
        text-wrap: balance;
      }
      :host([size="small"]) .strata-page-header__heading {
        font: var(--strata-type-headline-small) var(--strata-font-serif);
        letter-spacing: -0.01em;
      }
      :host([size="micro"]) .strata-page-header__heading {
        font: var(--strata-type-title-large) var(--strata-font-sans);
        letter-spacing: 0;
      }
      .strata-page-header__sub {
        max-width: 68ch;
        margin: var(--strata-space-2) 0 0;
        font: var(--strata-type-body-medium) var(--strata-font-serif);
        color: var(--strata-color-text-secondary);
        text-wrap: pretty;
      }
      .strata-page-header__meta {
        margin-top: var(--strata-space-2);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .strata-page-header__actions {
        display: flex;
        align-items: center;
        gap: var(--strata-space-2);
        flex-wrap: wrap;
      }
      /* The display rules above would defeat the hidden attribute. */
      .strata-page-header__breadcrumb[hidden],
      .strata-page-header__meta[hidden],
      .strata-page-header__actions[hidden] {
        display: none;
      }
      @media (max-width: 640px) {
        .strata-page-header__row {
          flex-direction: column;
        }
        .strata-page-header__actions {
          width: 100%;
        }
      }
    `,
  ];

  @property({ type: String }) heading = "";
  @property({ type: String }) subheading = "";
  /** Heading level 1–6; defaults to a real `<h1>`. */
  @property({ type: Number }) level = 1;
  /** Editorial hierarchy (`large`), compact operational heading (`small`), or dense toolbar context (`micro`). */
  @property({ type: String, reflect: true }) size: "large" | "small" | "micro" =
    "large";

  /*
   * Empty slot wrappers would still consume grid rows and margins, so the
   * chrome around each named slot is hidden until real content is assigned.
   * The slots themselves always render so `slotchange` can fire.
   */
  @state() private hasBreadcrumb = false;
  @state() private hasMeta = false;
  @state() private hasActions = false;

  private onSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    const has = slot.assignedElements({ flatten: true }).length > 0;
    if (slot.name === "breadcrumb") this.hasBreadcrumb = has;
    else if (slot.name === "meta") this.hasMeta = has;
    else if (slot.name === "actions") this.hasActions = has;
  };

  render() {
    const level = Math.min(6, Math.max(1, Number(this.level) || 1));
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
    return html`<div class="strata-page-header">
      <div
        class="strata-page-header__breadcrumb"
        ?hidden=${!this.hasBreadcrumb}
      >
        <slot name="breadcrumb" @slotchange=${this.onSlotChange}></slot>
      </div>
      <div class="strata-page-header__row">
        <div class="strata-page-header__copy">
          ${headingEl}
          ${this.subheading ? html`<p class="strata-page-header__sub">${this.subheading}</p>` : nothing}
          <div class="strata-page-header__meta" ?hidden=${!this.hasMeta}>
            <slot name="meta" @slotchange=${this.onSlotChange}></slot>
          </div>
        </div>
        <div class="strata-page-header__actions" ?hidden=${!this.hasActions}>
          <slot name="actions" @slotchange=${this.onSlotChange}></slot>
        </div>
      </div>
    </div>`;
  }
}
