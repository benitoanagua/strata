import { LitElement, html, nothing, unsafeCSS } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Slideshow.css?inline";
import type {
  SlideshowAlignment,
  SlideshowChangeSource,
  SlideshowChangeEvent,
  SlideshowFit,
  SlideshowImageTreatment,
  SlideshowNavigation,
  SlideshowTransition,
} from "../../types/slideshow.js";
import { strataTranslate } from "../../i18n.js";
// Arrow navigation reuses the existing STRATA IconButton so the controls
// share the official look and every interactive state instead of inventing
// an independent visual language.
import "../IconButton/IconButton.js";

const INTERACTIVE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button",
  "input",
  "select",
  "textarea",
  "summary",
  "audio[controls]",
  "video[controls]",
  "[contenteditable]:not([contenteditable='false'])",
  "[role='button']",
  "[role='link']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

// Same list without the tabindex clause: managed slides receive tabindex for
// scroll access, which must not count as consumer interactivity.
const STRICT_INTERACTIVE_SELECTOR = INTERACTIVE_SELECTOR.replace(
  ",[tabindex]:not([tabindex='-1'])",
  "",
);

const SLIDE_ATTRIBUTES = [
  "data-active",
  "inert",
  "aria-hidden",
  "role",
  "aria-roledescription",
  "aria-label",
  "tabindex",
] as const;

type SlideAttribute = (typeof SLIDE_ATTRIBUTES)[number];
type AttributeSnapshot = Map<SlideAttribute, string | null>;

interface SlideAction {
  label: string;
  variant: "filled" | "outlined" | "text";
}

