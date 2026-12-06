import { html, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Drawer.css?inline";
import { StrataElement } from "../StrataBase.js";

type DrawerPosition = "left" | "right";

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

  private previouslyFocused: HTMLElement | null = null;
  private previousBodyOverflow = "";
  private bodyScrollLocked = false;
  private readonly titleId = "strata-drawer-title";

  private handleKeydown = (event: KeyboardEvent) => {
    if (!this.open) return;
    if (event.key === "Escape" && this.escClose) {
      event.preventDefault();
      this.closeDrawer();
      return;
    }
    if (event.key !== "Tab" || !this.overlay) return;

    const panel = this.renderRoot.querySelector<HTMLElement>(".strata-drawer");
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'strata-close-button, a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.getAttribute("aria-hidden") !== "true");
    if (focusable.length === 0) {
      event.preventDefault();
      panel.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (
      event.shiftKey &&
      (document.activeElement === first ||
        !panel.contains(document.activeElement))
    ) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      (document.activeElement === last ||
        !panel.contains(document.activeElement))
    ) {
      event.preventDefault();
      first.focus();
    }
  };

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("keydown", this.handleKeydown);
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this.handleKeydown);
    this.restoreFocus();
    this.restoreBodyScroll();
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>) {
    if (!changed.has("open") && !changed.has("overlay")) return;
    if (this.open) {
      if (changed.has("open")) {
        this.previouslyFocused =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
      }
      if (this.overlay && !this.bodyScrollLocked) {
        this.previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        this.bodyScrollLocked = true;
      } else if (!this.overlay) {
        this.restoreBodyScroll();
      }
      if (changed.has("open")) {
        queueMicrotask(() => {
          const closeButton = this.renderRoot.querySelector<HTMLElement>(
            "strata-close-button",
          );
          const panel =
            this.renderRoot.querySelector<HTMLElement>(".strata-drawer");
          (closeButton ?? panel)?.focus();
        });
        this.dispatchEvent(
          new CustomEvent("drawer-open", { bubbles: true, composed: true }),
        );
      }
    } else if (changed.has("open")) {
      this.restoreBodyScroll();
      this.restoreFocus();
      this.dispatchEvent(
        new CustomEvent("drawer-close", { bubbles: true, composed: true }),
      );
    }
  }

  private restoreFocus() {
    if (this.previouslyFocused?.isConnected) this.previouslyFocused.focus();
    this.previouslyFocused = null;
  }

  private restoreBodyScroll() {
    if (!this.bodyScrollLocked) return;
    document.body.style.overflow = this.previousBodyOverflow;
    this.previousBodyOverflow = "";
    this.bodyScrollLocked = false;
  }

  private closeDrawer = () => {
    this.open = false;
  };

  render() {
    return html`
      ${
        this.overlay
          ? html`<div
              class="strata-drawer-backdrop"
              ?inert=${!this.open}
              aria-hidden="true"
              @click=${() => this.closeOnOverlay && this.closeDrawer()}
            ></div>`
          : ""
      }
      <aside
        class="strata-drawer"
        role="dialog"
        aria-modal=${this.overlay ? "true" : "false"}
        aria-labelledby=${this.titleId}
        aria-hidden=${!this.open ? "true" : "false"}
        ?inert=${!this.open}
        tabindex="-1"
      >
        <header class="strata-drawer__header">
          <h2 id=${this.titleId} class="strata-drawer__title">
            ${this.title || this.t("control.drawer")}
          </h2>
          <strata-close-button
            label=${this.t("overlay.closeDrawer")}
            @strata-close=${this.closeDrawer}
          ></strata-close-button>
        </header>
        <div class="strata-drawer__body"><slot></slot></div>
      </aside>
    `;
  }
}
