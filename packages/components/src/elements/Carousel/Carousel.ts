import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Carousel.css?inline";
import { strataTranslate } from "../../i18n.js";
import type {
  CarouselChangeSource,
  CarouselGap,
} from "../../types/carousel.js";

@customElement("strata-carousel")
export class StrataCarousel extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: Number }) desktop = 3;
  @property({ type: Number }) mobile = 1;
  @property({ type: String }) gap: CarouselGap = "medium";
  @property({ type: Boolean, attribute: "auto-play" }) autoPlay = false;
  @property({ type: Number }) interval = 5000;
  @property({ type: Boolean, attribute: "show-arrows" }) showArrows = true;
  @property({ type: String }) navigation: "counter" | "dots" | "none" =
    "counter";
  @property({ type: Boolean }) loop = false;
  @property({ type: String }) label = "";

  @state() private index = 0;
  @state() private count = 0;
  @state() private visible = 3;

  @query(".carousel") private carousel?: HTMLElement;
  @query(".viewport") private viewport?: HTMLElement;
  @query("slot") private slotElement?: HTMLSlotElement;

  private observer?: ResizeObserver;
  private timer?: number;
  private scrollFrame = 0;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("keydown", this.onKeydown);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAutoplay();
    this.observer?.disconnect();
    this.observer = undefined;
    if (this.scrollFrame) cancelAnimationFrame(this.scrollFrame);
    this.removeEventListener("keydown", this.onKeydown);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }

  protected firstUpdated() {
    this.refresh();
    if (typeof ResizeObserver !== "undefined" && this.carousel) {
      this.observer = new ResizeObserver(() => this.refresh());
      this.observer.observe(this.carousel);
    }
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has("desktop") || changed.has("mobile") || changed.has("gap")) {
      this.refresh();
    }
    if (
      changed.has("autoPlay") ||
      changed.has("interval") ||
      changed.has("loop")
    ) {
      this.syncAutoplay();
    }
  }

  private get items(): HTMLElement[] {
    return (this.slotElement?.assignedElements() ?? []).filter(
      (element): element is HTMLElement => element instanceof HTMLElement,
    );
  }

  private normalizeItems(value: number) {
    return Number.isFinite(value)
      ? Math.max(1, Math.min(12, Math.floor(value)))
      : 1;
  }

  private get gapPixels() {
    switch (this.gap) {
      case "0":
        return 0;
      case "small":
        return 8;
      case "large":
        return 24;
      default:
        return 16;
    }
  }

  private get maxIndex() {
    return Math.max(0, this.count - this.visible);
  }

  private get reducedMotion() {
    return (
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );
  }

  private getBasis(items: number) {
    const count = this.normalizeItems(items);
    const percent = 100 / count;
    const gap = (this.gapPixels * (count - 1)) / count;
    // Keep the arithmetic in JS: CSS calc() multiplication/division is not
    // supported consistently across browsers.
    return count === 1
      ? "100%"
      : `calc(${percent.toFixed(6)}% - ${gap.toFixed(6)}px)`;
  }

  private refresh = () => {
    if (!this.viewport || !this.carousel) return;

    const previousCount = this.count;
    const previousIndex = this.index;
    this.count = this.items.length;

    const width = this.carousel.clientWidth;
    const breakpoint = width > 0 ? width : 720;
    this.visible = this.normalizeItems(
      breakpoint < 720 ? this.mobile : this.desktop,
    );
    this.index = Math.min(this.index, this.maxIndex);

    this.carousel.style.setProperty(
      "--desktop-basis",
      this.getBasis(this.desktop),
    );
    this.carousel.style.setProperty(
      "--mobile-basis",
      this.getBasis(this.mobile),
    );
    this.carousel.style.setProperty(
      "--desktop",
      String(this.normalizeItems(this.desktop)),
    );
    this.carousel.style.setProperty(
      "--mobile",
      String(this.normalizeItems(this.mobile)),
    );
    this.carousel.style.setProperty("--gap", `${this.gapPixels}px`);

    this.scrollToIndex(this.index, false);
    this.syncAutoplay();

    if (previousCount !== this.count || previousIndex !== this.index) {
      this.dispatchChange("refresh");
    }
  };

  private scrollToIndex(index: number, smooth = true) {
    const item = this.items[index];
    if (!item || !this.viewport) return;

    const left =
      this.viewport.scrollLeft +
      item.getBoundingClientRect().left -
      this.viewport.getBoundingClientRect().left;

    if (typeof this.viewport.scrollTo === "function") {
      this.viewport.scrollTo({
        left,
        behavior: smooth && !this.reducedMotion ? "smooth" : "auto",
      });
    } else {
      this.viewport.scrollLeft = left;
    }
  }

  private dispatchChange(source: CarouselChangeSource) {
    this.dispatchEvent(
      new CustomEvent("strata-carousel-change", {
        detail: {
          index: this.index,
          total: this.count,
          visible: this.visible,
          source,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private change(index: number, source: CarouselChangeSource) {
    const next = Math.max(0, Math.min(index, this.maxIndex));
    if (next === this.index) return;
    this.index = next;
    this.scrollToIndex(next);
    this.dispatchChange(source);
  }

  private next = () => {
    if (this.index < this.maxIndex) {
      this.change(this.index + 1, "next");
    } else if (this.loop && this.maxIndex > 0) {
      this.index = 0;
      this.scrollToIndex(0);
      this.dispatchChange("next");
    }
  };

  private previous = () => {
    if (this.index > 0) {
      this.change(this.index - 1, "previous");
    } else if (this.loop && this.maxIndex > 0) {
      this.index = this.maxIndex;
      this.scrollToIndex(this.maxIndex);
      this.dispatchChange("previous");
    }
  };

  private onScroll = () => {
    if (this.scrollFrame) cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      if (!this.viewport || !this.items.length) return;

      const viewportLeft = this.viewport.getBoundingClientRect().left;
      let nearest = 0;
      let distance = Number.POSITIVE_INFINITY;

      this.items.forEach((item, position) => {
        const currentDistance = Math.abs(
          item.getBoundingClientRect().left - viewportLeft,
        );
        if (currentDistance < distance) {
          nearest = position;
          distance = currentDistance;
        }
      });

      const next = Math.min(nearest, this.maxIndex);
      if (next !== this.index) {
        this.index = next;
        this.dispatchChange("scroll");
      }
    });
  };

  private onKeydown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (
      target?.isContentEditable ||
      target?.closest("input, textarea, select, button, a, [role='button']")
    )
      return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.previous();
    }
  };

  private syncAutoplay() {
    this.stopAutoplay();
    if (
      !this.isConnected ||
      !this.autoPlay ||
      this.maxIndex === 0 ||
      this.reducedMotion ||
      document.hidden
    )
      return;

    const delay = Number.isFinite(this.interval)
      ? Math.max(1500, this.interval)
      : 5000;

    this.timer = window.setInterval(() => {
      if (
        this.matches(":hover") ||
        this.matches(":focus-within") ||
        document.hidden
      )
        return;
      if (this.index < this.maxIndex || this.loop) this.next();
      else this.stopAutoplay();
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
    if (this.navigation === "none" || this.maxIndex === 0) return html``;

    if (this.navigation === "dots") {
      return html`<div
        class="dots"
        role="group"
        aria-label=${strataTranslate(this, "media.chooseGroup")}
      >
        ${Array.from(
          { length: this.maxIndex + 1 },
          (_, position) => html`
            <button
              type="button"
              class="strata-carousel__dot"
              ?data-active=${position === this.index}
              aria-label=${strataTranslate(this, "media.goToGroup", { index: position + 1 })}
              aria-current=${position === this.index ? "true" : "false"}
              tabindex=${position === this.index ? 0 : -1}
              @click=${() => this.change(position, "dot")}
            ></button>
          `,
        )}
      </div>`;
    }

    return html`<output class="counter" aria-live="polite" aria-atomic="true">
      ${String(this.index + 1).padStart(2, "0")}
      <span>/</span>
      ${String(this.maxIndex + 1).padStart(2, "0")}
    </output>`;
  }

  render() {
    const canMove = this.count > this.visible;

    return html`<section
      class="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label=${this.label || strataTranslate(this, "media.featuredContent")}
    >
      <div
        class="viewport"
        tabindex="0"
        aria-label=${strataTranslate(this, "media.carouselItems")}
        @scroll=${this.onScroll}
      >
        <slot @slotchange=${this.refresh}></slot>
      </div>
      ${
        canMove && this.navigation !== "none"
          ? html`<div class="controls">
              ${this.renderNavigation()}
              ${
                this.showArrows
                  ? html`<div class="arrows">
                      <button
                        type="button"
                        class="strata-carousel__arrow"
                        aria-label=${strataTranslate(this, "media.previousItems")}
                        ?disabled=${!this.loop && this.index === 0}
                        @click=${this.previous}
                      >
                        <iconify-icon
                          class="strata-carousel__arrow-icon"
                          icon="carbon:arrow-left"
                          aria-hidden="true"
                        ></iconify-icon>
                      </button>
                      <button
                        type="button"
                        class="strata-carousel__arrow"
                        aria-label=${strataTranslate(this, "media.nextItems")}
                        ?disabled=${!this.loop && this.index === this.maxIndex}
                        @click=${this.next}
                      >
                        <iconify-icon
                          class="strata-carousel__arrow-icon"
                          icon="carbon:arrow-right"
                          aria-hidden="true"
                        ></iconify-icon>
                      </button>
                    </div>`
                  : ""
              }
            </div>`
          : ""
      }
    </section>`;
  }
}
