import { LitElement, html, css } from "lit";
import { styleMap } from "lit/directives/style-map.js";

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
      background: var(--strata-color-gray-200);
      overflow: hidden;
    }
    .strata-progress__bar {
      height: 100%;
      background: var(--strata-color-action-primary);
      transition: width var(--strata-motion-normal) var(--strata-ease-standard);
    }
    @media (prefers-reduced-motion: reduce) {
      .strata-progress__bar {
        transition: none;
      }
    }
  `;
  @property({ type: Number }) value = 0;
  @property() label = "";
  render() {
    return html`<div
      class="strata-progress__track"
      role="progressbar"
      aria-label="${this.label || strataTranslate(this, "control.progress")}"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="${Math.max(0, Math.min(100, this.value))}"
    >
      <div
        class="strata-progress__bar"
        style=${styleMap({ width: `${Math.max(0, Math.min(100, this.value))}%` })}
      ></div>
    </div>`;
  }
}
