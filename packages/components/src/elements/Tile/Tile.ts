import { LitElement, html, nothing, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Tile.css?inline";
import { safeHref } from "../../utils/items.js";

/**
 * strata-tile — a background image with a short title overlaid on a contrast
 * scrim. Renders as an anchor when `href` is set, a plain container otherwise.
 * Optional default slot adds supporting text under the title.
 *
 * Part of the opt-in Extras distribution: import
 * `@strata-design-system/components/extras/tile`.
 */
@customElement("strata-tile")
export class StrataTile extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  /** Background image URL. Empty renders the surface fallback. */
  @property({ type: String }) src = "";
  /** Short overlaid title — preferably a single word. */
  @property({ type: String }) title = "";
  /** Optional link target; unsafe URLs are dropped. */
  @property({ type: String }) href = "";
  /** Alt text for informative images; empty marks the image decorative. */
  @property({ type: String }) alt = "";

  render() {
    const href = safeHref(this.href);
    const body = html`
      ${
        this.src
          ? html`<img
              class="strata-tile__image"
              src="${this.src}"
              alt="${this.alt}"
              loading="lazy"
            />`
          : nothing
      }
      <span class="strata-tile__scrim" aria-hidden="true"></span>
      <span class="strata-tile__content">
        <span class="strata-tile__title">${this.title}</span>
        <slot></slot>
      </span>
    `;
    return href
      ? html`<a class="strata-tile" href="${href}">${body}</a>`
      : html`<div class="strata-tile">${body}</div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "strata-tile": StrataTile;
  }
}
