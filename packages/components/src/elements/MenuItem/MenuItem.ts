import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { navigationItemStyles } from "../../utils/interaction-styles.js";

@customElement("strata-menu-item")
export class StrataMenuItem extends StrataElement {
  static styles = [
    strataComponentStyles,
    navigationItemStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .item {
        width: 100%;
        gap: var(--strata-space-2);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
      }
      iconify-icon {
        flex: 0 0 auto;
        font-size: var(--strata-icon-small);
      }
    `,
  ];
  @property() label = "";
  @property() icon = "";
  @property() href = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) selected = false;
  focus() {
    this.renderRoot.querySelector<HTMLElement>("a,button")?.focus();
  }
  render() {
    const content = html`${this.icon ? html`<iconify-icon icon=${this.icon} aria-hidden="true"></iconify-icon>` : ""}
      <span>${this.label || html`<slot></slot>`}</span>`;
    return this.href && !this.disabled
      ? html`<a
          class="strata-navigation-item item"
          href=${this.href}
          aria-current=${this.selected ? "page" : nothing}
          >${content}</a
        >`
      : html`<button
          class="strata-navigation-item item"
          type="button"
          ?disabled=${this.disabled}
          aria-current=${this.selected ? "page" : nothing}
        >
          ${content}
        </button>`;
  }
}
