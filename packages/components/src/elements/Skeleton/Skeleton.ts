import { LitElement, html, css } from "lit";
import { styleMap } from "lit/directives/style-map.js";

import { customElement, property } from "lit/decorators.js";
import { strataTranslate } from "../../i18n.js";

@customElement("strata-skeleton")
export class StrataSkeleton extends LitElement {
  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .skeleton {
      display: block;
      height: var(--strata-space-4);
      background: var(--strata-color-gray-200);
      animation: strata-skeleton-pulse 1.2s ease-in-out infinite;
    }

    .skeleton--text {
      height: 0.75em;
      border-radius: var(--strata-radius-micro);
    }

    .skeleton--circle {
      aspect-ratio: 1;
      clip-path: circle(50%);
    }

    @keyframes strata-skeleton-pulse {
      50% {
        opacity: 0.45;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .skeleton {
        animation: none;
      }
    }
  `;

  @property({ type: String }) width = "100%";
  @property({ type: String }) height = "var(--strata-space-4)";
  @property({ type: String }) variant: "rectangular" | "text" | "circle" =
    "rectangular";
  @property({ type: Number }) lines = 1;

  render() {
    const count = Math.max(1, Math.min(20, Math.floor(this.lines || 1)));
    const className =
      this.variant === "text"
        ? "skeleton skeleton--text"
        : this.variant === "circle"
          ? "skeleton skeleton--circle"
          : "skeleton";
    const circleWidth =
      this.variant === "circle" && this.width === "100%"
        ? "40px"
        : this.width;
    const circleHeight =
      this.variant === "circle" && this.height === "var(--strata-space-4)"
        ? circleWidth
        : this.height;

    return html`
      <div role="status" aria-label=${strataTranslate(this, "common.loading")}>
        ${Array.from(
          { length: count },
          (_, index) => html`
            <div
              class=${className}
              style=${styleMap({
                width: this.variant === "circle" ? circleWidth : this.width,
                height:
                  this.variant === "circle" ? circleHeight : this.height,
                "margin-bottom":
                  index < count - 1 ? "var(--strata-space-2)" : "",
              })}
              aria-hidden="true"
            ></div>
          `,
        )}
      </div>
    `;
  }
}
