import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

type GalleryMedia = HTMLImageElement | HTMLVideoElement;
type GalleryLayout = "masonry" | "mosaic" | "uniform";
type LightboxAnimation = "slide" | "fade" | "scale";
type GalleryNavigation = "none" | "dots" | "thumbnails";

/** Responsive image/video gallery with mosaic layouts and an accessible lightbox. */
@customElement("strata-gallery")
export class StrataGallery extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      .grid {
        display: grid;
        grid-template-columns: repeat(var(--_cols, 3), minmax(0, 1fr));
        gap: var(--strata-space-4);
      }
      .grid--masonry {
        display: grid;
        grid-template-columns: repeat(var(--_cols, 3), minmax(0, 1fr));
        grid-auto-rows: 1px;
        gap: var(--strata-space-4);
        align-items: start;
      }
      .grid--mosaic {
        grid-auto-flow: dense;
        grid-auto-rows: 4px;
        row-gap: var(--strata-space-1);
      }
      .grid--uniform {
        align-items: stretch;
      }
      ::slotted(figure) {
        min-width: 0;
        margin: 0;
        overflow: hidden;
        border-radius: var(--strata-radius-small);
        cursor: zoom-in;
      }
      .grid--masonry ::slotted(figure) {
        display: block;
        width: auto;
        min-width: 0;
        margin: 0;
        break-inside: avoid;
      }
      .grid--mosaic ::slotted(figure) {
        grid-row: span 18;
      }
      .grid--mosaic ::slotted([data-size="wide"]) {
        grid-column: span 2;
      }
      .grid--mosaic ::slotted([data-size="tall"]) {
        grid-row: span 28;
      }
      .grid--mosaic ::slotted([data-size="large"]) {
        grid-column: span 2;
        grid-row: span 28;
      }
      .grid--uniform ::slotted(figure) {
        aspect-ratio: 4 / 3;
      }
      ::slotted(img),
      ::slotted(video) {
        display: block;
        width: 100%;
        max-width: 100%;
        height: auto;
        cursor: zoom-in;
      }
      dialog:not([open]) {
        display: none;
      }
      dialog[open] {
        position: fixed;
        inset: 0;
        margin: 0;
        width: 100vw;
        max-width: none;
        height: 100vh;
        height: 100dvh;
        max-height: none;
        padding: var(--strata-space-4)
          clamp(var(--strata-space-3), 3vw, var(--strata-space-8));
        border: 0;
        border-radius: 0;
        overflow: hidden;
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        display: flex;
        flex-direction: column;
        gap: var(--strata-space-3);
      }
      dialog::backdrop {
        background: var(--strata-color-overlay);
        opacity: 0.88;
      }
      .bar {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: center;
        flex: 0 0 auto;
        min-height: 2.5rem;
      }
      .bar .counter {
        grid-column: 1;
        justify-self: start;
      }
      .bar .close {
        grid-column: 3;
        justify-self: end;
      }
      .counter {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-mono);
        letter-spacing: 0.08em;
      }
      .stage {
        flex: 1 1 auto;
        min-height: 0;
        min-width: 0;
        display: grid;
        grid-template-columns: 2.75rem minmax(0, 1fr) 2.75rem;
        align-items: center;
        justify-items: center;
        gap: var(--strata-space-3);
        touch-action: pan-y;
      }
      .stage > img,
      .stage > video {
        display: block;
        width: auto;
        height: auto;
        max-width: 100%;
        max-height: calc(100dvh - 9rem);
        object-fit: contain;
        margin: auto;
        transition:
          opacity var(--strata-motion-slow) var(--strata-ease-standard),
          transform var(--strata-motion-slow) var(--strata-ease-standard);
      }
      .stage > img {
        flex: 0 1 auto;
        min-width: 0;
        min-height: 0;
      }
      .stage > button {
        width: 2.5rem;
        height: 2.5rem;
        min-width: 2.5rem;
        min-height: 2.5rem;
        border: 1px solid var(--strata-color-border-subtle);
        color: var(--strata-color-text-secondary);
        background: var(--strata-color-surface-page);
      }
      .stage > button:hover {
        color: var(--strata-color-text-primary);
        background: var(--strata-color-surface-hover);
      }
      .caption {
        flex: 0 0 auto;
        margin: 0;
        text-align: center;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      .navigation {
        display: flex;
        flex: 0 0 auto;
        justify-content: center;
        align-items: center;
        gap: var(--strata-space-2);
        flex-wrap: wrap;
      }
      .navigation button {
        overflow: hidden;
        border: 1px solid var(--strata-color-border-subtle);
        color: var(--strata-color-text-secondary);
      }
      .navigation button[aria-current="true"] {
        border-color: var(--strata-color-border-strong);
        outline: 1px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .navigation.dots button {
        width: 0.5rem;
        height: 0.5rem;
        min-width: 0.5rem;
        min-height: 0.5rem;
        padding: 0;
        border: 0;
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-border-strong);
      }
      .navigation.dots button[aria-current="true"] {
        background: var(--strata-color-text-primary);
        outline: 1px solid var(--strata-color-focus-ring);
      }
      .navigation.thumbnails button {
        width: 3.25rem;
        height: 2.25rem;
        min-width: 3.25rem;
        min-height: 2.25rem;
        padding: 0;
      }
      .navigation img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .stage[data-animation="slide"] > img,
      .stage[data-animation="slide"] > video {
        animation: strata-gallery-slide 0.24s ease both;
      }
      .stage[data-animation="fade"] > img,
      .stage[data-animation="fade"] > video {
        animation: strata-gallery-fade 0.24s ease both;
      }
      .stage[data-animation="scale"] > img,
      .stage[data-animation="scale"] > video {
        animation: strata-gallery-scale 0.24s ease both;
      }
      @keyframes strata-gallery-slide {
        from {
          opacity: 0.35;
          transform: translateX(1.25rem);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes strata-gallery-fade {
        from {
          opacity: 0.25;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes strata-gallery-scale {
        from {
          opacity: 0.35;
          transform: scale(0.96);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      button {
        display: inline-grid;
        place-items: center;
        min-width: 2.25rem;
        min-height: 2.25rem;
        border: 0;
        border-radius: var(--strata-radius-small);
        background: transparent;
        color: inherit;
        cursor: pointer;
      }
      button:hover {
        background: var(--strata-color-surface-hover);
      }
      button:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .counter {
        font: var(--strata-type-numeric-small) var(--strata-font-mono);
      }
      @media (max-width: 480px) {
        .grid {
          grid-template-columns: repeat(
            min(var(--_cols, 3), 2),
            minmax(0, 1fr)
          );
        }
        .grid--masonry {
          grid-template-columns: repeat(
            min(var(--_cols, 3), 2),
            minmax(0, 1fr)
          );
        }
        .grid--mosaic ::slotted([data-size="wide"]),
        .grid--mosaic ::slotted([data-size="large"]) {
          grid-column: span 2;
        }
        dialog {
          padding: var(--strata-space-2);
          gap: var(--strata-space-2);
        }
        .stage {
          grid-template-columns: 2rem minmax(0, 1fr) 2rem;
          gap: var(--strata-space-1);
        }
        .stage > button {
          width: 2rem;
          height: 2rem;
          min-width: 2rem;
          min-height: 2rem;
        }
        .stage > img,
        .stage > video {
          max-height: calc(100dvh - 7.5rem);
        }
        .navigation.thumbnails button {
          width: 2.75rem;
          height: 1.9rem;
          min-width: 2.75rem;
          min-height: 1.9rem;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        * {
          scroll-behavior: auto !important;
        }
      }
    `,
  ];

  @property({ type: Number }) columns = 3;
  @property({ type: String }) layout: GalleryLayout = "masonry";
  @property({ type: Boolean }) lightbox = true;
  @property({ type: String }) label = "";
  @property({ type: Boolean, attribute: "show-counter" }) showCounter = true;
  @property({ type: String }) animation: LightboxAnimation = "slide";
  @property({ type: String }) navigation: GalleryNavigation = "none";
  @property({ type: Boolean }) autoplay = false;
  @property({ type: Number, attribute: "autoplay-interval" }) autoplayInterval =
    7000;
  @property({ type: Boolean, attribute: "pause-on-hover" }) pauseOnHover =
    false;
  @state() private index = -1;
  private previouslyFocused: HTMLElement | null = null;
  private autoplayTimer?: number;
  private swipeStart: { x: number; y: number } | null = null;
  private layoutObserver?: ResizeObserver;

  private syncMediaStyles() {
    this.items().forEach((item) => {
      const media = item.matches("img, video")
        ? item
        : item.querySelector("img, video");
      if (!(media instanceof HTMLElement)) return;
      media.style.display = "block";
      media.style.width = "100%";
      media.style.maxWidth = "100%";
      media.style.height = this.layout === "masonry" ? "auto" : "100%";
      media.style.objectFit = "cover";
      if (media instanceof HTMLImageElement) {
        media.removeEventListener("load", this.syncMasonrySpans);
        media.addEventListener("load", this.syncMasonrySpans);
      } else if (media instanceof HTMLVideoElement) {
        media.removeEventListener("loadedmetadata", this.syncMasonrySpans);
        media.addEventListener("loadedmetadata", this.syncMasonrySpans);
      }
    });
    this.syncMasonrySpans();
  }

  private syncMasonrySpans = () => {
    if (this.layout !== "masonry") {
      this.items().forEach((item) => {
        item.style.gridRowEnd = "";
      });
      return;
    }
    const rowUnit = 1;
    const rowGap = 16;
    this.items().forEach((item) => {
      const media = this.media(item);
      if (!media) return;
      const width = item.getBoundingClientRect().width;
      if (!width) return;
      const naturalWidth =
        media instanceof HTMLImageElement
          ? media.naturalWidth
          : media.videoWidth;
      const naturalHeight =
        media instanceof HTMLImageElement
          ? media.naturalHeight
          : media.videoHeight;
      if (!naturalWidth || !naturalHeight) return;
      const caption = item.querySelector("figcaption");
      const captionHeight = caption?.getBoundingClientRect().height ?? 0;
      const contentHeight =
        (width * naturalHeight) / naturalWidth + captionHeight;
      const span = Math.max(
        1,
        Math.ceil((contentHeight + rowGap) / (rowUnit + rowGap)),
      );
      item.style.gridRowEnd = `span ${span}`;
    });
  };

  private onSlotChange = () => {
    this.items().forEach((item) => {
      if (item.matches("figure, img, video") && !item.hasAttribute("tabindex"))
        item.tabIndex = 0;
      if (item.matches("figure, img, video") && !item.hasAttribute("role"))
        item.setAttribute("role", "button");
    });
    this.syncMediaStyles();
    this.requestUpdate();
  };

  private items(): HTMLElement[] {
    const slot = this.renderRoot.querySelector("slot");
    return (slot?.assignedElements({ flatten: true }) ?? []) as HTMLElement[];
  }

  private media(item?: HTMLElement): GalleryMedia | undefined {
    if (!item) return undefined;
    if (item.matches("img, video")) return item as GalleryMedia;
    return (
      (item.querySelector("img, video") as GalleryMedia | null) ?? undefined
    );
  }

  private onItemKeydown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (!this.items().some((item) => event.composedPath().includes(item)))
      return;
    event.preventDefault();
    this.open(event);
  };

  private open(event: Event) {
    if (!this.lightbox) return;
    const path = event.composedPath();
    const items = this.items();
    const hit = items.findIndex(
      (item) => path.includes(item) || item.contains(event.target as Node),
    );
    if (hit < 0 || !this.media(items[hit])) return;
    this.index = hit;
    this.previouslyFocused = document.activeElement as HTMLElement;
    this.updateComplete.then(() => {
      const dialog = this.renderRoot.querySelector("dialog");
      if (dialog && !dialog.open) {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      }
      this.renderRoot.querySelector<HTMLButtonElement>(".close")?.focus();
    });
  }

  private stopAutoplay() {
    if (this.autoplayTimer !== undefined)
      window.clearInterval(this.autoplayTimer);
    this.autoplayTimer = undefined;
  }

  private syncAutoplay() {
    this.stopAutoplay();
    if (!this.autoplay || this.index < 0 || this.items().length < 2) return;
    const delay = Math.max(1000, Number(this.autoplayInterval) || 7000);
    this.autoplayTimer = window.setInterval(() => this.step(1), delay);
  }

  protected updated(changed: Map<string, unknown>) {
    if (!this.layoutObserver && typeof ResizeObserver === "function") {
      this.layoutObserver = new ResizeObserver(() => this.syncMasonrySpans());
      this.layoutObserver.observe(this);
    }
    this.renderRoot
      .querySelector<HTMLElement>(".grid")
      ?.style.setProperty(
        "--_cols",
        String(Math.min(4, Math.max(1, Number(this.columns) || 1))),
      );
    if (changed.has("layout") || changed.has("columns")) this.syncMediaStyles();
    if (
      changed.has("index") ||
      changed.has("autoplay") ||
      changed.has("autoplayInterval") ||
      changed.has("pauseOnHover")
    )
      this.syncAutoplay();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAutoplay();
    this.layoutObserver?.disconnect();
    this.layoutObserver = undefined;
  }

  private onPointerDown = (event: PointerEvent) => {
    this.swipeStart = { x: event.clientX, y: event.clientY };
  };
  private onPointerUp = (event: PointerEvent) => {
    if (!this.swipeStart) return;
    const dx = event.clientX - this.swipeStart.x;
    const dy = event.clientY - this.swipeStart.y;
    this.swipeStart = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2)
      this.step(dx < 0 ? 1 : -1);
  };

  private close = () => {
    const dialog = this.renderRoot.querySelector("dialog");
    if (dialog?.open && typeof dialog.close === "function") {
      dialog.close();
      return;
    }
    dialog?.removeAttribute("open");
    this.resetLightboxState();
  };

  private resetLightboxState = () => {
    this.stopAutoplay();
    this.index = -1;
    this.swipeStart = null;
    this.updateComplete.then(() => this.previouslyFocused?.focus());
  };

  private step = (direction: 1 | -1) => {
    const count = this.items().length;
    if (count) this.index = (this.index + direction + count) % count;
  };

  private onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.step(-1);
    }
  };

  private renderMedia(media?: GalleryMedia) {
    if (!media) return nothing;
    if (media instanceof HTMLVideoElement) {
      return html`<video
        src=${media.currentSrc || media.src}
        poster=${media.poster || nothing}
        controls
        autoplay
        playsinline
        aria-label=${media.getAttribute("aria-label") || this.t("media.galleryVideo")}
      ></video>`;
    }
    return html`<img src=${media.currentSrc || media.src} alt=${media.alt} />`;
  }

  render() {
    const items = this.items();
    const current = items[this.index];
    const media = this.media(current);
    const caption =
      current?.getAttribute("data-caption") ??
      current?.querySelector("figcaption")?.textContent?.trim() ??
      "";
    const animation = ["slide", "fade", "scale"].includes(this.animation)
      ? this.animation
      : "slide";
    const layout = ["masonry", "mosaic", "uniform"].includes(this.layout)
      ? this.layout
      : "masonry";
    return html`
      <div
        class="grid grid--${layout}"
        role="group"
        aria-label=${this.label || this.t("control.gallery")}
        @click=${this.open}
        @keydown=${this.onItemKeydown}
      >
        <slot @slotchange=${this.onSlotChange}></slot>
      </div>
      ${
        this.lightbox
          ? html` <dialog
              aria-label=${this.label || this.t("control.gallery")}
              @close=${this.resetLightboxState}
              @keydown=${this.onKey}
            >
              <div class="bar">
                ${this.showCounter ? html`<span class="counter">${this.index + 1} / ${items.length}</span>` : nothing}
                <button
                  class="close"
                  type="button"
                  aria-label=${this.t("overlay.closeGallery")}
                  @click=${this.close}
                >
                  <iconify-icon icon="carbon:close"></iconify-icon>
                </button>
              </div>
              <div
                class="stage"
                data-animation=${animation}
                @pointerdown=${this.onPointerDown}
                @pointerup=${this.onPointerUp}
                @pointercancel=${() => {
                  this.swipeStart = null;
                }}
                @mouseenter=${() => {
                  if (this.pauseOnHover) this.stopAutoplay();
                }}
                @mouseleave=${() => this.syncAutoplay()}
              >
                <button
                  type="button"
                  aria-label=${this.t("media.previousMedia")}
                  @click=${() => this.step(-1)}
                >
                  <iconify-icon icon="carbon:chevron-left"></iconify-icon>
                </button>
                ${this.renderMedia(media)}
                <button
                  type="button"
                  aria-label=${this.t("media.nextMedia")}
                  @click=${() => this.step(1)}
                >
                  <iconify-icon icon="carbon:chevron-right"></iconify-icon>
                </button>
              </div>
              ${caption ? html`<p class="caption">${caption}</p>` : nothing}
              ${
                this.navigation !== "none"
                  ? html` <nav
                      class="navigation ${this.navigation}"
                      aria-label=${this.t("media.galleryNavigation")}
                    >
                      ${items.map((item, itemIndex) => {
                        const itemMedia = this.media(item);
                        if (!itemMedia) return nothing;
                        const itemCaption =
                          item.getAttribute("data-caption") ??
                          item
                            .querySelector("figcaption")
                            ?.textContent?.trim() ??
                          `Item ${itemIndex + 1}`;
                        return html`<button
                          type="button"
                          aria-label=${itemCaption || `Show item ${itemIndex + 1}`}
                          aria-current=${itemIndex === this.index ? "true" : "false"}
                          @click=${() => {
                            this.index = itemIndex;
                          }}
                        >
                          ${
                            this.navigation === "thumbnails" &&
                            itemMedia instanceof HTMLImageElement
                              ? html`<img
                                  src=${itemMedia.currentSrc || itemMedia.src}
                                  alt=""
                                />`
                              : nothing
                          }
                        </button>`;
                      })}
                    </nav>`
                  : nothing
              }
            </dialog>`
          : nothing
      }
    `;
  }
}
