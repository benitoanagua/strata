import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Carousel.css?inline";
import { strataTranslate } from "../../i18n.js";
import type {
  CarouselChangeSource,
  CarouselChangeEvent,
  CarouselGap,
  CarouselNavigation,
} from "../../types/carousel.js";

/**
 * A responsive horizontal track for browsing multiple content items.
 *
 * Layout and navigation are separate responsibilities:
 *
 * - **Layout** (CSS, container queries): the viewport, track and items form
 *   three distinct layers. Card width derives from the *container* width via
 *   `@container strata-carousel` rules — never the viewport. Items keep their
 *   intrinsic dimensions and are never compressed below a readable minimum.
 * - **Navigation** (JS): scroll position, previous/next, disabled controls,
 *   keyboard handling and scroll-snap tracking. It measures how many cards
 *   the current layout actually fits, rather than deciding the composition.
 *
 * Cards use `scroll-snap-align: start` so each card lands flush at the start
 * of the viewport after navigation or a scroll.
 */
@customElement("strata-carousel")
export class StrataCarousel extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  /** Minimum readable card width (px). Container queries set defaults per
   *  composition; this property overrides when explicitly provided. */
  @property({ type: Number }) minItemWidth = 220;
  /** Maximum card width (px). Cards stop growing once this is reached. */
  @property({ type: Number }) maxItemWidth: number | null = null;
  /** Gap between adjacent cards. */
  @property({ type: String }) gap: CarouselGap = "medium";
  /** Navigation controls: none / arrows / dots / arrows-dots. */
  @property({ type: String }) navigation: CarouselNavigation = "arrows";
  /** When true, navigation wraps from last to first and back. */
  @property({ type: Boolean }) loop = false;
  /** Auto-advance to the next card group. */
  @property({ type: Boolean, attribute: "auto-play" }) autoPlay = false;
  /** Autoplay interval in milliseconds (minimum 1500). */
  @property({ type: Number }) interval = 5000;
  /** Disables navigation and interaction. */
  @property({ type: Boolean }) disabled = false;
  /** Zero-based index of the first card group to show. */
  @property({ type: Number }) initialIndex = 0;
  /** Accessible label for the carousel region. */
  @property({ type: String }) label = "";

  @state() private index = 0;
  @state() private count = 0;
  /** How many cards the current container width fits (measured from layout). */
  @state() private visible = 1;

  @query(".carousel") private carousel?: HTMLElement;
  @query(".viewport") private viewport?: HTMLElement;
  @query(".track") private track?: HTMLElement;
  @query("slot") private slotElement?: HTMLSlotElement;

  private observer?: ResizeObserver;
  private timer?: number;
  private scrollFrame = 0;

  connectedCallback() {
    super.connectedCallback();
    if (!this.disabled) this.addEventListener("keydown", this.onKeydown);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAutoplay();
    this.observer?.disconnect();
    this.observer = undefined;
    if (this.scrollFrame) cancelAnimationFrame(this.scrollFrame);
    if (!this.disabled) this.removeEventListener("keydown", this.onKeydown);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }

  protected firstUpdated() {
    this.refresh();
    if (typeof ResizeObserver !== "undefined" && this.carousel) {
      this.observer = new ResizeObserver(() => this.refresh());
      this.observer.observe(this.carousel);
    }
    this.index = Math.min(this.initialIndex, this.maxIndex);
    this.scrollToIndex(this.index, false);
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has("disabled")) {
      if (this.disabled) {
        this.removeEventListener("keydown", this.onKeydown);
        this.stopAutoplay();
      } else {
        this.addEventListener("keydown", this.onKeydown);
        this.syncAutoplay();
      }
    }
    if (
      changed.has("minItemWidth") ||
      changed.has("maxItemWidth") ||
      changed.has("gap")
    ) {
      this.refresh();
    }
    if (
      changed.has("autoPlay") ||
      changed.has("interval") ||
      changed.has("loop")
    ) {
      this.syncAutoplay();
    }
    if (
      changed.has("initialIndex") &&
      !changed.has("index") &&
      this.isConnected
    ) {
      this.index = Math.min(this.initialIndex, this.maxIndex);
      this.scrollToIndex(this.index, false);
    }
  }

  /** Assigned slotted elements that are actual HTMLElements. */
  private get items(): HTMLElement[] {
    return (this.slotElement?.assignedElements() ?? []).filter(
      (element): element is HTMLElement => element instanceof HTMLElement,
    );
  }

  /** Last index that still leaves at least one card group out of view. */
  private get maxIndex() {
    return Math.max(0, this.count - this.visible);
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

  private get reducedMotion() {
    return (
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );
  }

  /** Re-measure layout-driven state after a render, resize or slot change. */
  private refresh = () => {
    if (!this.viewport || !this.track || !this.carousel) return;

    this.carousel.style.setProperty("--gap", `${this.gapPixels}px`);
    if (this.minItemWidth !== 220) {
      this.carousel.style.setProperty(
        "--item-min-width",
        `${this.minItemWidth}px`,
      );
    } else {
      this.carousel.style.removeProperty("--item-min-width");
    }
    if (this.maxItemWidth !== null) {
      this.carousel.style.setProperty(
        "--item-max-width",
        `${this.maxItemWidth}px`,
      );
    } else {
      this.carousel.style.removeProperty("--item-max-width");
    }

    const previousCount = this.count;
    const previousIndex = this.index;
    this.count = this.items.length;

    // Measure how many cards the current CSS layout actually fits. The
    // formula accounts for the gap between items so the count never
    // overestimates what the container can hold. Derived from rendered
    // geometry (set by container queries), never from a viewport breakpoint.
    let visible = 1;
    const first = this.items[0];
    if (first && this.viewport) {
      const itemWidth = first.getBoundingClientRect().width;
      const containerWidth = this.carousel.clientWidth;
      const gap = this.gapPixels;
      if (itemWidth > 0 && containerWidth > 0) {
        visible = Math.max(
          1,
          Math.floor((containerWidth + gap) / (itemWidth + gap)),
        );
      }
    }
    this.visible = Math.min(visible, this.count);
    this.index = Math.min(this.index, this.maxIndex);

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
      new CustomEvent<CarouselChangeEvent["detail"]>("strata-carousel-change", {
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
    // Clamping to the same position is a no-op: no movement at boundaries.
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
      this.disabled ||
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

  private canMove() {
    return this.count > this.visible;
  }

  private renderNavigation() {
    if (this.navigation === "none" || !this.canMove()) return html``;

    const showArrows =
      this.navigation === "arrows" || this.navigation === "arrows-dots";
    const showDots =
      this.navigation === "dots" || this.navigation === "arrows-dots";

    return html`<div class="controls">
      ${
        showArrows
          ? html`<div class="arrows">
              <button
                type="button"
                class="strata-carousel__arrow"
                aria-label=${strataTranslate(this, "media.previousItems")}
                ?disabled=${this.disabled || this.index === 0}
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
                ?disabled=${this.disabled || this.index === this.maxIndex}
                @click=${this.next}
              >
                <iconify-icon
                  class="strata-carousel__arrow-icon"
                  icon="carbon:arrow-right"
                  aria-hidden="true"
                ></iconify-icon>
              </button>
            </div>`
          : html``
      }
      ${
        showDots
          ? html`<div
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
                    aria-label=${strataTranslate(this, "media.goToGroup", {
                      index: position + 1,
                    })}
                    aria-current=${position === this.index ? "true" : "false"}
                    tabindex=${position === this.index ? 0 : -1}
                    @click=${() => this.change(position, "dot")}
                  ></button>
                `,
              )}
            </div>`
          : html``
      }
    </div>`;
  }

  render() {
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
        <div class="track">
          <slot @slotchange=${this.refresh}></slot>
        </div>
      </div>
      ${this.renderNavigation()}
    </section>`;
  }
}
