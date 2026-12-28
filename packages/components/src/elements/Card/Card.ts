import "iconify-icon";
import "../../iconify.js";
import { LitElement, html, nothing, unsafeCSS } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Card.css?inline";
import type {
  CardOrientation,
  CardSize,
  CardVariant,
} from "../../types/card.js";
import { safeHref } from "../../utils/items.js";
import { strataTranslate } from "../../i18n.js";

/**
 * `strata-card` is a composable surface for heterogeneous content.
 *
 * It is built from optional regions — header, media, body (default slot),
 * footer and actions — that combine freely. Every region is optional, so a
 * card can be as simple as a single slotted paragraph or as rich as a full
 * editorial composition with media, metadata and actions.
 *
 * The component never imposes interactivity: an informative card is plain
 * markup. When the whole card is a navigation target, set `url` and the
 * root becomes a real `<a>`. Individual actions live in the `actions`
 * region as native `strata-button` elements.
 *
 * Regions are projected through native slots, so the consumer controls the
 * heading level, typography and markup inside each region. `strata-card`
 * only provides the surface, the spacing and the responsive layout.
 *
 * The `media` region is strictly optional: when nothing is assigned to it
 * the component renders no media container at all — no reserved height, no
 * placeholder and no fallback chrome. When media is present, slotted
 * images keep their intrinsic ratio by default; `media-ratio` opts into a
 * fixed frame (`cover` crop) for uniform grids. A media image that fails
 * to load is replaced by a controlled fallback region; a card without
 * media never shows one.
 *
 * Regions (all optional, projected via slots):
 * - `media`     — image, video or custom visual content.
 * - `header`    — title, byline, badges, author identity, metadata.
 * - body        — default slot; free-form editorial content.
 * - `footer`    — complementary information, dates, authorship.
 * - `actions`   — primary and secondary actions (`strata-button`).
 *
 * @fires — none; the component emits no events.
 */
