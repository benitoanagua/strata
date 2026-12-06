import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Overlay.css?inline";
import type { OverlayAlign, OverlayPosition } from "../../types/overlay.js";
import type { CardHeading, CardAspectRatio } from "../../types/card.js";
import { TitleRendererMixin } from "../../mixins/TitleRenderer.js";
import { safeHref } from "../../utils/items.js";
import { strataTranslate } from "../../i18n.js";

const BaseClass = TitleRendererMixin(LitElement);

@customElement("strata-overlay")
export class StrataOverlay extends BaseClass {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: String }) title = "";
  /** Grayscale the image layer without affecting overlay text. */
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
  @property({ type: String }) align: OverlayAlign = "center";
  @property({ type: String }) position: OverlayPosition = "center";

  protected createRenderRoot() {
    return this;
  }

  private getOverlayClasses() {
    const classes = [
      "strata-overlay",
      `strata-overlay--align-${this.align}`,
      `strata-overlay--position-${this.position}`,
      `strata-overlay--aspect-${this.aspect_ratio}`,
      `strata-overlay--font-${this.font_group}`,
    ];
    if (this.feature_image) classes.push("strata-overlay--has-image");
    if (this.monochrome) classes.push("strata-overlay--monochrome");
    classes.push("strata-overlay--fill-full");
    return classes.join(" ");
  }

  render() {
    const url = safeHref(this.url);
    const tagUrl = safeHref(this.tag_url);
    const image = safeHref(this.feature_image);
    return html`
      <article class="${this.getOverlayClasses()}">
        ${
          image
            ? html`<img
                class="strata-overlay__image"
                src="${image}"
                alt="${this.image_alt}"
                loading="lazy"
                decoding="async"
              />`
            : ""
        }
        <div class="strata-overlay__content">
          ${
            this.tag_name
              ? html`<div class="strata-overlay__category">
                  ${tagUrl ? html`<a class="strata-overlay__category-link" href="${tagUrl}">${this.tag_name}</a>` : html`<span class="strata-overlay__category-label">${this.tag_name}</span>`}
                </div>`
              : ""
          }
          ${
            this.title
              ? url
                ? html`<a href="${url}" class="strata-overlay__title-link"
                    >${this.renderTitle()}</a
                  >`
                : this.renderTitle("strata-overlay__title")
              : ""
          }
          ${
            this.author_name || this.published_at || this.reading_time
              ? html`
                  <ul
                    class="strata-overlay__meta"
                    aria-label=${strataTranslate(this, "control.articleMetadata")}
                  >
                    ${this.author_name ? html`<li class="strata-overlay__meta-item">${this.author_name}</li>` : ""}
                    ${this.published_at ? html`<li class="strata-overlay__meta-item">${this.published_at}</li>` : ""}
                    ${this.reading_time ? html`<li class="strata-overlay__meta-item">${this.reading_time}</li>` : ""}
                  </ul>
                `
              : ""
          }
        </div>
      </article>
    `;
  }
}
