import { html, unsafeCSS } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Drawer.css?inline";
import { StrataElement } from "../StrataBase.js";
import {
  captureActiveElement,
  isTopOverlay,
  lockBodyScroll,
  pushOverlay,
  removeOverlay,
  restoreActiveElement,
  trapTabKey,
} from "../../utils/overlay.js";

type DrawerPosition = "left" | "right";

/**
 * Why a drawer close was requested. Reported in the `detail.reason` of the
 * `drawer-before-hide`, `drawer-hide`, `drawer-close` and `drawer-hidden`
 * events.
 */
export type DrawerCloseReason =
  "escape" | "backdrop" | "close-button" | "programmatic" | "internal-control";

/** Safety margin added to the real transition duration before the fallback timer fires. */
const TRANSITION_FALLBACK_BUFFER_MS = 80;

/**
 * Edge-aligned side panel. Inspired by UIkit Off-canvas but self-contained:
 * token-based surface, coordinated backdrop/panel transitions driven by the
 * CSS motion tokens, and a single `requestClose(reason)` flow shared by
 * Escape, the backdrop, the close button, `data-drawer-close` controls and
 * programmatic `open = false`.
 *
 * Lifecycle events (all `bubbles` + `composed`): `drawer-before-show` /
 * `drawer-show` when opening starts, `drawer-shown` when the enter
 * transition ends, `drawer-before-hide` / `drawer-hide` when closing starts
 * and `drawer-hidden` when the exit transition ends. `drawer-open` /
 * `drawer-close` remain as backwards-compatible aliases of show/hide; close
 * events carry `detail.reason`.
 */
