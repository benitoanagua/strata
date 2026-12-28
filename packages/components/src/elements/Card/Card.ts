import { LitElement, html, nothing, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Card.css?inline";
import type {
  CardOrientation,
  CardSize,
  CardVariant,
} from "../../types/card.js";
import { safeHref } from "../../utils/items.js";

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
  }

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

  /** When set, the whole card renders as a navigable `<a>`. Individual
   * regions keep their own semantics; actions in the `actions` slot remain
   * buttons. */
  @property({ type: String })
  url = "";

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

  render() {
    const url = safeHref(this.url);
    const link = Boolean(url);
    const classes = [
      "strata-card",
      `strata-card--variant-${this.variant}`,
      `strata-card--size-${this.size}`,
      `strata-card--orientation-${this.orientation}`,
    ].join(" ");

    const grid = html`
      <div class="strata-card__grid">
        ${
          this.mediaSlotAssigned
            ? html`<div class="strata-card__media">
                <slot name="media"></slot>
              </div>`
            : nothing
        }
        <div class="strata-card__content">
          <slot name="header"></slot>
          <slot></slot>
          <slot name="footer"></slot>
          <slot name="actions"></slot>
        </div>
      </div>
    `;

    if (link) {
      return html`<a class="${classes}" href=${url}>${grid}</a>`;
    }
    return html`<section class="${classes}">${grid}</section>`;
  }
}
