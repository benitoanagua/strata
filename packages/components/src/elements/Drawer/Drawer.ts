import { html, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Drawer.css?inline";
import { StrataElement } from "../StrataBase.js";

@customElement("strata-drawer")
export class StrataDrawer extends StrataElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) title = "Drawer";

  private previouslyFocused: HTMLElement | null = null;
  private previousBodyOverflow = "";
  private bodyScrollLocked = false;
  private handleEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape" && this.open) this.open = false;
  };

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("keydown", this.handleEscape);
  }

  disconnectedCallback() {
    window.removeEventListener("keydown", this.handleEscape);
    this.restoreFocus();
    this.restoreBodyScroll();
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>) {
    if (!changed.has("open")) return;
    if (this.open) {
      this.previouslyFocused =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      if (!this.bodyScrollLocked) {
        this.previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        this.bodyScrollLocked = true;
      }
      queueMicrotask(() => {
        const closeButton = this.renderRoot.querySelector<HTMLElement>(
          "strata-close-button",
        );
        closeButton?.focus();
      });
      this.dispatchEvent(new CustomEvent("drawer-open", { bubbles: true, composed: true }));
    } else {
      this.restoreBodyScroll();
      this.restoreFocus();
      this.dispatchEvent(new CustomEvent("drawer-close", { bubbles: true, composed: true }));
    }
  }

  private restoreFocus() {
    this.previouslyFocused?.focus();
    this.previouslyFocused = null;
  }

  private restoreBodyScroll() {
    if (!this.bodyScrollLocked) return;
    document.body.style.overflow = this.previousBodyOverflow;
    this.previousBodyOverflow = "";
    this.bodyScrollLocked = false;
  }

  private closeDrawer() {
    this.open = false;
  }

  render() {
    return html`
      <div
        class="strata-drawer-backdrop"
        ?hidden=${!this.open}
        aria-hidden="true"
        @click=${this.closeDrawer}
      ></div>
      <aside
        class="strata-drawer"
        ?hidden=${!this.open}
        role="dialog"
        aria-modal="true"
        aria-label=${this.title || "Drawer"}
      >
        <header>
          <strong>${this.title}</strong>
          <strata-close-button label="Close drawer" @strata-close=${this.closeDrawer}></strata-close-button>
        </header>
        <slot></slot>
      </aside>
    `;
  }
}
