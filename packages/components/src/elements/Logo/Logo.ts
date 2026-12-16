import { LitElement, html, unsafeCSS } from "lit";
import { customElement } from "lit/decorators.js";
import componentCSS from "./Logo.css?inline";
import { adoptLightDomStyles } from "../../utils/light-dom-styles.js";

adoptLightDomStyles(componentCSS, "strata-logo");

const STRATA_WORDMARK = "Strata";

@customElement("strata-logo")
export class StrataLogo extends LitElement {
  static styles = [unsafeCSS(componentCSS)];

  // El componente usa el sistema de estilos global de STRATA
  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();

    if (!this.className.trim()) {
      this.className = "strata-logo--default";
    }
    this.classList.add("strata-logo");
  }

  render() {
    return html`<span
      class="strata-logo__wordmark"
      role="img"
      aria-label="Strata"
      >${STRATA_WORDMARK}</span
    >`;
  }
}