@customElement("strata-card")
export class StrataCard extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  /** Visual appearance of the card surface. */
  @property({ type: String, reflect: true })
  variant: CardVariant = "outlined";

  /** Spacing scale applied to the card and its regions. */
  @property({ type: String, reflect: true })
  size: CardSize = "regular";

  /** Layout orientation. Horizontal cards collapse to vertical when the
   * container is too narrow (container query). */
  @property({ type: String, reflect: true })
  orientation: CardOrientation = "vertical";

  /** Fixed aspect ratio for the media region (e.g. `"16/9"`, `"1/1"`).
   * Empty keeps the media's intrinsic ratio. Ignored by horizontal
   * orientations, where the media column is height-driven. */
  @property({ type: String, attribute: "media-ratio" })
  mediaRatio = "";

  /** When set, the whole card renders as a navigable `<a>`. Individual
   * regions keep their own semantics; actions in the `actions` slot remain
   * buttons. */
  @property({ type: String })
  url = "";

  /** True while a slotted media image has not settled yet. */
  @state() private mediaPending = false;
  /** True when a slotted media image failed to load. */
  @state() private mediaFailed = false;

  private _observer: MutationObserver | undefined;

  private static readonly RATIO_PATTERN = /^\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/;

  /** Normalized `a/b` ratio, or "" when unset/invalid/`auto`. */
  private get mediaRatioValue(): string {
    const value = this.mediaRatio.trim();
    if (value === "" || value === "auto") return "";
    if (!StrataCard.RATIO_PATTERN.test(value)) return "";
    const [width, height] = value.split("/").map((part) => Number(part));
    if (!(width > 0) || !(height > 0)) return "";
    return `${width}/${height}`;
  }

  override connectedCallback() {
    super.connectedCallback();
    // Ensure the host is a block-level flex item that fills its container
    // (e.g. the catalog preview stage) instead of shrink-wrapping to its
    // slotted content. `width: 100%` covers block contexts; `flex-grow` covers
    // flex-item contexts such as the preview stage.
    this.style.display = "block";
    this.style.minWidth = "0";
    this.style.width = "100%";
    this.style.flex = "1 1 auto";

    // `error`/`load` do not bubble, but the capture phase still crosses the
    // host for slotted light-DOM descendants.
    this.addEventListener("error", this._onMediaEvent, true);
    this.addEventListener("load", this._onMediaEvent, true);

    // Slot assignment is derived from light-DOM children; observe them so
    // media/header/footer/actions appear and disappear reactively instead
    // of only on property changes.
    this._observer = new MutationObserver(() => {
      this.mediaFailed = false;
      this.requestUpdate();
    });
    this._observer.observe(this, {
      childList: true,
      attributes: true,
      attributeFilter: ["slot"],
    });

    // Re-render on every (re)connect: children mutated while the element
    // was disconnected produced no observer records, and Lit does not
    // necessarily schedule an update for a bare reconnect.
    this.requestUpdate();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener("error", this._onMediaEvent, true);
    this.removeEventListener("load", this._onMediaEvent, true);
    this._observer?.disconnect();
    this._observer = undefined;
  }

  private _onMediaEvent = (event: Event) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (!this._isMediaNode(target)) return;
    if (event.type === "error") {
      this.mediaFailed = true;
      this.mediaPending = false;
    } else {
      this.mediaFailed = false;
      this.mediaPending = this._mediaImages().some((img) => !img.complete);
    }
  };

  /** True when `el` is (or lives inside) a direct child assigned to `media`. */
  private _isMediaNode(el: Element): boolean {
    const root = el.closest('[slot="media"]');
    return root !== null && root.parentElement === this;
  }

  private _mediaImages(): HTMLImageElement[] {
    const images: HTMLImageElement[] = [];
    for (const node of this._assignedNodes("media")) {
      if (node instanceof HTMLImageElement) images.push(node);
      else images.push(...Array.from(node.querySelectorAll("img")));
    }
    return images;
  }

  private get mediaSlotAssigned() {
    return this._assignedNodes("media").length > 0;
  }

  private _assignedNodes(slotName: string): HTMLElement[] {
    // On first render the shadow slot may not exist yet (conditional
    // rendering), so fall back to light DOM children carrying the matching
    // `slot` attribute. This avoids a chicken-and-egg where the media slot
    // is never rendered because _assignedNodes("media") returns [] before
    // the slot exists.
    const slot = this.renderRoot.querySelector(
      `slot[name="${slotName}"]`,
    ) as HTMLSlotElement | null;
    if (slot) {
      return (
        slot
          .assignedElements({ flatten: true })
          .filter((el): el is HTMLElement => el instanceof HTMLElement) || []
      );
    }
    return Array.from(this.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el.getAttribute("slot") === slotName,
    );
  }

  override updated() {
    // Reconcile media status after each render: covers images that finished
    // (or failed) before the component upgraded, and media that is not an
    // image at all (video, custom visuals stay "ready" immediately).
    if (!this.mediaSlotAssigned) {
      if (this.mediaPending || this.mediaFailed) {
        this.mediaPending = false;
        this.mediaFailed = false;
      }
      return;
    }
    if (this.mediaFailed) return;
    const images = this._mediaImages();
    if (images.length === 0) {
      if (this.mediaPending) this.mediaPending = false;
      return;
    }
    // `complete && naturalWidth === 0` is the standard broken-image signal.
    // SVG sources are exempt: vector images can legitimately report a zero
    // natural width, and a real failure still surfaces through `error`.
    const broken = images.some((img) => {
      if (!(img.complete && img.naturalWidth === 0)) return false;
      const src = img.currentSrc || img.src;
      return !/\.svg($|\?)/i.test(src) && !src.startsWith("data:image/svg");
    });
    if (broken) {
      this.mediaFailed = true;
      this.mediaPending = false;
    } else {
      const pending = images.some((img) => !img.complete);
      if (pending !== this.mediaPending) this.mediaPending = pending;
    }
  }

  private get mediaStatus(): "loading" | "ready" | "error" {
    if (this.mediaFailed) return "error";
    return this.mediaPending ? "loading" : "ready";
  }

  render() {
    const url = safeHref(this.url);
    const link = Boolean(url);
    const classes = [
      "strata-card",
      `strata-card--variant-${this.variant}`,
      `strata-card--size-${this.size}`,
      `strata-card--orientation-${this.orientation}`,
      link ? "strata-card--linked" : "",
    ]
      .filter(Boolean)
      .join(" ");
    const ratio = this.mediaRatioValue;
    const hasActions = this._assignedNodes("actions").length > 0;

    // Actions live outside the link on linked cards: interactive content
    // must never nest inside an anchor. On plain cards they stay inside
    // the content column as the last region.
    const actionsRegion = hasActions
      ? html`<div class="strata-card__actions">
          <slot name="actions"></slot>
        </div>`
      : nothing;

    const content = html`
      <div class="strata-card__content">
        <slot name="header"></slot>
        <slot></slot>
        <slot name="footer"></slot>
        ${link ? nothing : actionsRegion}
      </div>
    `;

    const media = this.mediaSlotAssigned
      ? html`<div
          class="strata-card__media"
          data-status=${this.mediaStatus}
          ?data-ratio=${ratio !== ""}
          style=${ratio !== "" ? `--strata-card-media-ratio:${ratio}` : nothing}
        >
          <!-- The slot always stays mounted: an unassigned media node
               stops receiving load/error events, which would make a
               recovered image impossible to detect. The fallback is an
               overlay, not a replacement. -->
          <slot name="media"></slot>
          ${
            this.mediaFailed
              ? html`<div
                  class="strata-card__media-fallback"
                  aria-hidden="true"
                >
                  <iconify-icon
                    icon="carbon:image"
                    aria-hidden="true"
                  ></iconify-icon>
                  <span>${strataTranslate(this, "card.mediaUnavailable")}</span>
                </div>`
              : nothing
          }
        </div>`
      : nothing;

    if (link) {
      // The surface stays a <section>; the anchor wraps the grid and
      // stretches over the card padding via negative margins, so the
      // whole card — including its padding — navigates. Its accessible
      // name comes from the slotted title/body text.
      return html`
        <section class="${classes}">
          <a class="strata-card__grid strata-card__link" href=${url}>
            ${media} ${content}
          </a>
          ${actionsRegion}
        </section>
      `;
    }
    return html`
      <section class="${classes}">
        <div class="strata-card__grid">${media} ${content}</div>
      </section>
    `;
  }
}
