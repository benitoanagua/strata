import { html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import {
  isTopOverlay,
  lockBodyScroll,
  pushOverlay,
  removeOverlay,
  trapTabKey,
} from "../../utils/overlay.js";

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
 * While the drawer is open the rest of the shell is inert, Tab is trapped
 * inside the navigation, the body scroll is locked, Escape or the backdrop
 * close it, and focus returns to the element that opened it.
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
        grid-template-areas: "header" "toggle" "sidebar" "main";
        min-width: 0;
        min-height: 100vh;
        min-height: 100dvh;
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
      .strata-shell__skip:focus-visible,
      .strata-shell__toggle:focus-visible,
      .strata-shell__close:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-shell__backdrop {
        display: none;
      }
      .strata-shell__toggle,
      .strata-shell__close {
        display: none;
      }
      .strata-shell__toggle,
      .strata-shell__close {
        align-items: center;
        gap: var(--strata-space-2);
        min-height: var(--strata-space-10);
        padding: var(--strata-space-2) var(--strata-space-3);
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
        :host([collapsible="auto"])
          .strata-shell[sidebar-open]
          .strata-shell__sidebar {
          display: block;
          position: fixed;
          inset: 0 auto 0 0;
          width: min(var(--strata-layout-sidebar-width, 16rem), 85cqw);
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
          margin: var(--strata-space-2) var(--strata-space-3);
        }
        :host([collapsible="auto"])
          .strata-shell[sidebar-open]
          .strata-shell__close {
          display: inline-flex;
          margin-block-end: var(--strata-space-3);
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

  /** Unique per instance so several shells on one page never duplicate ids. */
  private readonly uid = `strata-shell-${Math.random().toString(36).slice(2)}`;
  private previouslyFocused: HTMLElement | null = null;
  private releaseBodyScroll?: () => void;
  private resizeObserver?: ResizeObserver;

  /** The drawer is only open when the state is set AND the layout is narrow. */
  private get drawerOpen() {
    return this.sidebarOpen && this.drawerActive;
  }

  private measureDrawerMode() {
    const rootFontSize =
      Number.parseFloat(getComputedStyle(document.documentElement).fontSize) ||
      16;
    const width = this.getBoundingClientRect().width;
    this.drawerActive =
      this.collapsible === "auto" &&
      width < SHELL_BREAKPOINT_REM * rootFontSize;
    // Growing past the breakpoint while the drawer is open closes it, so the
    // state never stays stuck on the desktop rail.
    if (!this.drawerActive && this.sidebarOpen) void this.closeSidebar();
  }

  protected willUpdate(changed: Map<string, unknown>) {
    if (changed.has("collapsible")) this.measureDrawerMode();
  }

  private openSidebar = async () => {
    const active = (this.renderRoot as ShadowRoot).activeElement;
    this.previouslyFocused = active instanceof HTMLElement ? active : null;
    this.sidebarOpen = true;
    pushOverlay(this);
    this.releaseBodyScroll?.();
    this.releaseBodyScroll = this.drawerActive ? lockBodyScroll() : undefined;
    await this.updateComplete;
    if (this.drawerOpen) {
      this.shadowRoot
        ?.querySelector<HTMLButtonElement>(".strata-shell__close")
        ?.focus();
    }
  };

  private closeSidebar = async () => {
    if (!this.sidebarOpen) return;
    this.sidebarOpen = false;
    removeOverlay(this);
    this.releaseBodyScroll?.();
    this.releaseBodyScroll = undefined;
    await this.updateComplete;
    // Restore focus to whatever opened the drawer, falling back to the toggle.
    const target = this.previouslyFocused?.isConnected
      ? this.previouslyFocused
      : (this.shadowRoot?.querySelector<HTMLButtonElement>(
          ".strata-shell__toggle",
        ) ?? null);
    this.previouslyFocused = null;
    target?.focus();
  };

  private toggleSidebar = () => {
    if (this.sidebarOpen) void this.closeSidebar();
    else void this.openSidebar();
  };

  private skipToContent = (event: MouseEvent) => {
    event.preventDefault();
    this.shadowRoot?.querySelector<HTMLElement>(".strata-shell__main")?.focus();
  };

  private onKeydown = (event: KeyboardEvent) => {
    // Only the topmost overlay answers global keys, so a strata-drawer open
    // above the shell takes precedence over the shell's own navigation drawer.
    if (!this.drawerOpen || !isTopOverlay(this)) return;
    if (event.key === "Escape") {
      void this.closeSidebar();
      return;
    }
    if (event.key === "Tab") {
      const panel = this.renderRoot.querySelector<HTMLElement>(
        ".strata-shell__sidebar",
      );
      if (panel) trapTabKey(event, panel, true);
    }
  };

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("keydown", this.onKeydown);
    this.measureDrawerMode();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.measureDrawerMode());
      this.resizeObserver.observe(this);
    }
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this.onKeydown);
    removeOverlay(this);
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.releaseBodyScroll?.();
    this.releaseBodyScroll = undefined;
    super.disconnectedCallback();
  }

  render() {
    const collapsible = this.collapsible === "auto";
    // While the drawer overlays the shell, the rest of the shell is inert so
    // focus and screen readers cannot wander into the background.
    const backgroundInert = this.drawerOpen;
    return html`<div class="strata-shell" ?sidebar-open=${this.sidebarOpen}>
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
      </header>
      ${
        collapsible
          ? html`<button
              class="strata-shell__toggle"
              type="button"
              ?inert=${backgroundInert}
              aria-expanded=${this.drawerOpen}
              aria-controls="${this.uid}-sidebar"
              @click=${this.toggleSidebar}
            >
              <iconify-icon
                icon=${this.sidebarOpen ? "carbon:close" : "carbon:menu"}
                aria-hidden="true"
              ></iconify-icon>
              ${this.t(this.sidebarOpen ? "nav.close" : "nav.open")}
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
        id="${this.uid}-sidebar"
        aria-label=${this.label || this.t("nav.primary")}
      >
        <button
          class="strata-shell__close"
          type="button"
          @click=${this.closeSidebar}
        >
          <iconify-icon icon="carbon:close" aria-hidden="true"></iconify-icon>
          ${this.t("nav.close")}
        </button>
        <slot name="sidebar"></slot>
      </nav>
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
