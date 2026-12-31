import { html, nothing, unsafeCSS } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import { StrataElement } from "../StrataBase.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Gallery.css?inline";
import { strataTranslate } from "../../i18n.js";
import { deepActiveElement } from "../../utils/overlay.js";
import type {
  GalleryChangeDetail,
  GalleryLayout,
  LightboxAnimation,
  GalleryNavigation,
} from "../../types/gallery.js";

type GalleryMedia = HTMLImageElement | HTMLVideoElement;

/**
 * Responsive image/video gallery with masonry, mosaic, uniform and grid
 * layouts plus an accessible lightbox.
 *
 * Images keep their intrinsic proportions: they are never stretched or
 * squeezed to fit a cell. Each figure cell sizes itself around the image,
 * and captions sit below (or overlaid on uniform cells) with consistent
 * spacing and typography.
 *
 * Layout and lightbox are separate concerns:
 *
 * - **Layout** (CSS + measured aspect ratios): the grid responds to the
 *   container width, not the viewport. Each item's row span in masonry is
 *   computed from its measured aspect ratio so rows never collapse or leave
 *   accidental gaps.
 * - **Lightbox** (JS + `<dialog>`): focus management, keyboard navigation,
 *   touch swiping, optional dot/thumbnail navigation and autoplay live in
 *   the overlay, never in the grid.
 */
