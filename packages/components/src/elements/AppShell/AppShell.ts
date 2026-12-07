import { html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Application shell: banner header, collapsible sidebar navigation and main
 * content area. SSR-first — without JS it renders a single column that never
 * breaks; at ≥900 px it becomes two columns via `--strata-layout-sidebar-width`.
 *
 * Slots: `header` (banner), `sidebar` (navigation), `skip` optional,
 * default (main content). `collapsible="auto|never"` controls whether the
 * sidebar collapses into a drawer below 900 px.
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
        grid-template-areas:
          "header"
          "sidebar"
          "main";
        min-height: 100%;
        gap: 0;
        /* Responde al ancho del contenedor (quick views estrechas) y no solo
           al viewport, para que el modo móvil/drawer se active en cualquier
           contenedor angosto. */
        container-type: inline-size;
        container-name: shell;
      }
      .strata-shell__header {
        grid-area: header;
      }
      .strata-shell__sidebar {
        grid-area: sidebar;
        padding: var(--strata-space-3);
      }
      .strata-shell__main {
        grid-area: main;
        min-width: 0;
        padding: var(--strata-space-3);
        overflow: auto;
      }
      /* Skip link dentro del landmark banner (cabecera), nunca se retira. */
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
        left: 0;
      }
      /* Desktop: dos columnas con gutters de token. */
      @container (min-width: 900px) {
        .strata-shell {
          grid-template-columns:
            var(--strata-layout-sidebar-width, 16rem)
            minmax(0, 1fr);
          grid-template-areas:
            "header header"
            "sidebar main";
          gap: var(--strata-space-4);
        }
        .strata-shell__sidebar {
          border-inline-end: var(--strata-border-small) solid
            var(--strata-color-border-subtle);
        }
      }
      /* Móvil/drawer: sidebar oculta hasta que se abre. */
      @container (max-width: 899px) {
        :host([collapsible="auto"]) .strata-shell__sidebar {
          display: none;
        }
        :host([collapsible="auto"][sidebar-open]) .strata-shell__sidebar {
          display: block;
          position: fixed;
          inset: 0 auto 0 0;
          width: min(20rem, 85vw);
          z-index: 90;
          background: var(--strata-color-surface-page);
          overflow: auto;
          padding: var(--strata-space-3);
          border-inline-end: var(--strata-border-small) solid
            var(--strata-color-border-subtle);
        }
        :host([collapsible="auto"][sidebar-open]) .strata-shell__backdrop {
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
      }
      .strata-shell__backdrop {
        display: none;
      }
      .strata-shell__toggle {
        display: none;
      }
      @container (max-width: 899px) {
        :host([collapsible="auto"]) .strata-shell__toggle {
          display: inline-flex;
          align-items: center;
          gap: var(--strata-space-2);
          min-height: var(--strata-control-height-medium);
          padding: 6px 12px;
          border: var(--strata-border-small) solid
            var(--strata-color-border-subtle);
          border-radius: var(--strata-radius-medium);
          background: var(--strata-color-surface-page);
          color: var(--strata-color-text-primary);
          cursor: pointer;
        }
      }
      @container (min-width: 900px) {
        :host([collapsible="auto"]) .strata-shell__toggle {
          display: none;
        }
      }
    `,
  ];

  /** `auto` collapses the sidebar into a drawer below 900 px; `never` keeps it stacked. */
  @property({ type: String, reflect: true }) collapsible: "auto" | "never" =
    "auto";
  /** Accessible label for the nav landmark wrapping the sidebar slot. */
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
