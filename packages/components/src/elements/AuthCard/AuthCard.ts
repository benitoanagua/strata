import { html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Centered authentication/access card: real `<h1>` title, description and an
 * `actions` slot for the primary action. Reading-width column via tokens.
 * SSR-readable before upgrade.
 */
@customElement("strata-auth-card")
export class StrataAuthCard extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: grid;
        place-items: center;
        min-height: 100%;
        padding: var(--strata-space-4);
      }
      .strata-auth-card {
        display: grid;
        gap: var(--strata-space-3);
        width: 100%;
        max-width: 26rem;
        padding: var(--strata-space-4);
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
      }
      .strata-auth-card__title {
        margin: 0;
        font: var(--strata-type-headline-small) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
      }
      .strata-auth-card__description {
        margin: 0;
        font: var(--strata-type-body-medium) var(--strata-font-serif);
        color: var(--strata-color-text-secondary);
      }
      .strata-auth-card__actions {
        display: flex;
        gap: var(--strata-space-2);
        flex-wrap: wrap;
      }
    `,
  ];

  @property({ type: String }) title = "";
  @property({ type: String }) description = "";

  render() {
    return html`<div class="strata-auth-card">
      <h1 class="strata-auth-card__title">${this.title}</h1>
      ${
        this.description
          ? html`<p class="strata-auth-card__description">
              ${this.description}
            </p>`
          : nothing
      }
      <div class="strata-auth-card__actions"><slot></slot></div>
    </div>`;
  }
}