@customElement("strata-drawer")
export class StrataDrawer extends StrataElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) title = "";
  @property({ type: String, reflect: true }) position: DrawerPosition = "right";
  @property({ type: Boolean, reflect: true }) overlay = true;
  @property({ type: Boolean, attribute: "close-on-overlay" }) closeOnOverlay =
    true;
  @property({ type: Boolean, attribute: "esc-close" }) escClose = true;
  /**
   * True while the exit transition runs. The host keeps the `closing`
   * attribute so it stays visible (and the panel stays non-inert) until
   * `transitionend` — never a fixed CSS delay.
   */
  @state() private closing = false;
  private previouslyFocused: HTMLElement | null = null;
  private releaseBodyScroll?: () => void;
  private closeReason: DrawerCloseReason | undefined;
  private pendingTransition: "show" | "hide" | null = null;
  private pendingReason: DrawerCloseReason | undefined;
  private transitionTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly titleId = `strata-drawer-title-${Math.random().toString(36).slice(2)}`;

  /** Single entry point for every close request. */
  requestClose(reason: DrawerCloseReason = "programmatic"): void {
    if (!this.open) return;
    this.closeReason = reason;
    this.open = false;
  }

  private handleKeydown = (event: KeyboardEvent) => {
    if (!this.open || !isTopOverlay(this)) return;
    if (event.key === "Escape" && this.escClose) {
      event.preventDefault();
      this.requestClose("escape");
      return;
    }
    if (event.key !== "Tab" || !this.overlay) return;
    const panel = this.renderRoot.querySelector<HTMLElement>(".strata-drawer");
    if (panel) trapTabKey(event, panel, true);
  };

  private onBackdropClick = (event: MouseEvent) => {
    // The backdrop is a sibling of the panel, so clicks inside the panel
    // never reach this handler; the target check guards future markup.
    if (event.target !== event.currentTarget) return;
    if (this.closeOnOverlay) this.requestClose("backdrop");
  };

  private onPanelClick = (event: MouseEvent) => {
    // Declarative close: any element inside the panel (including slotted
    // light-DOM content) carrying data-drawer-close closes the drawer.
    const trigger = event
      .composedPath()
      .find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement && node.hasAttribute("data-drawer-close"),
      );
    if (trigger) this.requestClose("internal-control");
  };

  private onTransitionEnd = (event: Event) => {
    const transition = event as TransitionEvent;
    if (transition.propertyName !== "transform") return;
    if (transition.target !== this.renderRoot.querySelector(".strata-drawer"))
      return;
    this.completeTransition();
  };

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("keydown", this.handleKeydown);
    this.renderRoot.addEventListener("transitionend", this.onTransitionEnd);
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this.handleKeydown);
    this.renderRoot.removeEventListener("transitionend", this.onTransitionEnd);
    this.pendingTransition = null;
    this.clearTransitionTimer();
    removeOverlay(this);
    this.releaseBodyScroll?.();
    this.releaseBodyScroll = undefined;
    restoreActiveElement(this.previouslyFocused);
    this.previouslyFocused = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has("closing")) this.toggleAttribute("closing", this.closing);
    // Compare against the previous value: on the first update every property
    // appears in `changed`, and a drawer mounted closed must not emit hide.
    const wasOpen = changed.get("open");
    if (wasOpen === false && this.open) this.handleShow();
    else if (wasOpen === true && !this.open) {
      this.handleHide(this.closeReason ?? "programmatic");
      this.closeReason = undefined;
      this.releaseBodyScroll?.();
      this.releaseBodyScroll = undefined;
    }
    if (this.open && (wasOpen === false || changed.has("overlay"))) {
      if (this.overlay && !this.releaseBodyScroll)
        this.releaseBodyScroll = lockBodyScroll();
      else if (!this.overlay) {
        this.releaseBodyScroll?.();
        this.releaseBodyScroll = undefined;
      }
    }
  }

  private handleShow() {
    this.closing = false;
    this.clearTransitionTimer();
    this.previouslyFocused = captureActiveElement();
    pushOverlay(this);
    this.emit("drawer-before-show");
    this.emit("drawer-show");
    this.emit("drawer-open"); // backwards-compatible alias of drawer-show
    this.armTransition("show");
    queueMicrotask(() => {
      const closeButton = this.renderRoot.querySelector<HTMLElement>(
        "strata-close-button",
      );
      const panel =
        this.renderRoot.querySelector<HTMLElement>(".strata-drawer");
      (closeButton ?? panel)?.focus();
    });
  }

  private handleHide(reason: DrawerCloseReason) {
    this.closing = true;
    this.emit("drawer-before-hide", { reason });
    this.emit("drawer-hide", { reason });
    this.emit("drawer-close", { reason }); // backwards-compatible alias
    this.armTransition("hide", reason);
  }

  /**
   * Settle the current transition when the panel's transform transition ends.
   * Falls back to a timer sized from the *computed* transition duration (plus
   * a small buffer), so reduced-motion (0ms tokens) settles immediately and no
   * fixed delay is ever hardcoded.
   */
  private armTransition(kind: "show" | "hide", reason?: DrawerCloseReason) {
    this.pendingTransition = kind;
    this.pendingReason = reason;
    const ms = this.readPanelTransitionMs();
    if (ms <= 0) {
      this.completeTransition();
      return;
    }
    this.transitionTimer = setTimeout(
      () => this.completeTransition(),
      ms + TRANSITION_FALLBACK_BUFFER_MS,
    );
  }

  private completeTransition() {
    const kind = this.pendingTransition;
    if (!kind) return;
    this.pendingTransition = null;
    this.clearTransitionTimer();
    if (kind === "show") {
      this.emit("drawer-shown");
      return;
    }
    const reason = this.pendingReason ?? "programmatic";
    this.pendingReason = undefined;
    // Only now is the panel visually gone: hide the host, leave the overlay
    // stack and return focus to the element that opened the drawer.
    this.closing = false;
    removeOverlay(this);
    restoreActiveElement(this.previouslyFocused);
    this.previouslyFocused = null;
    this.emit("drawer-hidden", { reason });
  }

  private readPanelTransitionMs(): number {
    const panel = this.renderRoot.querySelector<HTMLElement>(".strata-drawer");
    if (!panel) return 0;
    return getComputedStyle(panel)
      .transitionDuration.split(",")
      .reduce((max, part) => {
        const value = parseFloat(part);
        if (!Number.isFinite(value)) return max;
        return Math.max(max, part.trim().endsWith("ms") ? value : value * 1000);
      }, 0);
  }

  private clearTransitionTimer() {
    if (this.transitionTimer !== undefined) clearTimeout(this.transitionTimer);
    this.transitionTimer = undefined;
  }

  private emit(name: string, detail?: Record<string, unknown>) {
    this.dispatchEvent(
      new CustomEvent(name, { bubbles: true, composed: true, detail }),
    );
  }

  render() {
    const visible = this.open || this.closing;
    return html` ${this.overlay ? html`<div class="strata-drawer-backdrop" ?inert=${!visible} aria-hidden="true" @click=${this.onBackdropClick}></div>` : ""}
      <div
        class="strata-drawer"
        role="dialog"
        aria-modal=${this.overlay ? "true" : "false"}
        aria-labelledby=${this.titleId}
        aria-hidden=${visible ? "false" : "true"}
        ?inert=${!visible}
        tabindex="-1"
        @click=${this.onPanelClick}
        @strata-close=${() => this.requestClose("close-button")}
      >
        <header class="strata-drawer__header">
          <h2 id=${this.titleId} class="strata-drawer__title">
            ${this.title || this.t("control.drawer")}
          </h2>
          <strata-close-button
            label=${this.t("overlay.closeDrawer")}
            @strata-close=${() => this.requestClose("close-button")}
          ></strata-close-button>
        </header>
        <div class="strata-drawer__body"><slot></slot></div>
      </div>`;
  }
}