@customElement("strata-slideshow")
export class StrataSlideshow extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  /** Navigation controls: none / dots / arrows-dots. */
  @property({ type: String }) navigation: SlideshowNavigation = "dots";
  /** When true, navigation wraps from last to first and back seamlessly. */
  @property({ type: Boolean }) loop = false;
  /** Auto-advance to the next slide. */
  @property({ type: Boolean, attribute: "auto-play" }) autoPlay = false;
  /** Autoplay interval in milliseconds (minimum 1000). */
  @property({ type: Number }) interval = 5000;
  /** Slide transition: none / fade / slide. */
  @property({ type: String }) transition: SlideshowTransition = "fade";
  /** Transition duration in milliseconds. */
  @property({ type: Number }) duration = 500;
  /** Slide aspect ratio (e.g. "16 / 9", "1 / 1"). */
  @property({ type: String }) aspectRatio = "16 / 9";
  /** Media fitting: cover (default) or contain. */
  @property({ type: String }) fit: SlideshowFit = "cover";
  /** Image treatment: monochrome (default) or original. Applied to the image
   *  layer only, never to the editorial content or controls. */
  @property({ type: String }) imageTreatment: SlideshowImageTreatment =
    "monochrome";
  /** Editorial content alignment: bottom-left or center. */
  @property({ type: String }) alignment: SlideshowAlignment = "bottom-left";
  /** Pause autoplay when the pointer hovers the slideshow. */
  @property({ type: Boolean }) pauseOnHover = true;
  /** Pause autoplay when the slideshow has focus. */
  @property({ type: Boolean }) pauseOnFocus = true;
  /** Accessible label for the slideshow region. */
  @property({ type: String }) label = "";

  @state() private index = 0;
  @state() private count = 0;
  @state() private autoplayPaused = false;
  @query(".viewport") private viewport?: HTMLElement;
  @query(".track") private track?: HTMLElement;

  private timer?: number;
  private pointerStart: { id: number; x: number; y: number } | null = null;
  private slideAttributeSnapshots = new Map<HTMLElement, AttributeSnapshot>();
  private motionQuery?: MediaQueryList;
  private observer?: MutationObserver;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("keydown", this.onKeydown);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
    this.motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    this.motionQuery?.addEventListener?.(
      "change",
      this.onMotionPreferenceChange,
    );
    this.observer = new MutationObserver(() => this.refresh());
    this.observer.observe(this, { childList: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAutoplay();
    this.releaseCapturedPointer();
    this.restoreAllSlides();
    this.removeEventListener("keydown", this.onKeydown);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.motionQuery?.removeEventListener?.(
      "change",
      this.onMotionPreferenceChange,
    );
    this.motionQuery = undefined;
    this.observer?.disconnect();
    this.observer = undefined;
  }

  protected firstUpdated() {
    this.refresh();
  }

  protected updated(changed: Map<string, unknown>) {
    const section = this.renderRoot.querySelector<HTMLElement>("section");
    if (section) {
      const valid = /^\s*\d+(?:\.\d+)?\s*(?:\/\s*\d+(?:\.\d+)?\s*)?$/.test(
        this.aspectRatio,
      );
      section.style.setProperty("--ratio", valid ? this.aspectRatio : "16 / 9");
      section.style.setProperty(
        "--duration",
        `${Math.max(0, this.duration)}ms`,
      );
    }
    if (changed.has("autoPlay")) {
      this.autoplayPaused = false;
      this.syncAutoplay();
    } else if (
      changed.has("interval") ||
      changed.has("loop") ||
      changed.has("autoplayPaused")
    ) {
      this.syncAutoplay();
    }
    if (
      changed.has("index") ||
      changed.has("transition") ||
      changed.has("alignment")
    ) {
      this.updateSlides();
    }
    if (changed.has("imageTreatment")) {
      this.syncImageFilter();
    }
    if (changed.has("pauseOnHover") || changed.has("pauseOnFocus")) {
      this.syncAutoplay();
    }
  }

  /** Slide elements provided as light-DOM children. Each child is one slide;
   * its editorial content is read from typed attributes and named slots and
   *  rendered internally by the slideshow (shadow DOM). Descendants of
   *  projected elements can never be styled from shadow CSS, so the slideshow
   *  owns the editorial markup instead of styling slotted content. */
  private get items(): HTMLElement[] {
    return Array.from(this.children).filter(
      (element): element is HTMLElement => element instanceof HTMLElement,
    );
  }

  private get reducedMotion() {
    return (
      this.motionQuery?.matches ??
      (typeof window !== "undefined" &&
        !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    );
  }

  /** Last index that still leaves at least one slide out of view. */
  private get maxIndex() {
    return Math.max(0, this.count - 1);
  }

  private snapshotSlide(slide: HTMLElement) {
    if (this.slideAttributeSnapshots.has(slide)) return;
    const snapshot: AttributeSnapshot = new Map();
    SLIDE_ATTRIBUTES.forEach((attribute) => {
      snapshot.set(attribute, slide.getAttribute(attribute));
    });
    this.slideAttributeSnapshots.set(slide, snapshot);
  }

  private restoreSlide(slide: HTMLElement) {
    const snapshot = this.slideAttributeSnapshots.get(slide);
    if (!snapshot) return;
    snapshot.forEach((value, attribute) => {
      if (value === null) slide.removeAttribute(attribute);
      else slide.setAttribute(attribute, value);
    });
    this.slideAttributeSnapshots.delete(slide);
  }

  private restoreAllSlides() {
    this.slideAttributeSnapshots.forEach((_snapshot, slide) =>
      this.restoreSlide(slide),
    );
  }

  private refresh = () => {
    const previousIndex = this.index;
    const currentSlides = new Set(this.items);

    this.slideAttributeSnapshots.forEach((_snapshot, slide) => {
      if (!currentSlides.has(slide)) this.restoreSlide(slide);
    });
    currentSlides.forEach((slide) => this.snapshotSlide(slide));

    this.count = currentSlides.size;
    this.index = Math.min(this.index, this.maxIndex);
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
      slide.setAttribute(
        "aria-label",
        `Slide ${position + 1} of ${this.count}`,
      );
      // Only the active slide is keyboard reachable; hidden slides must not
      // create confusing focus behavior.
      slide.setAttribute("tabindex", active ? "0" : "-1");
    });

    // Reflect the active state onto the internally rendered slides so the
    // shadow CSS can style the active slide (fade opacity, etc.).
    const shadowSlides =
      this.renderRoot?.querySelectorAll<HTMLElement>(".slide");
    shadowSlides?.forEach((slide, position) => {
      slide.toggleAttribute("data-active", position === this.index);
    });

    this.syncImageFilter();

    if (this.track) {
      if (this.transition === "slide" || this.transition === "none") {
        this.track.style.transform = `translate3d(${-this.index * 100}%, 0, 0)`;
      } else {
        this.track.style.removeProperty("transform");
      }
    }
  }

  private syncImageFilter() {
    const filter =
      this.imageTreatment === "monochrome" ? "grayscale(0.7)" : "none";
    this.renderRoot
      ?.querySelectorAll<HTMLElement>(".slide__media")
      .forEach((element) => element.style.setProperty("filter", filter));
  }

  private goTo(index: number, source: SlideshowChangeSource) {
    if (this.count < 1) return;
    const next = Math.max(0, Math.min(index, this.maxIndex));
    if (next === this.index) return;
    this.index = next;
    this.dispatchChange(source);
  }

  private moveNext(source: SlideshowChangeSource) {
    if (this.count < 2) return;
    if (this.index < this.maxIndex) {
      this.goTo(this.index + 1, source);
    } else if (this.loop) {
      this.goTo(0, source);
    }
  }

  private movePrevious(source: SlideshowChangeSource) {
    if (this.count < 2) return;
    if (this.index > 0) {
      this.goTo(this.index - 1, source);
    } else if (this.loop) {
      this.goTo(this.maxIndex, source);
    }
  }

  private next = () => this.moveNext("next");
  private previous = () => this.movePrevious("previous");

  private dispatchChange(source: SlideshowChangeSource) {
    this.dispatchEvent(
      new CustomEvent<SlideshowChangeEvent["detail"]>(
        "strata-slideshow-change",
        {
          detail: { index: this.index, total: this.count, source },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  // The slideshow root is a focusable region (tabindex=0) and would otherwise
  // match INTERACTIVE_SELECTOR on every composed path, disabling gestures and
  // keyboard navigation. Only consumer/slotted controls should veto them.
  private pathHitsInteractiveControl(event: Event) {
    const chrome = this.renderRoot?.firstElementChild ?? null;
    // Managed slides carry tabindex for scroll access but are not consumer
    // controls; only elements inside them should veto gestures.
    const slides = new Set(this.items);
    return event.composedPath().some((node) => {
      if (!(node instanceof HTMLElement) || node === chrome) return false;
      if (node.isContentEditable) return true;
      if (!node.matches(INTERACTIVE_SELECTOR)) return false;
      // Managed slides are exempt only when tabindex is the sole reason
      // they look interactive; a slide that is itself a control (input,
      // button, link, role=button, ...) still vetoes gestures/keys.
      if (slides.has(node)) return node.matches(STRICT_INTERACTIVE_SELECTOR);
      return true;
    });
  }

  private onPointerDown = (event: PointerEvent) => {
    if (
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0)
    )
      return;
    if (this.pathHitsInteractiveControl(event)) return;
    this.pointerStart = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    try {
      this.viewport?.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is unavailable for synthetic events and some embedded browsers.
    }
  };

  private releaseCapturedPointer(pointerId?: number) {
    const id = pointerId ?? this.pointerStart?.id;
    if (id === undefined) return;
    try {
      if (this.viewport?.hasPointerCapture?.(id))
        this.viewport.releasePointerCapture(id);
    } catch {
      // The pointer may already have been released by the browser.
    }
    this.pointerStart = null;
  }

  private onPointerCancel = (event: PointerEvent) => {
    this.releaseCapturedPointer(event.pointerId);
  };

  private onPointerUp = (event: PointerEvent) => {
    const start = this.pointerStart;
    if (!start || start.id !== event.pointerId) return;
    this.releaseCapturedPointer(event.pointerId);

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2)
      return;

    if (deltaX < 0) this.moveNext("swipe");
    else this.movePrevious("swipe");
  };

  private onKeydown = (event: KeyboardEvent) => {
    if (
      this.pathHitsInteractiveControl(event) ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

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
    if (
      !this.isConnected ||
      !this.autoPlay ||
      this.autoplayPaused ||
      this.count < 2 ||
      this.reducedMotion ||
      (this.pauseOnHover && this.matches(":hover")) ||
      (this.pauseOnFocus && this.matches(":focus-within")) ||
      document.hidden
    )
      return;

    const delay = Number.isFinite(this.interval)
      ? Math.max(1000, this.interval)
      : 5000;
    this.timer = window.setInterval(() => {
      if (
        (this.pauseOnHover && this.matches(":hover")) ||
        (this.pauseOnFocus && this.matches(":focus-within")) ||
        document.hidden
      )
        return;
      if (!this.loop && this.index === this.maxIndex) {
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

  private onMotionPreferenceChange = () => this.syncAutoplay();

  private stopAutoplay() {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
  }

  private toggleAutoplay = () => {
    this.autoplayPaused = !this.autoplayPaused;
    this.syncAutoplay();
  };

  /** Editorial content of a single slide, read from typed attributes and the
   *  `actions` JSON attribute, rendered inside the shadow root. Actions are
   *  real STRATA buttons (no slotted descendants to style), so their variant,
   *  label and focus ring come from `strata-button` itself. */
  private renderSlide(slide: HTMLElement, position: number) {
    const eyebrow = slide.getAttribute("eyebrow") ?? "";
    const heading = slide.getAttribute("heading") ?? "";
    const description = slide.getAttribute("description") ?? "";
    const text = slide.getAttribute("text") ?? "";
    const image = slide.getAttribute("image") ?? "";
    const hasImage = image.length > 0;
    const actions = this.parseActions(slide);

    return html`<div class="slide" part="slide">
      <div
        class="slide__media"
        part="slide-media"
        style=${hasImage ? `background-image: url("${image}")` : nothing}
      ></div>
      <div class="slide__overlay" part="slide-overlay"></div>
      <div class="slide__content" part="slide-content">
        ${
          eyebrow
            ? html`<span class="slide__eyebrow" part="slide-eyebrow"
                >${eyebrow}</span
              >`
            : nothing
        }
        ${
          heading
            ? html`<h2 class="slide__heading" part="slide-heading">
                ${heading}
              </h2>`
            : nothing
        }
        ${
          description
            ? html`<p class="slide__description" part="slide-description">
                ${description}
              </p>`
            : nothing
        }
        ${
          text
            ? html`<p class="slide__text" part="slide-text">${text}</p>`
            : nothing
        }
        ${
          actions.length
            ? html`<div class="slide__actions" part="slide-actions">
                ${actions.map(
                  (action, actionIndex) =>
                    html`<button
                      type="button"
                      class="slide__action slide__action--${action.variant}"
                      part="slide-action"
                      data-variant=${action.variant}
                      @click=${() =>
                        this.onActionClick(position, actionIndex, action)}
                    >
                      ${action.label}
                    </button>`,
                )}
              </div>`
            : nothing
        }
      </div>
    </div>`;
  }

  private parseActions(slide: HTMLElement): SlideAction[] {
    try {
      const raw = slide.getAttribute("actions");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (action): action is SlideAction =>
          action !== null &&
          typeof action === "object" &&
          typeof (action as SlideAction).label === "string",
      );
    } catch {
      return [];
    }
  }

  private onActionClick(
    slideIndex: number,
    actionIndex: number,
    action: SlideAction,
  ) {
    this.dispatchEvent(
      new CustomEvent("strata-slideshow-action", {
        detail: {
          slide: slideIndex,
          action: actionIndex,
          label: action.label,
          variant: action.variant,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** All navigation lives inside the image viewport — there is no external
   *  control area and no reserved space for controls that are not rendered. */
  private renderNavigation() {
    if (this.navigation === "none" || this.count < 2) return html``;

    const showArrows = this.navigation === "arrows-dots";
    const showDots =
      this.navigation === "dots" || this.navigation === "arrows-dots";

    return html`<div class="controls">
      ${
        showDots
          ? html`<div
              class="progress"
              role="group"
              aria-label=${strataTranslate(this, "media.chooseSlide")}
            >
              ${Array.from(
                { length: this.count },
                (_, position) => html`
                  <button
                    type="button"
                    class="progress__item"
                    ?data-active=${position === this.index}
                    aria-label=${strataTranslate(this, "media.goToSlide", {
                      index: position + 1,
                    })}
                    aria-current=${position === this.index ? "true" : "false"}
                    tabindex="0"
                    @click=${() => this.goTo(position, "dot")}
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
              class="nav-arrow nav-arrow--prev"
              label=${strataTranslate(this, "media.previousSlide")}
              icon="carbon:arrow-left"
              ?disabled=${!this.loop && this.index === 0}
              @click=${this.previous}
            ></strata-icon-button>`
          : html``
      }
      ${
        showArrows
          ? html`<strata-icon-button
              size="small"
              class="nav-arrow nav-arrow--next"
              label=${strataTranslate(this, "media.nextSlide")}
              icon="carbon:arrow-right"
              ?disabled=${!this.loop && this.index === this.maxIndex}
              @click=${this.next}
            ></strata-icon-button>`
          : html``
      }
      ${
        this.autoPlay && this.count > 1
          ? html`<button
              type="button"
              class="playback"
              aria-label=${
                this.autoplayPaused
                  ? strataTranslate(this, "media.resumeSlideshow")
                  : strataTranslate(this, "media.pauseSlideshow")
              }
              @click=${this.toggleAutoplay}
            >
              <iconify-icon
                class="playback__icon"
                icon=${this.autoplayPaused ? "carbon:play" : "carbon:pause"}
                aria-hidden="true"
              ></iconify-icon>
            </button>`
          : html``
      }
    </div>`;
  }

  render() {
    const classes = `slideshow slideshow--${this.transition} slideshow--align-${this.alignment}`;
    return html`<section
      class=${classes}
      role="region"
      aria-roledescription="slideshow"
      aria-label=${this.label || strataTranslate(this, "media.featuredStories")}
      aria-live=${this.autoPlay && !this.autoplayPaused ? "off" : "polite"}
      tabindex="0"
    >
      <div
        class="viewport"
        @pointerdown=${this.onPointerDown}
        @pointerup=${this.onPointerUp}
        @pointercancel=${this.onPointerCancel}
        @lostpointercapture=${this.onPointerCancel}
      >
        <div class="track">
          ${this.items.map((slide, position) =>
            this.renderSlide(slide, position),
          )}
        </div>
        ${this.renderNavigation()}
      </div>
    </section>`;
  }
}
