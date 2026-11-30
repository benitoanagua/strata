import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Slideshow.css?inline";
import type { SlideshowChangeSource } from "../../types/slideshow.js";

@customElement("strata-slideshow")
export class StrataSlideshow extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: String }) animation: "slide" | "fade" = "fade";
  @property({ type: String }) ratio = "16 / 9";
  @property({ type: Boolean, attribute: "auto-play" }) autoPlay = false;
  @property({ type: Number }) interval = 5000;
  @property({ type: Boolean, attribute: "show-arrows" }) showArrows = true;
  @property({ type: String }) navigation: "dots" | "counter" | "none" = "dots";
  @property({ type: Boolean }) loop = true;
  @property({ type: String }) label = "Featured stories";

  @state() private index = 0;
  @state() private count = 0;
  @query(".track") private track?: HTMLElement;
  @query(".frame") private frame?: HTMLElement;
  @query("slot") private slotElement?: HTMLSlotElement;

  private timer?: number;
  private pointerStart: { id: number; x: number; y: number } | null = null;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("keydown", this.onKeydown);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAutoplay();
    this.pointerStart = null;
    this.removeEventListener("keydown", this.onKeydown);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }

  protected firstUpdated() {
    this.refresh();
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has("autoPlay") || changed.has("interval") || changed.has("loop")) {
      this.syncAutoplay();
    }
    if (changed.has("index") || changed.has("animation")) {
      this.updateSlides();
    }
  }

  private get items(): HTMLElement[] {
    return (this.slotElement?.assignedElements() ?? []).filter(
      (element): element is HTMLElement => element instanceof HTMLElement,
    );
  }

  private get reducedMotion() {
    return typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  }

  private refresh = () => {
    const previousIndex = this.index;
    this.count = this.items.length;
    this.index = Math.min(this.index, Math.max(0, this.count - 1));
    this.updateSlides();
    this.syncAutoplay();
    if (previousIndex !== this.index) this.dispatchChange("refresh");
  };

  private updateSlides() {
    const slides = this.items;
    slides.forEach((slide, position) => {
      const active = position === this.index;
      slide.toggleAttribute("data-active", active);
      slide.toggleAttribute("inert", !active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.setAttribute("role", "group");
      slide.setAttribute("aria-roledescription", "slide");
      slide.setAttribute("aria-label", `${position + 1} of ${this.count}`);
    });

    if (this.track && this.animation === "slide") {
      this.track.style.transform = `translate3d(${-this.index * 100}%, 0, 0)`;
    } else if (this.track) {
      this.track.style.removeProperty("transform");
    }
  }

  private goTo(index: number, source: SlideshowChangeSource) {
    if (this.count < 1) return;
    const next = Math.max(0, Math.min(index, this.count - 1));
    if (next === this.index) return;
    this.index = next;
    this.dispatchChange(source);
  }

  private moveNext(source: SlideshowChangeSource) {
    if (this.count < 2) return;
    if (this.index < this.count - 1) this.goTo(this.index + 1, source);
    else if (this.loop) this.goTo(0, source);
  }

  private movePrevious(source: SlideshowChangeSource) {
    if (this.count < 2) return;
    if (this.index > 0) this.goTo(this.index - 1, source);
    else if (this.loop) this.goTo(this.count - 1, source);
  }

  private next = () => this.moveNext("next");
  private previous = () => this.movePrevious("previous");

  private dispatchChange(source: SlideshowChangeSource) {
    this.dispatchEvent(new CustomEvent("strata-slideshow-change", {
      detail: { index: this.index, total: this.count, source },
      bubbles: true,
      composed: true,
    }));
  }

  private onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("button, a, input, textarea, select, [contenteditable='true']")) return;
    this.pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };

  private onPointerCancel = () => {
    this.pointerStart = null;
  };

  private onPointerUp = (event: PointerEvent) => {
    const start = this.pointerStart;
    this.pointerStart = null;
    if (!start || start.id !== event.pointerId) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;

    if (deltaX < 0) this.moveNext("swipe");
    else this.movePrevious("swipe");
  };

  private onKeydown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.isContentEditable || target?.closest("input, textarea, select")) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.moveNext("keyboard");
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.movePrevious("keyboard");
    }
  };

  private syncAutoplay() {
    this.stopAutoplay();
    if (!this.isConnected || !this.autoPlay || this.count < 2 || this.reducedMotion) return;

    const delay = Number.isFinite(this.interval) ? Math.max(1000, this.interval) : 5000;
    this.timer = window.setInterval(() => {
      if (this.matches(":hover") || this.matches(":focus-within") || document.hidden) return;
      if (!this.loop && this.index === this.count - 1) {
        this.stopAutoplay();
        return;
      }
      this.moveNext("autoplay");
    }, delay);
  }

  private onVisibilityChange = () => {
    if (document.hidden) this.stopAutoplay();
    else this.syncAutoplay();
  };

  private stopAutoplay() {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
  }

  private renderNavigation() {
    if (this.navigation === "none" || this.count < 2) return html``;

    if (this.navigation === "counter") {
      return html`<output class="counter" aria-live="polite" aria-atomic="true">
        ${String(this.index + 1).padStart(2, "0")} <span>/</span> ${String(this.count).padStart(2, "0")}
      </output>`;
    }

    return html`<div class="dots" role="group" aria-label="Choose slide">
      ${Array.from({ length: this.count }, (_, position) => html`
        <button
          type="button"
          class="dot"
          ?data-active=${position === this.index}
          aria-label=${"Go to slide " + (position + 1)}
          aria-current=${position === this.index ? "true" : "false"}
          tabindex=${position === this.index ? 0 : -1}
          @click=${() => this.goTo(position, "dot")}
        ></button>
      `)}
    </div>`;
  }

  render() {
    return html`<section
      class="slideshow slideshow--${this.animation}"
      role="region"
      aria-roledescription="slideshow"
      aria-label=${this.label}
      tabindex="0"
      style=${"--ratio: " + this.ratio}
    >
      <div
        class="frame"
        @pointerdown=${this.onPointerDown}
        @pointerup=${this.onPointerUp}
        @pointercancel=${this.onPointerCancel}
      >
        <div class="track"><slot @slotchange=${this.refresh}></slot></div>
        ${this.showArrows && this.count > 1 ? html`
          <button
            type="button"
            class="arrow previous"
            aria-label="Previous slide"
            ?disabled=${!this.loop && this.index === 0}
            @click=${this.previous}
          >←</button>
          <button
            type="button"
            class="arrow next"
            aria-label="Next slide"
            ?disabled=${!this.loop && this.index === this.count - 1}
            @click=${this.next}
          >→</button>
        ` : ""}
      </div>
      ${this.navigation !== "none" && this.count > 1
        ? html`<div class="footer">${this.renderNavigation()}</div>`
        : ""}
    </section>`;
  }
}
