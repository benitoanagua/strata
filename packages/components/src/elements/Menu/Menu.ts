import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/** Sidebar navigation. Uses standard link tab order, not ARIA command-menu semantics. */
@customElement("strata-menu")
export class StrataMenu extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      .strata-menu {
        display: grid;
        align-content: start;
        gap: var(--strata-space-1);
        min-width: 180px;
        padding: var(--strata-space-2);
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
      }
      .strata-menu[hidden] {
        display: none;
      }
      /*
       * The plain variant drops the card chrome so the menu can live inside
       * another surface (drawer panel, app-shell sidebar) without a nested
       * card. Items keep their own padding, states and focus treatment.
       */
      :host([variant="plain"]) .strata-menu {
        width: 100%;
        min-width: 0;
        padding: 0;
        border: 0;
        border-radius: 0;
        background: transparent;
      }
    `,
  ];
  @property({ type: Boolean, reflect: true }) open = true;
  @property() label = "";
  /** `default` renders the standalone card surface; `plain` integrates into a parent surface. */
  @property({ type: String, reflect: true }) variant: "default" | "plain" =
    "default";
  render() {
    return html`<nav
      class="strata-menu"
      aria-label=${this.label || this.t("control.menuSidebar")}
      ?hidden=${!this.open}
    >
      <slot></slot>
    </nav>`;
  }
}
