import { LitElement, html, unsafeCSS, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Modal.css?inline";
import type { ModalSize } from "../../types/modal.js";
import { strataTranslate } from "../../i18n.js";
import {
  captureActiveElement,
  getFocusableElements,
  isTopOverlay,
  lockBodyScroll,
  pushOverlay,
  readMotionDurationMs,
  removeOverlay,
  restoreActiveElement,
  trapTabKey,
} from "../../utils/overlay.js";

/** Safety margin added to the real animation duration before the fallback timer fires. */
const ANIMATION_FALLBACK_BUFFER_MS = 80;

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
  /**
   * True while the exit animation runs. The dialog stays rendered (with the
   * `--closing` classes) until `animationend` — never a fixed delay.
   */
  @state() private closing = false;
  private previouslyFocused: HTMLElement | null = null;
  private releaseBodyScroll?: () => void;
  private pendingHide = false;
  private transitionTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly titleId = `strata-modal-title-${Math.random().toString(36).slice(2)}`;

  /** Single entry point for every interactive close request. */
  private closeModal() {
    if (!this.open || this.closing) return;
    const beforeCloseEvent = new CustomEvent("modal-before-close", {
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (this.dispatchEvent(beforeCloseEvent)) this.open = false;
  }

  private handleKeydown = (event: KeyboardEvent) => {
    if (!this.open || !isTopOverlay(this)) return;
    if (event.key === "Escape" && this.closeOnEscape) {
      event.preventDefault();
      this.closeModal();
      return;
    }
    if (event.key !== "Tab") return;
    const panel = this.renderRoot.querySelector<HTMLElement>(".strata-modal");
    if (panel) trapTabKey(event, panel, true);
  };

  private onAnimationEnd = (event: Event) => {
    if (!this.pendingHide) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (
      !target.classList.contains("strata-modal") &&
      !target.classList.contains("strata-modal-overlay")
    )
      return;
    this.completeHide();
  };

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("keydown", this.handleKeydown);
    this.renderRoot.addEventListener("animationend", this.onAnimationEnd);
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this.handleKeydown);
    this.renderRoot.removeEventListener("animationend", this.onAnimationEnd);
    this.pendingHide = false;
    this.clearTransitionTimer();
    removeOverlay(this);
    this.releaseBodyScroll?.();
    this.releaseBodyScroll = undefined;
    restoreActiveElement(this.previouslyFocused);
    this.previouslyFocused = null;
    super.disconnectedCallback();
  }

  protected updated(changedProperties: Map<string, unknown>) {
    super.updated(changedProperties);
    // Compare against the previous value: on the first update every property
    // appears in `changed`, and a modal mounted closed must not start hiding.
    const wasOpen = changedProperties.get("open");
    if (changedProperties.has("open")) {
      if (this.open && wasOpen !== true) this.handleOpen();
      else if (!this.open && wasOpen === true) this.handleCloseStart();
    }
    // `closing` flips a render later than `open`: the dialog only exists in
    // the DOM once the exit classes are applied, so the duration fallback is
    // armed here, after the closing markup has rendered.
    if (changedProperties.has("closing") && this.closing) {
      this.armHideTransition();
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
    // Reopening mid-exit cancels the pending hide; keep the original opener.
    this.pendingHide = false;
    this.clearTransitionTimer();
    this.closing = false;
    this.previouslyFocused ??= captureActiveElement();
    if (this.preventScroll && !this.releaseBodyScroll)
      this.releaseBodyScroll = lockBodyScroll();
    pushOverlay(this);
    this.emit("modal-open");
    queueMicrotask(() => {
      const panel = this.renderRoot.querySelector<HTMLElement>(".strata-modal");
      if (!panel) return;
      const closeButton = panel.querySelector<HTMLElement>(
        "strata-close-button",
      );
      const target = closeButton ?? getFocusableElements(panel)[0] ?? panel;
      target.focus();
    });
  }

  private handleCloseStart() {
    // Scroll unlocks when the exit begins (same convention as strata-drawer);
    // focus returns and the overlay leaves the stack when it ends.
    this.releaseBodyScroll?.();
    this.releaseBodyScroll = undefined;
    this.closing = true;
  }

  /**
   * Settle the exit animation on `animationend`, with a fallback timer sized
   * from the *computed* animation duration (plus a small buffer) so
   * reduced-motion (no animation) settles immediately.
   */
  private armHideTransition() {
    this.pendingHide = true;
    const dialog = this.renderRoot.querySelector<HTMLElement>(".strata-modal");
    const overlay = this.renderRoot.querySelector<HTMLElement>(
      ".strata-modal-overlay",
    );
    const elements = [dialog, overlay].filter(
      (el): el is HTMLElement => el !== null,
    );
    const ms = readMotionDurationMs(elements, "animation");
    if (ms <= 0) {
      this.completeHide();
      return;
    }
    this.transitionTimer = setTimeout(
      () => this.completeHide(),
      ms + ANIMATION_FALLBACK_BUFFER_MS,
    );
  }

  private completeHide() {
    if (!this.pendingHide) return;
    this.pendingHide = false;
    this.clearTransitionTimer();
    // Only now is the dialog visually gone: unmount it, leave the overlay
    // stack and return focus to the element that opened the modal.
    this.closing = false;
    removeOverlay(this);
    restoreActiveElement(this.previouslyFocused);
    this.previouslyFocused = null;
    this.emit("modal-close");
  }

  private clearTransitionTimer() {
    if (this.transitionTimer !== undefined) clearTimeout(this.transitionTimer);
    this.transitionTimer = undefined;
  }

  private emit(name: string) {
    this.dispatchEvent(
      new CustomEvent(name, { bubbles: true, composed: true }),
    );
  }

  private handleOverlayClick(e: MouseEvent) {
    if (this.closeOnOverlay && e.target === e.currentTarget) this.closeModal();
  }

  private getModalClasses() {
    return [
      "strata-modal",
      `strata-modal--${this.size}`,
      ...(this.closing ? ["strata-modal--closing"] : []),
    ].join(" ");
  }
  private getOverlayClasses() {
    return [
      "strata-modal-overlay",
      ...(this.closing ? ["strata-modal-overlay--closing"] : []),
    ].join(" ");
  }
  render() {
    if (!this.open && !this.closing) return html``;
    return html` <div
        class="${this.getOverlayClasses()}"
        @click=${this.handleOverlayClick}
        aria-hidden="true"
      ></div>
      <div class="strata-modal-container" @click=${this.handleOverlayClick}>
        <div
          class="${this.getModalClasses()}"
          role="dialog"
          aria-modal="true"
          aria-labelledby=${this.title ? this.titleId : nothing}
          aria-label=${this.title ? nothing : strataTranslate(this, "control.modal")}
          @click=${(e: Event) => e.stopPropagation()}
          @strata-close=${this.closeModal}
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
