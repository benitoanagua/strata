import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Carousel.css?inline";
import type { CarouselGap } from "../../types/carousel.js";

@customElement("strata-carousel")
export class StrataCarousel extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];
  @property({ type: Number }) desktop = 3;
  @property({ type: Number }) mobile = 1;
  @property({ type: String }) gap: CarouselGap = "medium";
  @property({ type: Boolean, attribute: "auto-play" }) autoPlay = false;
  @property({ type: Number }) interval = 5000;
  @property({ type: Boolean, attribute: "show-arrows" }) showArrows = true;
  @property({ type: String }) navigation: "counter" | "dots" | "none" = "counter";
  @property({ type: Boolean }) loop = false;
  @property({ type: String }) label = "Featured content";
  @state() private index = 0;
  @state() private count = 0;
  @state() private visible = 3;
  @query(".viewport") private viewport?: HTMLElement;
  @query("slot") private slotElement?: HTMLSlotElement;
  private observer?: ResizeObserver;
  private timer?: number;

  connectedCallback() { super.connectedCallback(); this.addEventListener("keydown", this.onKeydown); }
  disconnectedCallback() { super.disconnectedCallback(); this.stopAutoplay(); this.observer?.disconnect(); this.removeEventListener("keydown", this.onKeydown); }
  protected firstUpdated() {
    this.refresh();
    if (typeof ResizeObserver !== "undefined" && this.viewport) {
      this.observer = new ResizeObserver(() => this.refresh());
      this.observer.observe(this.viewport);
    }
    this.syncAutoplay();
  }
  protected updated(changed: Map<string, unknown>) {
    if (changed.has("desktop") || changed.has("mobile") || changed.has("gap")) this.refresh();
    if (changed.has("autoPlay") || changed.has("interval")) this.syncAutoplay();
  }
  private get items(): HTMLElement[] {
    return (this.slotElement?.assignedElements() ?? []).filter((el): el is HTMLElement => el instanceof HTMLElement);
  }
  private get maxIndex() { return Math.max(0, this.count - this.visible); }
  private normalizeItems(value: number) {
    return Number.isFinite(value) ? Math.max(1, Math.floor(value)) : 1;
  }
  private get gapSize() {
    switch (this.gap) {
      case "0": return "0px";
      case "small": return "8px";
      case "large": return "24px";
      default: return "16px";
    }
  }
  private get reducedMotion() {
    return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  }
  private refresh = () => {
    if (!this.viewport) return;
    this.count = this.items.length;
    this.visible = this.normalizeItems(this.viewport.clientWidth < 720 ? this.mobile : this.desktop);
    this.index = Math.min(this.index, this.maxIndex);
    this.scrollToIndex(this.index, false);
    this.syncAutoplay();
  };
  private scrollToIndex(index: number, smooth = true) {
    const item = this.items[index];
    if (!item || !this.viewport) return;
    const left = this.viewport.scrollLeft + item.getBoundingClientRect().left - this.viewport.getBoundingClientRect().left;
    if (typeof this.viewport.scrollTo === "function") {
      this.viewport.scrollTo({ left, behavior: smooth && !this.reducedMotion ? "smooth" : "auto" });
    } else {
      this.viewport.scrollLeft = left;
    }
  }
  private change(index: number, source: string) {
    const next = Math.max(0, Math.min(index, this.maxIndex));
    if (next === this.index) return;
    this.index = next;
    this.scrollToIndex(next);
    this.dispatchEvent(new CustomEvent("strata-carousel-change", {
      detail: { index: next, total: this.count, visible: this.visible, source }, bubbles: true, composed: true
    }));
  }
  private next = () => {
    if (this.index < this.maxIndex) this.change(this.index + 1, "next");
    else if (this.loop) { this.index = 0; this.scrollToIndex(0); this.emitLoop("next"); }
  };
  private previous = () => {
    if (this.index > 0) this.change(this.index - 1, "previous");
    else if (this.loop) { this.index = this.maxIndex; this.scrollToIndex(this.maxIndex); this.emitLoop("previous"); }
  };
  private emitLoop(source: string) {
    this.dispatchEvent(new CustomEvent("strata-carousel-change", {
      detail: { index: this.index, total: this.count, visible: this.visible, source }, bubbles: true, composed: true
    }));
  }
  private onScroll = () => {
    if (!this.viewport || !this.items.length) return;
    const viewportLeft = this.viewport.getBoundingClientRect().left;
    let nearest = 0, distance = Infinity;
    this.items.forEach((item, i) => { const d = Math.abs(item.getBoundingClientRect().left - viewportLeft); if (d < distance) { nearest = i; distance = d; } });
    const next = Math.min(nearest, this.maxIndex);
    if (next !== this.index) { this.index = next; this.emitLoop("scroll"); }
  };
  private onKeydown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") { event.preventDefault(); this.next(); }
    if (event.key === "ArrowLeft") { event.preventDefault(); this.previous(); }
  };
  private syncAutoplay() {
    this.stopAutoplay();
    if (!this.autoPlay || this.maxIndex === 0 || this.reducedMotion) return;
    this.timer = window.setInterval(() => {
      if (this.matches(":hover") || this.matches(":focus-within") || document.hidden) return;
      if (this.index < this.maxIndex || this.loop) this.next();
      else this.stopAutoplay();
    }, Math.max(1500, this.interval));
  }
  private stopAutoplay() { if (this.timer !== undefined) window.clearInterval(this.timer); this.timer = undefined; }
  private renderNavigation() {
    if (this.navigation === "none" || this.maxIndex === 0) return html``;
    if (this.navigation === "dots") return html`<div class="dots" aria-label="Choose content group">
      ${Array.from({ length: this.maxIndex + 1 }, (_, i) => html`<button type="button" class="strata-carousel__dot" ?data-active=${i === this.index} aria-label=${"Go to group " + (i + 1)} aria-current=${i === this.index ? "true" : "false"} @click=${() => this.change(i, "dot")}></button>`)}
    </div>`;
    return html`<output class="counter" aria-live="polite">${String(this.index + 1).padStart(2, "0")} <span>/</span> ${String(this.maxIndex + 1).padStart(2, "0")}</output>`;
  }
  render() {
    const canMove = this.count > this.visible;
    return html`<section class="carousel" role="region" aria-roledescription="carousel" aria-label=${this.label}
      style=${"--desktop:" + this.normalizeItems(this.desktop) + ";--mobile:" + this.normalizeItems(this.mobile) + ";--gap:" + this.gapSize}>
      <div class="viewport" tabindex="0" aria-label="Carousel items" @scroll=${this.onScroll}><slot @slotchange=${this.refresh}></slot></div>
      ${canMove ? html`<div class="controls">${this.renderNavigation()}${this.showArrows ? html`<div class="arrows">
        <button type="button" class="strata-carousel__arrow" aria-label="Previous items" ?disabled=${!this.loop && this.index === 0} @click=${this.previous}>←</button>
        <button type="button" class="strata-carousel__arrow" aria-label="Next items" ?disabled=${!this.loop && this.index === this.maxIndex} @click=${this.next}>→</button>
      </div>` : ""}</div>` : ""}
    </section>`;
  }
}