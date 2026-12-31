import { html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import "../Drawer/Drawer.js";

/**
 * Container-query breakpoint shared by the CSS below and the JS that tracks
 * drawer mode: 56.25rem (900px at the default root font size).
 */
const SHELL_BREAKPOINT_REM = 56.25;

/**
 * Application shell: banner header, navigation sidebar and main content.
 * SSR-first: the document remains readable without JavaScript. When the
 * shell's own inline size reaches 56.25rem the sidebar becomes a persistent
 * rail; in narrower containers it becomes an accessible drawer (auto) or
 * stays stacked (never). Container queries — not media queries — drive the
 * switch, so embedded previews and panels respond to their real width.
 *
 * The mobile drawer is a real `strata-drawer`: it owns the backdrop, Escape
 * and backdrop dismissal, scroll lock, focus trap and focus restoration, so
 * the shell only mirrors its open state, keeps the background inert and
 * returns focus to the toggle when the drawer finishes hiding.
 *
 * Slots: `header` (banner contents), `sidebar` (navigation), `skip` optional,
 * default (main content). `collapsible="auto|never"` controls the mobile drawer.
 */
@customElement("strata-app-shell")
export class StrataAppShell extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        min-height: 100%;
        container-type: inline-size;
        container-name: strata-app-shell;
      }
      .strata-shell {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "header" "sidebar" "main";
        min-width: 0;
        min-height: 100vh;
        min-height: 100dvh;
      }
      .strata-shell__header {
        grid-area: header;
        position: relative;
        z-index: 2;
        min-width: 0;
        /* The drawer toggle lives inside the header row on narrow layouts,
           so the menu control never occupies its own strip below the banner. */
        display: flex;
        align-items: center;
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        background: var(--strata-color-surface-page);
      }
      slot[name="header"]::slotted(*) {
        flex: 1 1 auto;
        min-width: 0;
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
        min-height: calc(100dvh - 4rem);
        padding: clamp(var(--strata-space-4), 3vw, var(--strata-space-8));
        /* Container-query units keep padding proportional to the shell's
           real width when embedded in a narrow panel on a wide viewport. */
        padding: clamp(var(--strata-space-4), 3cqw, var(--strata-space-8));
        background: var(--strata-color-surface-page);
      }
      .strata-shell__skip {
        position: absolute;
        left: -9999px;
        top: 0;
        z-index: var(--strata-z-overlay-panel);
        padding: var(--strata-space-2) var(--strata-space-3);
        background: var(--strata-color-surface-raised);
        color: var(--strata-color-text-primary);
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
      }
      .strata-shell__skip:focus {
        inset-inline-start: var(--strata-space-2);
        top: var(--strata-space-2);
      }
      .strata-shell__skip:focus-visible,
      .strata-shell__toggle:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-shell__toggle {
        display: none;
        flex: none;
      }
      .strata-shell__toggle-label {
        white-space: nowrap;
      }
      .strata-shell__toggle {
        align-items: center;
        gap: var(--strata-space-2);
        min-height: var(--strata-space-10);
        padding: var(--strata-space-2) var(--strata-space-3);
        margin-inline-end: var(--strata-space-3);
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        cursor: pointer;
      }
      /*
       * The shell responds to its own inline size, not the viewport: embedded
       * previews and narrow panels get the single-column drawer layout even on
       * wide screens. Range syntax keeps the two queries disjoint at exactly
       * 56.25rem; browsers without container-query support keep the base
       * single-column stacked layout (collapsible="auto" degrades to "never").
       */
      @container strata-app-shell (width < 56.25rem) {
        :host([collapsible="auto"]) .strata-shell__sidebar {
          display: none;
        }
        :host([collapsible="auto"]) .strata-shell__toggle {
          display: inline-flex;
          /* Sit on the header's first row instead of centering against a
             possibly two-row banner (brand row + full-width search row). */
          align-self: flex-start;
          margin-block: var(--strata-space-2);
        }
      }
      @container strata-app-shell (width < 40rem) {
        /* Icon-only toggle: the text label would consume a third of a
           phone-width header; the accessible name comes from aria-label. */
        :host([collapsible="auto"]) .strata-shell__toggle-label {
          display: none;
        }
        :host([collapsible="auto"]) .strata-shell__toggle {
          padding-inline: var(--strata-space-2);
        }
      }
      @container strata-app-shell (width >= 56.25rem) {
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
          height: 100dvh;
          overflow: auto;
          border-inline-end: var(--strata-border-small) solid
            var(--strata-color-border-subtle);
        }
      }
    `,
  ];

  /** `auto` collapses the sidebar into a drawer when the shell is narrower than 56.25rem; `never` keeps it stacked. */
  @property({ type: String, reflect: true }) collapsible: "auto" | "never" =
    "auto";
  /** Accessible label for the navigation landmark wrapping the sidebar slot. */
  @property({ type: String }) label = "";
  @state() private sidebarOpen = false;
  /**
   * True while the shell is narrower than the breakpoint and `collapsible`
   * is `auto`, i.e. while the sidebar actually renders as an overlay drawer.
   * Tracked with a ResizeObserver so JS state never disagrees with the
   * container-query layout (assumed narrow until first measure, which also
   * keeps non-browser environments like jsdom on the drawer path).
   */
  @state() private drawerActive = true;
  /**
   * True while the drawer plays its exit transition after the layout grew
   * past the breakpoint: the element stays mounted (and keeps the sidebar
   * slot) until `drawer-hidden`, then the rail takes over.
   */
  @state() private drawerExiting = false;
  /**
   * True when the sidebar slot contains a `strata-menu`: the menu renders
   * its own navigation landmark, so the shell must not wrap it in a second
   * `<nav>` (nested landmarks). Arbitrary sidebar content keeps the shell's
   * labelled `<nav>`.
   */
  @state() private sidebarIsMenu = false;

  /** Unique per instance so several shells on one page never duplicate ids. */
  private readonly uid = `strata-shell-${Math.random().toString(36).slice(2)}`;
  private resizeObserver?: ResizeObserver;

  /** The drawer is only open when the state is set AND the layout is narrow. */
  private get drawerOpen() {
    return this.sidebarOpen && this.drawerActive;
  }

  /** The drawer element stays mounted while active or still animating out. */
  private get drawerMounted() {
    return this.drawerActive || this.drawerExiting;
  }

  private measureDrawerMode() {
    const rootFontSize =
      Number.parseFloat(getComputedStyle(document.documentElement).fontSize) ||
      16;
    const width = this.getBoundingClientRect().width;
    const active =
      this.collapsible === "auto" &&
      width < SHELL_BREAKPOINT_REM * rootFontSize;
    if (this.drawerActive && !active && this.sidebarOpen) {
      // Keep the drawer mounted so its exit transition can play on the
      // now-wide layout; `drawer-hidden` releases it back to the rail.
      this.drawerExiting = true;
    }
    this.drawerActive = active;
    if (active || this.collapsible !== "auto") this.drawerExiting = false;
    // Growing past the breakpoint while the drawer is open closes it, so the
    // state never stays stuck on the desktop rail.
    if (!active) this.sidebarOpen = false;
  }

  protected willUpdate(changed: Map<string, unknown>) {
    if (changed.has("collapsible")) this.measureDrawerMode();
  }

  private toggleSidebar = () => {
    if (!this.drawerActive) return;
    this.sidebarOpen = !this.sidebarOpen;
  };

  private onDrawerClose = () => {
    // The drawer closed itself (Escape, backdrop, close button or a slotted
    // data-drawer-close control): mirror the state on the shell.
    this.sidebarOpen = false;
  };

  private onDrawerHidden = () => {
    this.drawerExiting = false;
    // The drawer restores focus to this host, which is not itself focusable;
    // land on the toggle when focus was inside the shell or was lost. The
    // check must wait for this shell's pending render: while the drawer was
    // open the toggle is inert, and `focus()` on an inert element is a no-op
    // (with reduced motion the whole close cycle is synchronous).
    void this.updateComplete.then(() => {
      const active = document.activeElement;
      if (active !== this && active !== document.body) return;
      this.shadowRoot
        ?.querySelector<HTMLButtonElement>(".strata-shell__toggle")
        ?.focus();
    });
  };

  private onSidebarSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    this.sidebarIsMenu = slot
      .assignedElements({ flatten: true })
      .some(
        (el) =>
          el.localName === "strata-menu" ||
          el.querySelector("strata-menu") !== null,
      );
  };

  /**
   * Sidebar surface wrapper shared by the desktop rail and the drawer nav.
   * With a `strata-menu` inside, the menu is the landmark and the wrapper
   * stays a plain container; otherwise the shell provides `<nav>`.
   */
  private renderSidebarNav(className: string) {
    const slot = html`<slot
      name="sidebar"
      @slotchange=${this.onSidebarSlotChange}
    ></slot>`;
    if (this.sidebarIsMenu) {
      return html`<div class=${className} id="${this.uid}-sidebar">
        ${slot}
      </div>`;
    }
    return html`<nav
      class=${className}
      id="${this.uid}-sidebar"
      aria-label=${this.label || this.t("nav.primary")}
    >
      ${slot}
    </nav>`;
  }

  private skipToContent = (event: MouseEvent) => {
    event.preventDefault();
    this.shadowRoot?.querySelector<HTMLElement>(".strata-shell__main")?.focus();
  };

  connectedCallback() {
    super.connectedCallback();
    this.measureDrawerMode();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.measureDrawerMode());
      this.resizeObserver.observe(this);
    }
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    super.disconnectedCallback();
  }

  render() {
    const collapsible = this.collapsible === "auto";
    // While the drawer overlays the shell, the rest of the shell is inert so
    // focus and screen readers cannot wander into the background.
    const backgroundInert = this.drawerOpen;
    const navLabel = this.label || this.t("nav.primary");
    return html`<div class="strata-shell">
      <header class="strata-shell__header" ?inert=${backgroundInert}>
        <slot name="skip">
          <a
            class="strata-shell__skip"
            href="#${this.uid}-main"
            @click=${this.skipToContent}
            >${this.t("layout.skipToContent")}</a
          >
        </slot>
        <slot name="header"></slot>
        ${
          collapsible
            ? html`<button
                class="strata-shell__toggle"
                type="button"
                ?inert=${backgroundInert}
                aria-expanded=${this.drawerOpen}
                aria-controls="${this.uid}-sidebar"
                aria-label=${this.t(this.drawerOpen ? "nav.close" : "nav.open")}
                title=${this.t(this.drawerOpen ? "nav.close" : "nav.open")}
                @click=${this.toggleSidebar}
              >
                <iconify-icon
                  icon=${this.drawerOpen ? "carbon:close" : "carbon:menu"}
                  aria-hidden="true"
                ></iconify-icon>
                <span class="strata-shell__toggle-label"
                  >${this.t(this.drawerOpen ? "nav.close" : "nav.open")}</span
                >
              </button>`
            : nothing
        }
      </header>
      ${
        collapsible && this.drawerMounted
          ? html`<strata-drawer
              class="strata-shell__drawer"
              position="left"
              title=${navLabel}
              ?open=${this.drawerOpen}
              @strata-drawer-close=${this.onDrawerClose}
              @strata-drawer-hidden=${this.onDrawerHidden}
            >
              ${this.renderSidebarNav("strata-shell__drawer-nav")}
            </strata-drawer>`
          : this.renderSidebarNav("strata-shell__sidebar")
      }
      <main
        class="strata-shell__main"
        id="${this.uid}-main"
        tabindex="-1"
        ?inert=${backgroundInert}
      >
        <slot></slot>
      </main>
    </div>`;
  }
}
