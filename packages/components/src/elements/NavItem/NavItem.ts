import { LitElement, html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { navigationItemStyles } from "../../utils/interaction-styles.js";

@customElement("strata-nav-item")
export class StrataNavItem extends LitElement {
  static styles = [
    navigationItemStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .strata-nav-item {
        display: inline-flex;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-large) var(--strata-font-sans);
      }
      .strata-nav-item:hover {
        color: var(--strata-color-text-primary);
      }
      @media (max-width: 640px) {
        :host {
          width: 100%;
        }
        .strata-nav-item {
          display: flex;
          width: 100%;
        }
      }
    `,
  ];
  @property({ type: Boolean, reflect: true }) selected = false;
  @property() label = "";
  @property() href = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  focus() {
    this.renderRoot.querySelector<HTMLElement>("a,button")?.focus();
  }
  render() {
    const content = html`<slot>${this.label}</slot>`;
    return this.href && !this.disabled
      ? html`<a
          class="strata-navigation-item strata-nav-item"
          href=${this.href}
          aria-current=${this.selected ? "page" : nothing}
          >${content}</a
        >`
      : html`<button
          class="strata-navigation-item strata-nav-item"
          type="button"
          ?disabled=${this.disabled}
          aria-current=${this.selected ? "page" : nothing}
        >
          ${content}
        </button>`;
  }
}
