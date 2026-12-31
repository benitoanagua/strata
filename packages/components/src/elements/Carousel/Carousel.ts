import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Carousel.css?inline";
import { strataTranslate } from "../../i18n.js";
// Arrow navigation reuses the existing STRATA IconButton so the controls
// share the official look and every interactive state (hover, focus and
// disabled) instead of inventing an independent visual language.
import "../IconButton/IconButton.js";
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
 *
 * When `loop` is true and there is more than one item, the first and last
 * items are cloned into the track so navigation wraps continuously: scrolling
 * past the last real item briefly shows the first clone before teleporting
 * back to the real first item (and vice versa). Clones are hidden from
 * assistive technologies and excluded from all counting and visible
 * calculations.
 */
@customElement("strata-carousel")
export class StrataCarousel extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  /** Minimum readable card width (px). Container queries set defaults per
   *  composition; this property overrides when explicitly provided. */
  @property({ type: Number, attribute: "min-item-width" })
  minItemWidth = 220;
  /** Maximum card width (px). Cards stop growing once this is reached. */
  @property({ type: Number, attribute: "max-item-width" })
  maxItemWidth: number | null = null;
  /** Gap between adjacent cards. */
  @property({ type: String }) gap: CarouselGap = "medium";
  /** Navigation controls: none / dots / arrows / arrows-dots. */
  @property({ type: String }) navigation: CarouselNavigation = "arrows-dots";
  /** When true, navigation wraps from last to first and back seamlessly. */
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

  /** Cloned stand-ins for the trailing edge (prepended, mirrors the last
   *  `visible` items) and leading edge (appended, mirrors the first
   *  `visible` items) while looping. Multi-item groups keep the wrap
   *  seamless when more than one card is visible per view. */
  private leadingCloneGroup: HTMLElement[] = [];
  private trailingCloneGroup: HTMLElement[] = [];
  private observer?: ResizeObserver;
  private timer?: number;
  private scrollFrame = 0;
  private loopFrame = 0;
  /** Suppresses scroll-event change dispatches while a loop teleport is in
   *  flight. */
  private scrolling = false;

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
    if (this.loopFrame) cancelAnimationFrame(this.loopFrame);
    this.scrollFrame = 0;
    this.loopFrame = 0;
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
    if (changed.has("loop")) {
      this.syncClones();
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

  /** Assigned slotted elements that are actual HTMLElements. Clones are
   *  inserted into the track directly, never assigned to the slot, so they
   *  never appear here and are excluded from all counting. */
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
    // Consumer sizing lives on .track as inline custom properties so it wins
    // over the composition percentages the container queries declare there.
    // An explicit attribute always overrides — including `min-item-width="220"`
    // — while a property set to a non-default value counts as explicit too.
    if (
      (this.hasAttribute("min-item-width") || this.minItemWidth !== 220) &&
      Number.isFinite(this.minItemWidth)
    ) {
      this.track.style.setProperty(
        "--item-min-width",
        `${this.minItemWidth}px`,
      );
    } else {
      this.track.style.removeProperty("--item-min-width");
    }
    if (
      (this.hasAttribute("max-item-width") || this.maxItemWidth !== null) &&
      this.maxItemWidth !== null &&
      Number.isFinite(this.maxItemWidth)
    ) {
      this.track.style.setProperty(
        "--item-max-width",
        `${this.maxItemWidth}px`,
      );
    } else {
      this.track.style.removeProperty("--item-max-width");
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

    // Keep loop clones in sync with the current first and last real items.
    this.syncClones();

    this.scrollToIndex(this.index, false);
    this.syncAutoplay();

    if (previousCount !== this.count || previousIndex !== this.index) {
      this.dispatchChange("refresh");
    }
  };

  /** Synchronise the loop clones with the current first and last real items.
   *  Clones live in the track DOM (not the slot), so they take part in
   *  layout and scrolling but are hidden from assistive tech and excluded
   *  from item counting. */
  /** Create an inert visual clone without duplicate document IDs or
   *  focusable descendants. Clones are presentation-only loop affordances. */
  private createLoopClone(item: HTMLElement): HTMLElement {
    const clone = item.cloneNode(true) as HTMLElement;
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach((element) => {
      element.removeAttribute("id");
    });
    clone.setAttribute("aria-hidden", "true");
    clone.setAttribute("tabindex", "-1");
    clone.setAttribute("inert", "");
    clone.setAttribute("data-clone", "true");
    const focusableSelector = [
      "a[href]",
      "button",
      "input",
      "select",
      "textarea",
      "[tabindex]",
      "[contenteditable='true']",
    ].join(", ");
    clone
      .querySelectorAll<HTMLElement>(focusableSelector)
      .forEach((element) => element.setAttribute("tabindex", "-1"));
    return clone;
  }

  private syncClones() {
    const track = this.track;
    if (!track) return;

    const shouldLoop = this.loop && this.count > 1;

    // Remove clones from any previous sync so they always mirror the
    // current first and last real items and are never duplicated.
    track.querySelectorAll("[data-clone]").forEach((clone) => clone.remove());
    this.leadingCloneGroup = [];
    this.trailingCloneGroup = [];

    if (!shouldLoop) return;

    const items = this.items;
    if (items.length < 2) return;

    // One clone per visible card on each edge: when several cards fit per
    // view, the wrap must replicate the whole visible window or the track
    // would show empty space mid-transition.
    const cloneCount = Math.min(this.visible, items.length);
    const insertionPoint = this.slotElement ?? track.firstChild ?? null;

    // Prepended: clones of the last items, in order, so scrolling "previous"
    // from the first real item lands on the same visual window the last
    // group shows before teleporting to the real items.
    for (let i = items.length - cloneCount; i < items.length; i++) {
      this.leadingCloneGroup.push(
        track.insertBefore(this.createLoopClone(items[i]), insertionPoint),
      );
    }

    // Appended: clones of the first items, in order, for the "next" wrap.
    for (let i = 0; i < cloneCount; i++) {
      this.trailingCloneGroup.push(
        track.appendChild(this.createLoopClone(items[i])),
      );
    }
  }

  private scrollToElement(element: HTMLElement | null, smooth = true) {
    if (!element || !this.viewport) return;

    const left =
      this.viewport.scrollLeft +
      element.getBoundingClientRect().left -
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

  private scrollToIndex(index: number, smooth = true) {
    this.scrollToElement(this.items[index] ?? null, smooth);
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
    // In loop mode navigation is always allowed across the real items;
    // otherwise clamp at the last scrollable group.
    const next = this.loop
      ? Math.max(0, Math.min(index, this.count - 1))
      : Math.max(0, Math.min(index, this.maxIndex));
    // Clamping to the same position is a no-op: no movement at boundaries.
    if (next === this.index) return;
    this.index = next;
    this.scrollToIndex(next);
    this.dispatchChange(source);
  }

  /** Scroll past the boundary clone then teleport to the real item on the
   *  other side, so the wrap looks seamless. */
  private loopTo(targetIndex: number, source: CarouselChangeSource) {
    if (this.scrolling || this.count < 2) return;
    this.scrolling = true;

    // The edge clone that reproduces the wrapped window: the first appended
    // clone (mirror of item 0) for "next", the last prepended clone (mirror
    // of the last item, adjacent to the real items) for "previous".
    const clone =
      source === "next"
        ? this.trailingCloneGroup[0]
        : this.leadingCloneGroup[this.leadingCloneGroup.length - 1];
    if (!clone) {
      this.scrolling = false;
      return this.change(targetIndex, source);
    }

    // Scroll to the clone (visually identical to the real item at the other
    // end of the track), then teleport to the real item without letting the
    // jump emit a scroll-event change.
    this.scrollToElement(clone, true);
    this.loopFrame = requestAnimationFrame(() => {
      this.loopFrame = 0;
      this.scrollToElement(this.items[targetIndex] ?? null, false);
      this.index = targetIndex;
      this.dispatchChange(source);
      this.scrolling = false;
    });
  }

  private next = () => {
    if (this.disabled || this.scrolling) return;
    if (this.loop && this.count > 1) {
      if (this.index === this.count - 1) {
        this.loopTo(0, "next");
        return;
      }
      this.change(this.index + 1, "next");
      return;
    }
    if (this.index < this.maxIndex) {
      this.change(this.index + 1, "next");
    }
  };

  private previous = () => {
    if (this.disabled || this.scrolling) return;
    if (this.loop && this.count > 1) {
      if (this.index === 0) {
        this.loopTo(this.count - 1, "previous");
        return;
      }
      this.change(this.index - 1, "previous");
      return;
    }
    if (this.index > 0) {
      this.change(this.index - 1, "previous");
    }
  };

  private onScroll = () => {
    if (this.scrolling) {
      // A loop teleport is in flight: ignore scroll events from the jump.
      if (this.scrollFrame) cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = 0;
      return;
    }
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

      // In loop mode the user may scroll freely across all real items;
      // otherwise clamp at the last scrollable group.
      const next = this.loop
        ? Math.min(nearest, this.count - 1)
        : Math.min(nearest, this.maxIndex);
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
          ? html`<strata-icon-button
              size="small"
              class="strata-carousel__arrow"
              label=${strataTranslate(this, "media.previousItems")}
              icon="carbon:arrow-left"
              ?disabled=${this.disabled || (!this.loop && this.index === 0)}
              @click=${this.previous}
            ></strata-icon-button>`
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
                { length: this.loop ? this.count : this.maxIndex + 1 },
                (_, position) => html`
                  <button
                    type="button"
                    class="strata-carousel__dot"
                    ?data-active=${position === this.index}
                    ?disabled=${this.disabled}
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
      ${
        showArrows
          ? html`<strata-icon-button
              size="small"
              class="strata-carousel__arrow"
              label=${strataTranslate(this, "media.nextItems")}
              icon="carbon:arrow-right"
              ?disabled=${this.disabled || (!this.loop && this.index === this.maxIndex)}
              @click=${this.next}
            ></strata-icon-button>`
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
