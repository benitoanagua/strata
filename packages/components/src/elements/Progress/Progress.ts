import { LitElement, html, css, nothing } from "lit";

import { customElement, property } from "lit/decorators.js";
import { strataTranslate } from "../../i18n.js";

@customElement("strata-progress")
export class StrataProgress extends LitElement {
  static styles = css`
    :host {
      display: block;
      width: 100%;
      /* Ancho intrínseco mínimo para que no se encoja a 0 dentro de un
         contenedor flex centrado; aún honra width: 100% en layouts. */
      min-width: var(--strata-space-10);
    }

    .strata-progress__track {
      height: 6px;
      background: var(--strata-color-surface-hover);
      overflow: hidden;
    }

    .strata-progress__bar {
      height: 100%;
      background: var(--strata-color-action-primary);
      transition: width var(--strata-motion-normal) var(--strata-ease-standard);
    }

    .strata-progress__bar--indeterminate {
      width: 35%;
      animation: strata-progress-indeterminate 1.4s ease-in-out infinite;
    }

    @keyframes strata-progress-indeterminate {
      from {
        transform: translateX(-110%);
      }
      to {
        transform: translateX(310%);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .strata-progress__bar {
        transition: none;
      }

      .strata-progress__bar--indeterminate {
        animation: none;
        transform: none;
      }
    }
  `;

  @property({ type: Number }) value = 0;
  @property() label = "";
  @property({ type: Boolean }) indeterminate = false;

  private get normalizedValue(): number {
    return Number.isFinite(this.value)
      ? Math.max(0, Math.min(100, this.value))
      : 0;
  }

  render() {
    const barClass = this.indeterminate
      ? "strata-progress__bar strata-progress__bar--indeterminate"
      : "strata-progress__bar";

    return html`<div
      class="strata-progress__track"
      role="progressbar"
      aria-label=${this.label || strataTranslate(this, "control.progress")}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow=${this.indeterminate ? nothing : this.normalizedValue}
    >
      <div class=${barClass}></div>
    </div>`;
  }

  // The bar width is applied via CSSOM (el.style.width) rather than a
  // styleMap/style attribute so the component works under a strict CSP
  // without style-src-attr 'unsafe-inline'.
  override updated() {
    const bar = this.shadowRoot?.querySelector<HTMLElement>(
      ".strata-progress__bar",
    );
    if (bar) {
      bar.style.width = this.indeterminate ? "" : `${this.normalizedValue}%`;
    }
  }
}
