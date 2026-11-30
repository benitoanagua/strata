import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Slideshow.css?inline";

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
  @query("slot") private slotElement?: HTMLSlotElement;
  private timer?: number;
  private pointerStart = 0;

  connectedCallback() { super.connectedCallback(); this.addEventListener("keydown", this.onKeydown); }
  disconnectedCallback() { super.disconnectedCallback(); this.stopAutoplay(); this.removeEventListener("keydown", this.onKeydown); }
  protected firstUpdated() { this.refresh(); this.syncAutoplay(); }
  protected updated(changed: Map<string, unknown>) {
    if (changed.has("autoPlay") || changed.has("interval")) this.syncAutoplay();
    if (changed.has("index") || changed.has("animation")) this.updateSlides();
  }
  private get items(): HTMLElement[] {
    return (this.slotElement?.assignedElements() ?? []).filter((el): el is HTMLElement => el instanceof HTMLElement);
  }
  private get reducedMotion() {
    return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  }
  private refresh = () => {
    this.count = this.items.length;
    this.index = Math.min(this.index, Math.max(0, this.count - 1));
    this.updateSlides();
    this.syncAutoplay();
  }
  private updateSlides() {
    this.items.forEach((item, i) => {
      item.toggleAttribute("data-active", i === this.index);
      item.toggleAttribute("inert", i !== this.index);
      item.setAttribute("aria-hidden", String(i !== this.index));
      item.setAttribute("role", "group");
      item.setAttribute("aria-roledescription", "slide");
      item.setAttribute("aria-label", (i + 1) + " of " + this.count);
    });
    if (this.track && this.animation === "slide") this.track.style.transform = "translate3d(" + (-this.index * 100) + "%,0,0)";
  }
  private goTo(index: number, source: string) {
    const next = Math.max(0, Math.min(index, this.count - 1));
    if (next === this.index) return;
    this.index = next;
    this.dispatchChange(source);
  }
  private next = () => {
    if (this.index < this.count - 1) this.goTo(this.index + 1, "next");
    else if (this.loop) { this.index = 0; this.dispatchChange("next"); }
  };
  private previous = () => {
    if (this.index > 0) this.goTo(this.index - 1, "previous");
    else if (this.loop) { this.index = this.count - 1; this.dispatchChange("previous"); }
  };
  private dispatchChange(source: string) {
    this.dispatchEvent(new CustomEvent("strata-slideshow-change", {
      detail: { index: this.index, total: this.count, source }, bubbles: true, composed: true
    }));
  }
  private onPointerDown = (event: PointerEvent) => {
    if (event.isPrimary && (event.pointerType !== "mouse" || event.button === 0)) this.pointerStart = event.clientX;
  };
  private onPointerCancel = () => { this.pointerStart = 0; };
  private onPointerUp = (event: PointerEvent) => {
    const delta = event.clientX - this.pointerStart;
    if (Math.abs(delta) < 48) return;
    if (delta < 0) this.next(); else this.previous();
    this.pointerStart = 0;
  };
  private onKeydown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") { event.preventDefault(); this.next(); }
    if (event.key === "ArrowLeft") { event.preventDefault(); this.previous(); }
  };
  private syncAutoplay() {
    this.stopAutoplay();
    if (!this.autoPlay || this.count < 2 || this.reducedMotion) return;
    this.timer = window.setInterval(() => {
      if (this.matches(":hover") || this.matches(":focus-within") || document.hidden) return;
      this.next();
    }, Math.max(1500, this.interval));
  }
  private stopAutoplay() { if (this.timer !== undefined) window.clearInterval(this.timer); this.timer = undefined; }
  private renderNavigation() {
    if (this.navigation === "none" || this.count < 2) return html``;
    if (this.navigation === "counter") return html`<output class="counter" aria-live="polite">${String(this.index + 1).padStart(2, "0")} <span>/</span> ${String(this.count).padStart(2, "0")}</output>`;
    return html`<div class="dots" aria-label="Choose slide">
      ${Array.from({ length: this.count }, (_, i) => html`<button type="button" class="dot" ?data-active=${i === this.index} aria-label=${"Go to slide " + (i + 1)} aria-current=${i === this.index ? "true" : "false"} @click=${() => this.goTo(i, "dot")}</button>`)}
    </div>`;
  }
  render() {
    return html`<section class="slideshow slideshow--${this.animation}" role="region" aria-roledescription="slideshow" aria-label=${this.label} style=${"--ratio: " + this.ratio}>
      <div class="frame" @pointerdown=${this.onPointerDown} @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerCancel}><div class="track"><slot @slotchange=${this.refresh}></slot></div>
        ${this.showArrows && this.count > 1 ? html`
          <button type="button" class="arrow previous" aria-label="Previous slide" ?disabled=${!this.loop && this.index === 0} @click=${this.previous}>←</button>
          <button type="button" class="arrow next" aria-label="Next slide" ?disabled=${!this.loop && this.index === this.count - 1} @click=${this.next}>→</button>` : ""}
      </div>
      <div class="footer">${this.renderNavigation()}</div>
    </section>`;
  }
}