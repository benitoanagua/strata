import { LitElement, html, nothing, PropertyValues, unsafeCSS } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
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
import { adoptLightDomStyles } from "../../utils/light-dom-styles.js";
import "../Badge/Badge.js";
import "../Avatar/Avatar.js";

adoptLightDomStyles(componentCSS, "strata-card");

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

  @state() private imageSize = { width: 0, height: 0 };

  @query("img") private imageElement?: HTMLImageElement;

  private imageObserver?: ResizeObserver;

  protected createRenderRoot() {
    return this;
  }

  protected updated(changedProperties: PropertyValues) {
    super.updated(changedProperties);
    this.setupObservers();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.cleanupObservers();
  }

  private setupObservers() {
    this.cleanupObservers();

    if (this.imageElement && typeof ResizeObserver === "function") {
      this.imageObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          this.imageSize = {
            width: entry.contentRect.width,
            height: entry.contentRect.height,
          };
        }
      });
      this.imageObserver.observe(this.imageElement);
    }
  }

  private cleanupObservers() {
    this.imageObserver?.disconnect();
  }

  private getCardClasses(hasImage = Boolean(this.feature_image)) {
    const classes = ["strata-card", `strata-card--size-${this.size}`];
    if (this.bordered) classes.push("strata-card--bordered");
    if (this.elevation) classes.push("strata-card--elevated");
    if (this.elevation && hasImage)
      classes.push(`strata-card--elevated-media-${this.media_align}`);
    if (this.inline_mobile) classes.push("strata-card--inline-mobile");
    classes.push(`strata-card--font-${this.font_group}`);
    classes.push(`strata-card--density-${this.density}`);
    return classes.join(" ");
  }

  private getFlexClass(hasImage = Boolean(this.feature_image)) {
    if (hasImage && this.media_width === "is-full")
      return "strata-card__container--column";
    if (this.media_align === "left" && this.inline_mobile)
      return "strata-card__container--row";
    if (this.media_align === "right" && this.inline_mobile)
      return "strata-card__container--row-reverse";
    if (this.media_align === "left")
      return this.inline_mobile
        ? "strata-card__container--row"
        : "strata-card__container--responsive-row";
    if (this.media_align === "right")
      return this.inline_mobile
        ? "strata-card__container--row-reverse"
        : "strata-card__container--responsive-row-reverse";
    return "strata-card__container--column-reverse";
  }

  private getFigureClass() {
    if (this.media_width === "is-full") return "strata-card__figure--full";
    const isHorizontal =
      this.media_align === "left" || this.media_align === "right";
    if (!isHorizontal) return "strata-card__figure--flexible";
    switch (this.media_width) {
      case "is-one-fifth":
        return "strata-card__figure--one-fifth";
      case "is-one-quarter":
        return "strata-card__figure--one-quarter";
      case "is-one-third":
        return "strata-card__figure--one-third";
      case "is-two-fifths":
        return "strata-card__figure--two-fifths";
      default:
        return "strata-card__figure--one-half";
    }
  }

  private getImageClasses() {
    const sizeClass =
      this.imageSize.width < 240
        ? "strata-card__image--compact"
        : this.imageSize.width <= 440
          ? "strata-card__image--standard"
          : "strata-card__image--large";
    const aspectClass =
      this.aspect_ratio === "square"
        ? "strata-card__image--square"
        : this.aspect_ratio === "video"
          ? "strata-card__image--video"
          : "strata-card__image--monitor";
    return `strata-card__image ${sizeClass} ${aspectClass}`;
  }

  render() {
    const url = safeHref(this.url);
    const authorUrl = safeHref(this.author_url);
    const tagUrl = safeHref(this.tag_url);
    const featureImage = safeHref(this.feature_image);
    const authorProfileImage = safeHref(this.author_profile_image);
    const cardClass = this.getCardClasses(Boolean(featureImage));
    const flexClass = this.getFlexClass(Boolean(featureImage));

    const image = featureImage
      ? html`
          <img
            src=${featureImage}
            alt=${this.image_alt || this.title}
            class=${
              this.monochrome
                ? `${this.getImageClasses()} strata-card__image--monochrome`
                : this.getImageClasses()
            }
          />
        `
      : null;

    return html`
      <div class=${cardClass}>
        <div class="strata-card__container ${flexClass}">
          ${
            image
              ? html`
                  <figure class="strata-card__figure ${this.getFigureClass()}">
                    ${url ? html`<a href=${url}>${image}</a>` : image}
                  </figure>
                `
              : nothing
          }

          <div class="strata-card__content">
            ${
              this.tag_name || this.author_name
                ? html`
                    <div class="strata-card__byline">
                      ${
                        this.tag_name
                          ? html`
                              <strata-badge
                                label=${this.tag_name}
                                hue="auto"
                                href=${tagUrl}
                              ></strata-badge>
                            `
                          : nothing
                      }
                      ${
                        this.author_name
                          ? html`
                              <span class="strata-card__author">
                                <strata-avatar
                                  size="small"
                                  variant="photo"
                                  label=${this.author_name}
                                  src=${authorProfileImage}
                                  aria-hidden="true"
                                ></strata-avatar>
                                ${
                                  authorUrl
                                    ? html`<a
                                        href=${authorUrl}
                                        class="strata-card__author-link"
                                        >${this.author_name}</a
                                      >`
                                    : html`<span
                                        class="strata-card__author-link"
                                        >${this.author_name}</span
                                      >`
                                }
                              </span>
                            `
                          : nothing
                      }
                    </div>
                  `
                : nothing
            }
            ${
              url
                ? html`<a href=${url} class="strata-card__title-link"
                    >${this.renderTitle()}</a
                  >`
                : html`<div class="strata-card__title-link">
                    ${this.renderTitle()}
                  </div>`
            }
            ${
              this.excerpt
                ? html`<p class="strata-card__excerpt">${this.excerpt}</p>`
                : nothing
            }
            ${
              this.published_at || this.reading_time
                ? html`
                    <div class="strata-card__meta">
                      ${
                        this.published_at
                          ? html`<span class="strata-card__meta-item"
                              >${this.published_at}</span
                            >`
                          : nothing
                      }
                      ${
                        this.reading_time
                          ? html`<span class="strata-card__meta-item"
                              >${this.reading_time}</span
                            >`
                          : nothing
                      }
                    </div>
                  `
                : nothing
            }
          </div>
        </div>
      </div>
    `;
  }
}
