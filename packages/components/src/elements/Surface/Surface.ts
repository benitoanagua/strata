import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";

@customElement("strata-surface")
export class StrataSurface extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .strata-surface {
      box-sizing: border-box;
      padding: var(--strata-space-6);
      border-radius: var(--strata-radius-medium);
      border: var(--strata-border-medium) solid transparent;
      color: inherit;
      background-color: var(--strata-color-surface-raised);
    }
    :host([outlined]) .strata-surface {
      border-color: var(--strata-color-border-subtle);
    }
    /* Ink is the semantic inverse: primary ink becomes the surface and the
       raised paper tone becomes the text color, in both themes. The host
       carries the color too so slotted light-DOM content inherits it —
       shadow styles do not cross the slot boundary. */
    :host([variant="ink"]) {
      color: var(--strata-color-surface-raised);
    }
    :host([variant="ink"]) .strata-surface {
      color: var(--strata-color-surface-raised);
      background-color: var(--strata-color-text-primary);
    }
  `;

  @property({ type: Boolean, reflect: true }) outlined = false;
  @property({ reflect: true })
  variant: "paper" | "ink" = "paper";

  render() {
    return html`<section class="strata-surface"><slot></slot></section>`;
  }
}
