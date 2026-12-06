import { html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

export type StrataEmptyStateVariant = "default" | "compact" | "inline";

/**
 * Empty state: optional Carbon icon, title (prop or `title` slot),
 * description (default slot) and actions (`actions` slot).
 *
 * Slot-based, so server-rendered light DOM is readable before `strata.js`
 * upgrades the element. No live region and no role: plain content.
 */
@customElement("strata-empty-state")
export class StrataEmptyState extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      .strata-empty-state {
        display: grid;
        justify-items: center;
        gap: 8px;
        padding: 32px 16px;
        text-align: center;
      }
      :host([variant="compact"]) .strata-empty-state {
        gap: 4px;
        padding: 12px;
      }
      .strata-empty-state__icon iconify-icon {
        font-size: 32px;
        color: var(--strata-color-text-secondary);
      }
      :host([variant="compact"]) .strata-empty-state__icon iconify-icon {
        font-size: 20px;
      }
      .strata-empty-state__title {
        margin: 0;
        font: var(--strata-type-title-medium) var(--strata-font-serif);
        font-weight: 500;
        color: var(--strata-color-text-primary);
      }
      :host([variant="compact"]) .strata-empty-state__title {
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        font-weight: 700;
      }
      .strata-empty-state__description {
        margin: 0;
        max-width: 60ch;
        font: var(--strata-type-body-medium) var(--strata-font-serif);
        color: var(--strata-color-text-secondary);
      }
      :host([variant="compact"]) .strata-empty-state__description {
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      :host([align="start"]) .strata-empty-state {
        justify-items: start;
        text-align: start;
      }
      :host([variant="inline"]) .strata-empty-state {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: var(--strata-space-3);
        padding: var(--strata-space-2) 0;
        text-align: start;
      }
      :host([variant="inline"]) .strata-empty-state__icon iconify-icon {
        font-size: 24px;
      }
      .strata-empty-state__actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin-top: 8px;
      }
      .strata-empty-state__title:not([data-filled]),
      .strata-empty-state__description:not([data-filled]),
      .strata-empty-state__actions:not([data-filled]),
      .strata-empty-state__icon:not([data-filled]) {
        display: none;
      }
    `,
  ];

  @property({ type: String, reflect: true }) variant: StrataEmptyStateVariant =
    "default";
  @property() title = "";
  /** Carbon icon name (`carbon:*`); invalid names render nothing. */
  @property() icon = "";

  @state() private filled = new Set<string>();

  private track = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    const name = slot.name || "default";
    const has = slot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || node.textContent?.trim());
    const next = new Set(this.filled);
    if (has) next.add(name);
    else next.delete(name);
    this.filled = next;
  };

  private renderIcon() {
    if (this.icon) {
      if (!this.icon.startsWith("carbon:")) return nothing;
      return html`<span class="strata-empty-state__icon" data-filled
        ><iconify-icon icon=${this.icon} aria-hidden="true"></iconify-icon
      ></span>`;
    }
    return html`<span
      class="strata-empty-state__icon"
      ?data-filled=${this.filled.has("icon")}
      ><slot name="icon" @slotchange=${this.track}></slot
    ></span>`;
  }

  render() {
    const hasTitle = Boolean(this.title) || this.filled.has("title");
    return html`<div class="strata-empty-state">
      ${this.renderIcon()}
      <h2 class="strata-empty-state__title" ?data-filled=${hasTitle}>
        ${
          this.title ||
          html`<slot name="title" @slotchange=${this.track}></slot>`
        }
      </h2>
      <div
        class="strata-empty-state__description"
        ?data-filled=${this.filled.has("default")}
      >
        <slot @slotchange=${this.track}></slot>
      </div>
      <div
        class="strata-empty-state__actions"
        ?data-filled=${this.filled.has("actions")}
      >
        <slot name="actions" @slotchange=${this.track}></slot>
      </div>
    </div>`;
  }
}
