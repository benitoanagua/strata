import { LitElement, html, unsafeCSS, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Modal.css?inline";
import type { ModalSize } from "../../types/modal.js";
import { strataTranslate } from "../../i18n.js";
import {
  captureActiveElement,
  lockBodyScroll,
  restoreActiveElement,
  trapTabKey,
} from "../../utils/overlay.js";

@customElement("strata-modal")
export class StrataModal extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) title = "";
  @property({ type: String }) size: ModalSize = "medium";
  @property({ type: Boolean, attribute: "close-on-overlay" }) closeOnOverlay =
    true;
  @property({ type: Boolean, attribute: "close-on-escape" }) closeOnEscape =
    true;
  /** The close affordance is opt-in; Escape and backdrop closing remain enabled. */
  @property({ type: Boolean, attribute: "show-close" }) showClose = true;
  @property({ type: Boolean, attribute: "prevent-scroll" }) preventScroll =
    true;
  @state() private isClosing = false;
  private releaseBodyScroll?: () => void;
  private previouslyFocused: HTMLElement | null = null;
  private readonly titleId = `strata-modal-title-${Math.random().toString(36).slice(2)}`;

  connectedCallback() {
    super.connectedCallback();
    if (this.closeOnEscape) this.setupEscapeListener();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.cleanupEscapeListener();
    this.releaseBodyScroll?.();
    this.releaseBodyScroll = undefined;
    restoreActiveElement(this.previouslyFocused);
    this.previouslyFocused = null;
  }
  protected updated(changedProperties: Map<string, unknown>) {
    super.updated(changedProperties);
    if (changedProperties.has("closeOnEscape")) {
      this.cleanupEscapeListener();
      if (this.closeOnEscape) this.setupEscapeListener();
    }
    if (changedProperties.has("open")) {
      if (this.open) this.handleOpen();
      else this.handleClose();
    }
    if (changedProperties.has("preventScroll") && this.open) {
      if (this.preventScroll && !this.releaseBodyScroll)
        this.releaseBodyScroll = lockBodyScroll();
      else if (!this.preventScroll) {
        this.releaseBodyScroll?.();
        this.releaseBodyScroll = undefined;
      }
    }
  }
  private handleOpen() {
    this.previouslyFocused = captureActiveElement();
    if (this.preventScroll) this.releaseBodyScroll = lockBodyScroll();
    this.dispatchEvent(
      new CustomEvent("modal-open", { bubbles: true, composed: true }),
    );
    this.setupFocusTrap();
  }
  private handleClose() {
    this.releaseBodyScroll?.();
    this.releaseBodyScroll = undefined;
    restoreActiveElement(this.previouslyFocused);
    this.previouslyFocused = null;
    this.dispatchEvent(
      new CustomEvent("modal-close", { bubbles: true, composed: true }),
    );
  }
  private closeModal() {
    if (this.isClosing) return;
    this.isClosing = true;
    const beforeCloseEvent = new CustomEvent("modal-before-close", {
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (this.dispatchEvent(beforeCloseEvent)) {
      setTimeout(() => {
        this.open = false;
        this.isClosing = false;
      }, 300);
    } else this.isClosing = false;
  }
  private handleOverlayClick(e: MouseEvent) {
    if (this.closeOnOverlay && e.target === e.currentTarget) this.closeModal();
  }
  private setupEscapeListener() {
    window.addEventListener("keydown", this.handleEscape);
  }
  private cleanupEscapeListener() {
    window.removeEventListener("keydown", this.handleEscape);
  }
  private handleEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape" && this.open) this.closeModal();
  };
  private setupFocusTrap() {
    setTimeout(() => {
      const modal =
        this.shadowRoot?.querySelector<HTMLElement>(".strata-modal");
      const first = modal?.querySelector<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      (first || modal)?.focus();
    }, 0);
  }
  private handleModalKeydown = (event: KeyboardEvent) => {
    const modal = event.currentTarget as HTMLElement;
    trapTabKey(event, modal);
  };
  private getModalClasses() {
    return [
      "strata-modal",
      `strata-modal--${this.size}`,
      ...(this.isClosing ? ["strata-modal--closing"] : []),
    ].join(" ");
  }
  private getContainerClasses() {
    return "strata-modal-container";
  }
  private getOverlayClasses() {
    return [
      "strata-modal-overlay",
      ...(this.isClosing ? ["strata-modal-overlay--closing"] : []),
    ].join(" ");
  }
  render() {
    if (!this.open && !this.isClosing) return html``;
    return html` <div
        class="${this.getOverlayClasses()}"
        @click=${this.handleOverlayClick}
        aria-hidden="true"
      ></div>
      <div
        class="${this.getContainerClasses()}"
        @click=${this.handleOverlayClick}
      >
        <div
          class="${this.getModalClasses()}"
          role="dialog"
          aria-modal="true"
          aria-labelledby=${this.title ? this.titleId : nothing}
          aria-label=${this.title ? nothing : strataTranslate(this, "control.modal")}
          @click=${(e: Event) => e.stopPropagation()}
          @strata-close=${this.closeModal}
          @keydown=${this.handleModalKeydown}
          tabindex="-1"
        >
          ${this.showClose ? html`<strata-close-button label=${strataTranslate(this, "overlay.closeModal")} @strata-close=${this.closeModal}></strata-close-button>` : ""}
          ${this.title ? html`<div class="strata-modal__header"><h2 class="strata-modal__title" id=${this.titleId}>${this.title}</h2></div>` : html`<slot name="header"></slot>`}
          <div class="strata-modal__body"><slot></slot></div>
          <div class="strata-modal__footer"><slot name="actions"></slot></div>
        </div>
      </div>`;
  }
}