@customElement("strata-gallery")
export class StrataGallery extends StrataElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  /** Number of grid columns (clamped to 1-4). */
  @property({ type: Number }) columns = 3;
  /** Layout: masonry / mosaic / uniform / grid. */
  @property({ type: String }) layout: GalleryLayout = "masonry";
  /** Enable the lightbox overlay on item click. */
  @property({ type: Boolean }) lightbox = true;
  /** Show the current/total counter in the lightbox header. */
  @property({ type: Boolean, attribute: "show-counter" }) showCounter = true;
  /** Accessible label for the grid and lightbox regions. */
  @property({ type: String }) label = "";
  /** Lightbox transition: slide / fade / scale. */
  @property({ type: String }) animation: LightboxAnimation = "slide";
  /** Lightbox navigation: none / dots / thumbnails. */
  @property({ type: String }) navigation: GalleryNavigation = "none";
  /** Auto-advance the lightbox. */
  @property({ type: Boolean }) autoplay = false;
  /** Autoplay interval in milliseconds (minimum 1000). */
  @property({ type: Number, attribute: "autoplay-interval" }) autoplayInterval =
    7000;
  /** Pause autoplay when the pointer hovers the lightbox. */
  @property({ type: Boolean, attribute: "pause-on-hover" }) pauseOnHover =
    false;

  @state() private index = -1;
  private previouslyFocused: HTMLElement | null = null;
  private autoplayTimer?: number;
  private swipeStart: { x: number; y: number } | null = null;
  private layoutObserver?: ResizeObserver;
  private slotObserver?: MutationObserver;
  /** Last measured dimensions per item, used for masonry row spans. */
  private readonly measured = new WeakMap<
    HTMLElement,
    { width: number; height: number }
  >();
  /**
   * Original inline styles/attributes of slotted items before Gallery touched
   * them, restored on disconnect so unmounting leaves the consumer DOM clean.
   */
  private readonly itemOriginals = new Map<
    HTMLElement,
    {
      styles: Record<string, string>;
      attrs: Record<string, string | null>;
    }
  >();
  /** Inline style properties Gallery writes onto items and media. */
  private static readonly ITEM_STYLE_PROPS = [
    "display",
    "width",
    "height",
    "objectFit",
    "objectPosition",
    "gridRowEnd",
  ] as const;
  /** Attributes Gallery may set on items for keyboard/lightbox semantics. */
  private static readonly ITEM_ATTRS = [
    "tabindex",
    "role",
    "aria-label",
    "title",
  ] as const;

  @query(".grid") private gridElement?: HTMLElement;
  @query("slot") private slotElement?: HTMLSlotElement;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("click", this.onGridClick);
    this.addEventListener("keydown", this.onGridKeydown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAutoplay();
    this.restoreItemOriginals();
    this.layoutObserver?.disconnect();
    this.layoutObserver = undefined;
    this.slotObserver?.disconnect();
    this.slotObserver = undefined;
    this.index = -1;
    this.previouslyFocused = null;
    this.removeEventListener("click", this.onGridClick);
    this.removeEventListener("keydown", this.onGridKeydown);
  }

  /** Record an element's current inline styles/attributes before mutating it. */
  private preserveElement(el: HTMLElement) {
    if (this.itemOriginals.has(el)) return;
    const styles = {} as Record<string, string>;
    const style = el.style as unknown as Record<string, string>;
    for (const prop of StrataGallery.ITEM_STYLE_PROPS) {
      styles[prop] = style[prop] ?? "";
    }
    const attrs = {} as Record<string, string | null>;
    for (const name of StrataGallery.ITEM_ATTRS) {
      attrs[name] = el.getAttribute(name);
    }
    this.itemOriginals.set(el, { styles, attrs });
  }

  /** Undo every inline style/attribute Gallery wrote onto slotted content. */
  private restoreItemOriginals() {
    for (const [el, original] of this.itemOriginals) {
      const style = el.style as unknown as Record<string, string>;
      for (const [prop, value] of Object.entries(original.styles)) {
        style[prop] = value;
      }
      for (const [name, value] of Object.entries(original.attrs)) {
        if (value === null) el.removeAttribute(name);
        else el.setAttribute(name, value);
      }
    }
    this.itemOriginals.clear();
  }

  protected firstUpdated() {
    this.observeLayout();
    this.observeSlot();
    this.setColumnCount();
    this.syncMediaStyles();
  }

  protected updated(changed: Map<string, unknown>) {
    // Re-measure items whenever the DOM or configuration changes so masonry
    // row spans stay correct after items are added, removed or resized.
    this.syncMediaStyles();
    this.setColumnCount();
    if (
      changed.has("index") ||
      changed.has("autoplay") ||
      changed.has("autoplayInterval") ||
      changed.has("pauseOnHover")
    ) {
      this.syncAutoplay();
    }
  }

  /** Grid items: direct slotted figures, or bare images/videos. */
  private get items(): HTMLElement[] {
    const slot = this.slotElement;
    if (!slot) return [];
    return (slot.assignedElements({ flatten: true }) ?? []) as HTMLElement[];
  }

  /** Image or video inside a grid item. */
  private media(item?: HTMLElement): GalleryMedia | undefined {
    if (!item) return undefined;
    if (item.matches("img, video")) return item as GalleryMedia;
    return (
      (item.querySelector("img, video") as GalleryMedia | null) ?? undefined
    );
  }

  /** Observe container size so masonry spans are recomputed on resize. */
  private observeLayout() {
    if (this.layoutObserver || typeof ResizeObserver !== "function") return;
    this.layoutObserver = new ResizeObserver(() => this.scheduleSync());
    const target = this.gridElement ?? this;
    this.layoutObserver.observe(target);
  }

  /** Observe slot changes so added/removed items are measured. */
  private observeSlot() {
    const slot = this.slotElement;
    if (!slot || this.slotObserver) return;
    this.slotObserver = new MutationObserver(() => this.scheduleSync());
    this.slotObserver.observe(slot, { childList: true, subtree: true });
  }

  /** Debounce layout sync to the next update cycle. */
  private scheduleSync = () => {
    this.requestUpdate();
  };

  /** Reflect the clamped column count as a CSS custom property. */
  private setColumnCount() {
    const grid = this.gridElement;
    if (!grid) return;
    const cols = Math.min(4, Math.max(1, Number(this.columns) || 1));
    grid.style.setProperty("--_cols", String(cols));
  }

  /** Measure each item's rendered dimensions and apply masonry row spans. */
  private syncMediaStyles() {
    const gap = this.layout === "mosaic" ? 12 : 16;

    for (const item of this.items) {
      const media = this.media(item);
      if (!media) continue;
      this.preserveElement(item);
      this.preserveElement(media);

      // Apply consistent image styles directly so slotted media is always
      // styled correctly regardless of CSS selector support for slotted
      // descendants. Every image uses object-fit: cover and object-position:
      // center center so it fills its cell without deformation.
      media.style.display = "block";
      media.style.width = "100%";
      // Uniform and mosaic keep height: auto so the image respects its
      // intrinsic aspect ratio (captions sit below without distortion);
      // masonry fills the cell with height: 100%.
      media.style.height =
        this.layout === "uniform" || this.layout === "mosaic" ? "auto" : "100%";
      media.style.objectFit = "cover";
      media.style.objectPosition =
        media.getAttribute("data-object-position") ?? "center center";

      // Expose the caption as a title attribute so screen readers and native
      // tooltips can access the full text without relying on hover alone.
      const captionText =
        item.getAttribute("data-caption") ??
        item.querySelector("figcaption")?.textContent?.trim() ??
        "";
      const titleTarget = item.matches("figure")
        ? item
        : (item.querySelector("figure") ?? item);
      this.preserveElement(titleTarget);
      if (captionText) {
        titleTarget.setAttribute("title", captionText);
      }

      // Keyboard/lightbox semantics: items become focusable buttons only
      // when the lightbox can actually open for them.
      if (this.lightbox) {
        if (!item.hasAttribute("tabindex")) item.setAttribute("tabindex", "0");
        if (!item.hasAttribute("role") && !item.matches("a, button")) {
          item.setAttribute("role", "button");
        }
        if (captionText && !item.hasAttribute("aria-label")) {
          item.setAttribute("aria-label", captionText);
        }
      }

      const rect = item.getBoundingClientRect();
      const width = Math.max(0, rect.width);
      if (!width) continue;
      const explicit = item.getAttribute("data-aspect-ratio");
      let ratio: number;
      if (explicit) {
        const [w, h] = explicit.split("/").map(Number);
        ratio = w && h ? w / h : this.mediaRatio(media);
      } else {
        ratio = this.mediaRatio(media);
      }

      const idealHeight = width / ratio;
      const caption = item.querySelector("figcaption");
      const captionHeight = caption
        ? caption.getBoundingClientRect().height
        : 0;
      // Separation between image and caption (flex gap on the figure). Masonry
      // uses a block figure, so it has no inter-item gap there.
      const captionGap = this.layout === "masonry" ? 0 : 4;
      const contentHeight = idealHeight + captionHeight + captionGap;

      if (this.layout === "masonry" || this.layout === "mosaic") {
        const span = Math.max(1, Math.ceil((contentHeight + gap) / (1 + gap)));
        item.style.gridRowEnd = `span ${span}`;
      } else {
        item.style.gridRowEnd = "";
      }

      this.measured.set(item, { width, height: contentHeight });

      // Re-measure once the image has loaded (natural dimensions known).
      if (media instanceof HTMLImageElement) {
        if (media.complete && media.naturalWidth) {
          this.measureItem(item, media);
        } else {
          media.removeEventListener("load", this.onMediaLoad);
          media.addEventListener("load", this.onMediaLoad);
        }
      } else if (media instanceof HTMLVideoElement) {
        if (media.videoWidth) {
          this.measureItem(item, media);
        } else {
          media.removeEventListener("loadedmetadata", this.onMediaLoad);
          media.addEventListener("loadedmetadata", this.onMediaLoad);
        }
      }
    }
  }

  private onMediaLoad = (event: Event) => {
    const target = event.target as HTMLElement | null;
    const item = target
      ? (target.closest("figure") ?? target.parentElement ?? null)
      : null;
    if (item) this.measureItem(item, this.media(item) ?? undefined);
  };

  private measureItem(item: HTMLElement, media?: GalleryMedia) {
    if (!media) return;
    const rect = item.getBoundingClientRect();
    const width = Math.max(0, rect.width);
    if (!width) return;
    const ratio = this.mediaRatio(media);
    const idealHeight = width / ratio;
    const caption = item.querySelector("figcaption");
    const captionHeight = caption ? caption.getBoundingClientRect().height : 0;
    const captionGap = this.layout === "masonry" ? 0 : 4;
    const contentHeight = idealHeight + captionHeight + captionGap;

    this.measured.set(item, { width, height: contentHeight });

    if (this.layout === "masonry" || this.layout === "mosaic") {
      const gap = this.layout === "mosaic" ? 12 : 16;
      const span = Math.max(1, Math.ceil((contentHeight + gap) / (1 + gap)));
      item.style.gridRowEnd = `span ${span}`;
    }
  }

  private mediaRatio(media: GalleryMedia): number {
    const naturalWidth =
      media instanceof HTMLImageElement ? media.naturalWidth : media.videoWidth;
    const naturalHeight =
      media instanceof HTMLImageElement
        ? media.naturalHeight
        : media.videoHeight;
    if (naturalWidth && naturalHeight) return naturalWidth / naturalHeight;
    // Fallback: the rendered size.
    const { width, height } = media.getBoundingClientRect();
    return width && height ? width / height : 4 / 3;
  }

  private onGridClick = (event: Event) => {
    if (!this.lightbox) return;
    const path = event.composedPath();
    const items = this.items;
    const hit = items.findIndex(
      (item) => path.includes(item) || item.contains(event.target as Node),
    );
    if (hit < 0) return;
    // Interactive descendants and natively interactive items keep their own
    // behavior; only clicks on the item surface open the lightbox.
    const target = event.target;
    if (target instanceof HTMLElement) {
      const interactive = target.closest(StrataGallery.INTERACTIVE_SELECTOR);
      if (interactive === items[hit]) return;
      if (interactive && items[hit].contains(interactive)) return;
    }
    const media = this.media(items[hit]);
    if (!media) return;
    this.open(hit);
  };

  private static readonly INTERACTIVE_SELECTOR =
    'a[href], button, input, select, textarea, [contenteditable="true"]';

  private onGridKeydown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const path = event.composedPath();
    const hit = this.items.findIndex((item) => path.includes(item));
    if (hit < 0) return;
    const item = this.items[hit];
    const target = event.target;
    // Interactive descendants (links, buttons inside captions, form controls)
    // keep their native keyboard behavior; only the item itself activates
    // the lightbox.
    if (target instanceof HTMLElement) {
      const interactive = target.closest(StrataGallery.INTERACTIVE_SELECTOR);
      if (interactive && interactive !== item && item.contains(interactive)) {
        return;
      }
      // Natively interactive items (a link or button as the item) activate
      // themselves instead of opening the lightbox.
      if (interactive === item) return;
    }
    event.preventDefault();
    this.open(hit);
  };

  private open(index: number) {
    const items = this.items;
    if (!this.lightbox || items.length === 0) return;
    if (!this.media(items[index])) return;
    this.index = index;
    // Deepest focused node across shadow boundaries so focus returns to the
    // real control (e.g. inside a custom element) instead of its host.
    this.previouslyFocused = deepActiveElement(document);
    this.dispatchChange("open");
    this.updateComplete.then(() => {
      const dialog = this.renderRoot.querySelector("dialog");
      if (dialog && !dialog.open) {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      }
      this.renderRoot.querySelector<HTMLButtonElement>(".close")?.focus();
    });
  }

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
    const restore = this.previouslyFocused;
    this.previouslyFocused = null;
    this.updateComplete.then(() => {
      if (restore?.isConnected) restore.focus();
    });
  };

  private stopAutoplay() {
    if (this.autoplayTimer !== undefined) {
      window.clearInterval(this.autoplayTimer);
      this.autoplayTimer = undefined;
    }
  }

  private syncAutoplay() {
    this.stopAutoplay();
    if (!this.autoplay || this.index < 0 || this.items.length < 2) return;
    const delay = Math.max(1000, Number(this.autoplayInterval) || 7000);
    this.autoplayTimer = window.setInterval(() => this.step(1), delay);
  }

  private step = (direction: 1 | -1) => {
    const count = this.items.length;
    if (!count) return;
    const next = (this.index + direction + count) % count;
    if (next === this.index) return;
    this.index = next;
    this.dispatchChange("navigate");
  };

  private onLightboxKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.step(-1);
    }
  };

  private onPointerDown = (event: PointerEvent) => {
    this.swipeStart = { x: event.clientX, y: event.clientY };
  };

  private onPointerUp = (event: PointerEvent) => {
    if (!this.swipeStart) return;
    const dx = event.clientX - this.swipeStart.x;
    const dy = event.clientY - this.swipeStart.y;
    this.swipeStart = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      this.step(dx < 0 ? 1 : -1);
    }
  };

  private dispatchChange(source: "open" | "navigate") {
    this.dispatchEvent(
      new CustomEvent<GalleryChangeDetail>("strata-gallery-change", {
        detail: { index: this.index, total: this.items.length, source },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private renderMedia(media?: GalleryMedia) {
    if (!media) return nothing;
    if (media instanceof HTMLVideoElement) {
      return html`<video
        src=${media.currentSrc || media.src}
        poster=${media.poster || nothing}
        controls
        autoplay
        playsinline
        aria-label=${
          media.getAttribute("aria-label") ||
          strataTranslate(this, "media.galleryVideo")
        }
        loading="lazy"
        decoding="async"
      ></video>`;
    }
    return html`<img
      src=${media.currentSrc || media.src}
      alt=${media.alt}
      loading="lazy"
      decoding="async"
    />`;
  }

  render() {
    const items = this.items;
    const current = items[this.index];
    const media = this.media(current);
    const caption =
      current?.getAttribute("data-caption") ??
      current?.querySelector("figcaption")?.textContent?.trim() ??
      "";
    const animation = ["slide", "fade", "scale"].includes(this.animation)
      ? this.animation
      : "slide";
    const layout = ["masonry", "mosaic", "uniform", "grid"].includes(
      this.layout,
    )
      ? this.layout
      : "masonry";

    return html`
      <div
        class="grid grid--${layout}"
        role="group"
        aria-label=${this.label || strataTranslate(this, "control.gallery")}
        @slotchange=${this.scheduleSync}
      >
        <slot></slot>
      </div>
      ${
        this.lightbox
          ? html`<dialog
              aria-label=${this.label || strataTranslate(this, "control.gallery")}
              @close=${this.resetLightboxState}
              @keydown=${this.onLightboxKeydown}
            >
              <div class="bar">
                ${
                  this.showCounter
                    ? html`<span class="counter"
                        >${this.index + 1} / ${items.length}</span
                      >`
                    : nothing
                }
                <button
                  class="close"
                  type="button"
                  aria-label=${strataTranslate(this, "overlay.closeGallery")}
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
                  aria-label=${strataTranslate(this, "media.previousMedia")}
                  @click=${() => this.step(-1)}
                >
                  <iconify-icon icon="carbon:chevron-left"></iconify-icon>
                </button>
                ${this.renderMedia(media)}
                <button
                  type="button"
                  aria-label=${strataTranslate(this, "media.nextMedia")}
                  @click=${() => this.step(1)}
                >
                  <iconify-icon icon="carbon:chevron-right"></iconify-icon>
                </button>
              </div>
              ${caption ? html`<p class="caption">${caption}</p>` : nothing}
              ${
                this.navigation !== "none"
                  ? html`<nav
                      class="navigation ${this.navigation}"
                      aria-label=${strataTranslate(this, "media.galleryNavigation")}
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
                                  loading="lazy"
                                  decoding="async"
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
