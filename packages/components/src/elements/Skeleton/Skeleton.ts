import { LitElement, html, css } from "lit";

import { customElement, property } from "lit/decorators.js";
import { strataTranslate } from "../../i18n.js";

@customElement("strata-skeleton")
export class StrataSkeleton extends LitElement {
  static styles = css`
    :host {
      display: block;
      width: 100%;
      /* Ancho intrínseco mínimo para que no se encoja a 0 dentro de un
         contenedor flex centrado; aún honra width: 100% en layouts. */
      min-width: var(--strata-space-10);
    }

    .strata-skeleton {
      display: flex;
      flex-direction: column;
      gap: var(--strata-space-2);
    }

    .skeleton {
      display: block;
      width: var(--sk-w, 100%);
      height: var(--sk-h, var(--strata-space-4));
      background: var(--strata-color-surface-subtle);
      animation: strata-skeleton-pulse 1.2s ease-in-out infinite;
    }

    .skeleton--text {
      height: var(--sk-h, 0.75em);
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

  private get lineSize(): { width: string; height: string } {
    if (this.variant === "circle") {
      const w = this.width === "100%" ? "40px" : this.width;
      const h = this.height === "var(--strata-space-4)" ? w : this.height;
      return { width: w, height: h };
    }
    return { width: this.width, height: this.height };
  }

  render() {
    const count = Math.max(1, Math.min(20, Math.floor(this.lines || 1)));
    const className =
      this.variant === "text"
        ? "skeleton skeleton--text"
        : this.variant === "circle"
          ? "skeleton skeleton--circle"
          : "skeleton";

    return html`
      <div
        class="strata-skeleton"
        role="status"
        aria-label=${strataTranslate(this, "common.loading")}
      >
        ${Array.from(
          { length: count },
          () => html` <div class=${className} aria-hidden="true"></div> `,
        )}
      </div>
    `;
  }

  // Line sizes are applied via CSSOM custom properties so the component works
  // under a strict CSP without style-src-attr 'unsafe-inline' (no styleMap).
  override updated() {
    const { width, height } = this.lineSize;
    this.shadowRoot
      ?.querySelectorAll<HTMLElement>(".skeleton")
      .forEach((el) => {
        el.style.setProperty("--sk-w", width);
        el.style.setProperty("--sk-h", height);
      });
  }
}
