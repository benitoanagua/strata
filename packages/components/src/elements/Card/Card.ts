import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Card.css?inline";
import type {
  CardHeading,
  CardDensity,
  CardMediaAlign,
  CardMediaWidth,
  CardAspectRatio,
} from "../../types/card.js";
import { TitleRendererMixin } from "../../mixins/TitleRenderer.js";
import { safeHref } from "../../utils/items.js";

// Aplicar el mixin a la clase base
const BaseClass = TitleRendererMixin(LitElement);

@customElement("strata-card")
export class StrataCard extends BaseClass {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: String }) title = "";
  @property({ type: String }) url = "";
  @property({ type: String }) excerpt = "";
  @property({ type: Boolean, attribute: "inline-mobile" }) inline_mobile =
    false;
  @property({ type: Boolean }) elevation = false;
  @property({ type: String, attribute: "font-group" }) font_group:
    "default" | "supplement" | "sans" | "serif" = "default";
  @property({ type: String }) icon: "none" | "photo" | "video" | "gallery" =
    "none";
  /** Images default to grayscale for the editorial monochrome system. */
  @property({ type: Boolean }) monochrome = true;
  @property({ type: String, attribute: "feature-image" }) feature_image = "";
  @property({ type: String, attribute: "image-alt" }) image_alt = "";
  @property({ type: String, attribute: "tag-name" }) tag_name = "";
  @property({ type: String, attribute: "tag-url" }) tag_url = "";
  @property({ type: String, attribute: "author-name" }) author_name = "";
  @property({ type: String, attribute: "author-url" }) author_url = "";
  @property({ type: String, attribute: "author-profile-image" })
  author_profile_image = "";
  @property({ type: String, attribute: "media-align" })
  media_align: CardMediaAlign = "left";
  @property({ type: String, attribute: "media-width" })
  media_width: CardMediaWidth = "is-half";
  @property({ type: Number, reflect: true }) heading: CardHeading = 3;
  @property({ type: String }) density: CardDensity = "normal";
  @property({ type: String, reflect: true }) size:
    "small" | "medium" | "large" | "hero" = "medium";
  @property({ type: String, attribute: "aspect-ratio" })
  aspect_ratio: CardAspectRatio = "monitor";
  @property({ type: String, attribute: "reading-time" }) reading_time = "";
  @property({ type: String, attribute: "published-at" }) published_at = "";
  @property({ type: Boolean, reflect: true }) bordered = false;

  protected createRenderRoot() {
    return this;
  }

  private getCardClasses() {
    const classes = ["strata-card", `strata-card--size-${this.size}`];
    if (this.bordered) classes.push("strata-card--bordered");
    if (this.elevation) classes.push("strata-card--elevated");
    if (this.elevation && this.feature_image)
      classes.push(`strata-card--elevated-media-${this.media_align}`);
    if (this.inline_mobile) classes.push("strata-card--inline-mobile");
    classes.push(`strata-card--font-${this.font_group}`);
    classes.push(`strata-card--density-${this.density}`);
    return classes.join(" ");
  }

  private getFlexClass() {
    if (this.media_width === "is-full") {
      return this.media_align === "bottom"
        ? "strata-card__container--column-reverse"
        : "strata-card__container--column";
    }
    if (this.media_align === "bottom")
      return "strata-card__container--column-reverse";
    if (this.media_align === "right") {
      return this.inline_mobile
        ? "strata-card__container--row-reverse"
        : "strata-card__container--responsive-row-reverse";
    }
    return this.inline_mobile
      ? "strata-card__container--row"
      : "strata-card__container--responsive-row";
  }

  private getFigureClass() {
    const classes = ["strata-card__figure"];
    if (this.media_width === "is-full") {
      classes.push("strata-card__figure--full");
    } else if (this.media_align === "left" || this.media_align === "right") {
      const widths: Record<CardMediaWidth, string> = {
        "is-full": "strata-card__figure--full",
        "is-half": "strata-card__figure--one-half",
        "is-two-fifths": "strata-card__figure--two-fifths",
        "is-one-third": "strata-card__figure--one-third",
        "is-one-quarter": "strata-card__figure--one-quarter",
        "is-one-fifth": "strata-card__figure--one-fifth",
      };
      classes.push(widths[this.media_width]);
    } else {
      classes.push("strata-card__figure--flexible");
    }
    classes.push(
      this.aspect_ratio === "square"
        ? "strata-card__figure--ratio-square"
        : this.aspect_ratio === "video"
          ? "strata-card__figure--ratio-video"
          : "strata-card__figure--ratio-monitor",
    );
    return classes.join(" ");
  }

  private getImageClasses() {
    return `strata-card__image ${this.monochrome ? "strata-card__image--monochrome" : ""}`;
  }

  render() {
    const url = safeHref(this.url);
    const authorUrl = safeHref(this.author_url);
    const tagUrl = safeHref(this.tag_url);
      return html`
      <div class="${this.getCardClasses()}">
        <div class="strata-card__container ${this.getFlexClass()}">
          ${
            this.feature_image
              ? html`
                  <figure class="${this.getFigureClass()}">
                    <a href="${url}">
                      <img
                        src="${this.feature_image}"
                        alt="${this.image_alt || this.title}"
                        class="${this.getImageClasses()}"
                      />
                    </a>
                    ${
                      this.icon === "photo"
                        ? html`<span
                              class="strata-card__media-shade"
                              aria-hidden="true"
                            ></span
                            ><iconify-icon
                              class="strata-card__media-icon"
                              icon="carbon:grid"
                              aria-hidden="true"
                            ></iconify-icon>`
                        : this.icon === "video"
                          ? html`<span
                                class="strata-card__media-shade"
                                aria-hidden="true"
                              ></span
                              ><iconify-icon
                                class="strata-card__media-icon"
                                icon="carbon:play"
                                aria-hidden="true"
                              ></iconify-icon>`
                          : this.icon === "gallery"
                            ? html`<span
                                  class="strata-card__media-shade"
                                  aria-hidden="true"
                                ></span
                                ><iconify-icon
                                  class="strata-card__media-icon"
                                  icon="carbon:grid"
                                  aria-hidden="true"
                                ></iconify-icon>`
                            : ""
                    }
                  </figure>
                `
              : ""
          }

          <div class="strata-card__content">
            ${this.tag_name ? html`<div class="strata-card__category">${tagUrl ? html`<a class="strata-card__category-link" href="${tagUrl}">${this.tag_name}</a>` : html`<span class="strata-card__category-label">${this.tag_name}</span>`}</div>` : ""}
            ${
              this.author_name
                ? html`
                    <div class="strata-card__author">
                      ${
                        this.author_profile_image
                          ? html`
                              <img
                                src="${this.author_profile_image}"
                                alt="${this.author_name}"
                                class="strata-card__author-image"
                              />
                            `
                          : html`<span
                              class="strata-card__author-bullet"
                            ></span>`
                      }
                      ${authorUrl ? html`<a href="${authorUrl}" class="strata-card__author-link">${this.author_name}</a>` : html`<span class="strata-card__author-link">${this.author_name}</span>`}
                    </div>
                  `
                : ""
            }

            <a href="${url}" class="strata-card__title-link">
              ${this.renderTitle()}
            </a>

            ${
              this.excerpt ? html`<p class="strata-card__excerpt">${this.excerpt}</p>` : ""
            }
            ${
              (this.published_at || this.reading_time)
                ? html`
                    <div class="strata-card__meta">
                      ${this.published_at ? html`<span class="strata-card__meta-item">${this.published_at}</span>` : ""}
                      ${this.reading_time ? html`<span class="strata-card__meta-item">${this.reading_time}</span>` : ""}
                    </div>
                  `
                : ""
            }
          </div>
        </div>
      </div>
    `;
  }
}
