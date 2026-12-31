import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Tile.css?inline";
import type {
  TileAlign,
  TilePosition,
  CardAspectRatio,
} from "../../types/tile.js";
import type { CardHeading } from "../../types/card.js";
import { TitleRendererMixin } from "../../mixins/TitleRenderer.js";
import { safeHref } from "../../utils/items.js";
import { strataTranslate } from "../../i18n.js";
import { adoptLightDomStyles } from "../../utils/light-dom-styles.js";

adoptLightDomStyles(componentCSS, "strata-tile");

const BaseClass = TitleRendererMixin(LitElement);

@customElement("strata-tile")
export class StrataTile extends BaseClass {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: String }) title = "";
  /** Grayscale the image layer without affecting tile text. */
  @property({ type: Boolean }) monochrome = true;
  @property({ type: String }) url = "";
  @property({ type: String, attribute: "feature-image" }) feature_image = "";
  /** Empty image alt text marks the feature image as decorative. */
  @property({ type: String, attribute: "image-alt" }) image_alt = "";
  @property({ type: String, attribute: "tag-name" }) tag_name = "";
  @property({ type: String, attribute: "tag-url" }) tag_url = "";
  @property({ type: String, attribute: "author-name" }) author_name = "";
  @property({ type: String, attribute: "published-at" }) published_at = "";
  @property({ type: String, attribute: "reading-time" }) reading_time = "";
  @property({ type: String, attribute: "aspect-ratio" })
  aspect_ratio: CardAspectRatio = "monitor";
  @property({ type: Number, reflect: true }) heading: CardHeading = 2;
  @property({ type: String, attribute: "font-group" })
  font_group: "default" | "supplement" | "sans" | "serif" = "default";
  @property({ type: String }) align: TileAlign = "center";
  @property({ type: String }) position: TilePosition = "center";

  protected createRenderRoot() {
    return this;
  }

  private getTileClasses() {
    const classes = [
      "strata-tile",
      `strata-tile--align-${this.align}`,
      `strata-tile--position-${this.position}`,
      `strata-tile--aspect-${this.aspect_ratio}`,
      `strata-tile--font-${this.font_group}`,
    ];
    if (this.feature_image) classes.push("strata-tile--has-image");
    if (this.monochrome) classes.push("strata-tile--monochrome");
    classes.push("strata-tile--fill-full");
    return classes.join(" ");
  }

  render() {
    const url = safeHref(this.url);
    const tagUrl = safeHref(this.tag_url);
    const image = safeHref(this.feature_image);
    return html`
      <article class="${this.getTileClasses()}">
        ${
          image
            ? html`<img
                class="strata-tile__image"
                src="${image}"
                alt="${this.image_alt}"
                loading="lazy"
                decoding="async"
              />`
            : ""
        }
        <div class="strata-tile__content">
          ${
            this.tag_name
              ? html`<div class="strata-tile__category">
                  ${tagUrl ? html`<a class="strata-tile__category-link" href="${tagUrl}">${this.tag_name}</a>` : html`<span class="strata-tile__category-label">${this.tag_name}</span>`}
                </div>`
              : ""
          }
          ${
            this.title
              ? url
                ? html`<a href="${url}" class="strata-tile__title-link"
                    >${this.renderTitle()}</a
                  >`
                : this.renderTitle("strata-tile__title")
              : ""
          }
          ${
            this.author_name || this.published_at || this.reading_time
              ? html`
                  <ul
                    class="strata-tile__meta"
                    aria-label=${strataTranslate(this, "control.articleMetadata")}
                  >
                    ${this.author_name ? html`<li class="strata-tile__meta-item">${this.author_name}</li>` : ""}
                    ${this.published_at ? html`<li class="strata-tile__meta-item">${this.published_at}</li>` : ""}
                    ${this.reading_time ? html`<li class="strata-tile__meta-item">${this.reading_time}</li>` : ""}
                  </ul>
                `
              : ""
          }
        </div>
      </article>
    `;
  }
}
