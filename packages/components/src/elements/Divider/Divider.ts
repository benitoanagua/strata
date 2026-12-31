import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";

@customElement("strata-divider")
export class StrataDivider extends LitElement {
  static styles = css`
    :host {
      display: block;
      width: 100%;
    }
    .strata-divider {
      display: block;
      width: 100%;
      margin: 0;
      border: 0;
      border-top: var(--strata-border-small) solid
        var(--strata-color-border-subtle);
      box-sizing: border-box;
      color: inherit;
    }
    :host([variant="double"]) .strata-divider {
      border-top: var(--strata-border-small) solid
        var(--strata-color-border-subtle);
      border-bottom: var(--strata-border-small) solid
        var(--strata-color-border-subtle);
      height: var(--strata-space-1);
    }
    :host([variant="dashed"]) .strata-divider {
      border-top-style: dashed;
    }
  `;
  @property({ reflect: true }) variant: "solid" | "double" | "dashed" = "solid";
  render() {
    return html`<hr class="strata-divider" role="separator" />`;
  }
}
