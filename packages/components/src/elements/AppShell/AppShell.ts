import { html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Application shell: banner header, navigation sidebar and main content.
 * SSR-first: the document remains readable without JavaScript. At desktop
 * widths the sidebar becomes a persistent rail; on narrow screens it becomes
 * an accessible drawer.
 *
 * Slots: `header` (banner), `sidebar` (navigation), `skip` optional,
 * default (main content). `collapsible="auto|never"` controls the mobile drawer.
 */
@customElement("strata-app-shell")
export class StrataAppShell extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-height: 100%;
      }
      .strata-shell {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "header" "toggle" "sidebar" "main";
        min-height: 100vh;
      }
      .strata-shell__header {
        grid-area: header;
        position: relative;
        z-index: 2;
        min-width: 0;
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        background: var(--strata-color-surface-page);
      }
      .strata-shell__sidebar {
        grid-area: sidebar;
        min-width: 0;
        padding: var(--strata-space-4) var(--strata-space-3);
        background: var(--strata-color-surface-page);
      }
      .strata-shell__main {
        grid-area: main;
        min-width: 0;
        min-height: calc(100vh - 4rem);
        padding: clamp(var(--strata-space-4), 3vw, var(--strata-space-8));
        background: var(--strata-color-surface-page);
      }
      .strata-shell__skip {
        position: absolute;
        left: -9999px;
        top: 0;
        z-index: 100;
        padding: var(--strata-space-2) var(--strata-space-3);
        background: var(--strata-color-surface-raised);
        color: var(--strata-color-text-primary);
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
      }
      .strata-shell__skip:focus {
        left: var(--strata-space-2);
        top: var(--strata-space-2);
      }
      .strata-shell__backdrop {
        display: none;
      }
      .strata-shell__toggle {
        display: none;
      }
      @media (min-width: 900px) {
        .strata-shell {
          grid-template-columns:
            var(--strata-layout-sidebar-width, 16rem)
            minmax(0, 1fr);
          grid-template-areas: "header header" "sidebar main";
        }
        .strata-shell__sidebar {
          position: sticky;
          top: 0;
          align-self: start;
          height: 100vh;
          overflow: auto;
          border-inline-end: var(--strata-border-small) solid
            var(--strata-color-border-subtle);
        }
      }
      @media (max-width: 899px) {
        :host([collapsible="auto"]) .strata-shell__sidebar {
          display: none;
        }
        :host([collapsible="auto"])
          .strata-shell[sidebar-open]
          .strata-shell__sidebar {
          display: block;
          position: fixed;
          inset: 0 auto 0 0;
          width: min(20rem, 85vw);
          z-index: 90;
          background: var(--strata-color-surface-page);
          overflow: auto;
          padding: var(--strata-space-3);
          box-shadow: var(--strata-shadow-modal);
          border-inline-end: var(--strata-border-small) solid
            var(--strata-color-border-subtle);
        }
        :host([collapsible="auto"])
          .strata-shell[sidebar-open]
          .strata-shell__backdrop {
          display: block;
          position: fixed;
          inset: 0;
          z-index: 80;
          background: color-mix(
            in srgb,
            var(--strata-color-black) 24%,
            transparent
          );
        }
        :host([collapsible="auto"]) .strata-shell__toggle {
          display: inline-flex;
          grid-area: toggle;
          justify-self: start;
          align-items: center;
          gap: var(--strata-space-2);
          min-height: 40px;
          margin: var(--strata-space-2) var(--strata-space-3);
          padding: 6px 12px;
          border: var(--strata-border-small) solid
            var(--strata-color-border-subtle);
          border-radius: var(--strata-radius-small);
          background: var(--strata-color-surface-page);
          color: var(--strata-color-text-primary);
          cursor: pointer;
        }
      }
    `,
  ];

  /** `auto` collapses the sidebar into a drawer below 900 px; `never` keeps it stacked. */
  @property({ type: String, reflect: true }) collapsible: "auto" | "never" =
    "auto";
  /** Accessible label for the navigation landmark wrapping the sidebar slot. */
  @property({ type: String }) label = "";
  @state() private sidebarOpen = false;

  private toggleSidebar = () => {
    this.sidebarOpen = !this.sidebarOpen;
  };
  private closeSidebar = () => {
    this.sidebarOpen = false;
  };
  private onKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && this.sidebarOpen) this.closeSidebar();
  };

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("keydown", this.onKeydown);
  }
  disconnectedCallback() {
    document.removeEventListener("keydown", this.onKeydown);
    super.disconnectedCallback();
  }

  render() {
    const collapsible = this.collapsible === "auto";
    return html`<div class="strata-shell" ?sidebar-open=${this.sidebarOpen}>
      <header class="strata-shell__header">
        <a class="strata-shell__skip" href="#strata-shell-main"
          >${this.t("layout.skipToContent")}</a
        >
        <slot name="header"></slot>
      </header>
      ${
        collapsible
          ? html`<button
              class="strata-shell__toggle"
              type="button"
              aria-expanded=${this.sidebarOpen}
              aria-controls="strata-shell-sidebar"
              @click=${this.toggleSidebar}
            >
              <iconify-icon
                icon=${this.sidebarOpen ? "carbon:close" : "carbon:menu"}
                aria-hidden="true"
              ></iconify-icon>
              ${this.t("nav.open")}
            </button>`
          : nothing
      }
      <div
        class="strata-shell__backdrop"
        aria-hidden="true"
        @click=${this.closeSidebar}
      ></div>
      <nav
        class="strata-shell__sidebar"
        id="strata-shell-sidebar"
        aria-label=${this.label || this.t("nav.primary")}
      >
        <slot name="sidebar"></slot>
      </nav>
      <main class="strata-shell__main" id="strata-shell-main" tabindex="-1">
        <slot></slot>
      </main>
    </div>`;
  }
}
