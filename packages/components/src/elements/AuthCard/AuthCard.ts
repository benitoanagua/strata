import { html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Centered authentication/access card: a specialized visual composition for
 * sign-in, sign-out and access screens. It separates header, title,
 * description, main content, actions and auxiliary content through named
 * slots, while remaining a pure presentational composite: it implements no
 * authentication, authorization, form or session logic.
 *
 * The card is a composition over STRATA primitives (semantic surface tokens,
 * radii and type scale); it does not duplicate `strata-card` nor introduce a
 * second surface primitive.
 *
 * SSR-readable before upgrade: title, description and any slotted static
 * markup render in light DOM. All slot regions are always rendered so slotted
 * content projects correctly; empty regions collapse to zero height via CSS
 * Grid (empty `div` children have no intrinsic height), so no unnecessary
 * vertical space is created when a region is unused.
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
        max-width: 28rem;
        margin: 0 auto;
        padding: var(--strata-space-6);
        border: var(--strata-border-medium) solid
          var(--strata-color-border-strong);
        border-radius: var(--strata-radius-large);
        background: var(--strata-color-surface-raised);
        /* Sin elevación en reposo: la jerarquía se da por la superficie y el filete. */
        box-shadow: none;
      }
      .strata-auth-card__header {
        display: grid;
        gap: var(--strata-space-1);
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
      .strata-auth-card__content {
        display: grid;
        gap: var(--strata-space-2);
      }
      .strata-auth-card__actions {
        display: flex;
        gap: var(--strata-space-2);
        flex-wrap: wrap;
      }
      .strata-auth-card__aux {
        display: grid;
        gap: var(--strata-space-1);
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
    `,
  ];

  /** Main heading of the card (rendered as a real `<h1>`). */
  @property({ type: String }) title = "";
  /** Optional supporting description shown below the title. */
  @property({ type: String }) description = "";

  render() {
    return html`<div class="strata-auth-card">
      <div class="strata-auth-card__header">
        <slot name="header"
          ><h1 class="strata-auth-card__title">${this.title}</h1></slot
        >
        ${
          this.description
            ? html`<p class="strata-auth-card__description">
                ${this.description}
              </p>`
            : nothing
        }
      </div>
      <div class="strata-auth-card__content"><slot name="content"></slot></div>
      <div class="strata-auth-card__actions"><slot name="actions"></slot></div>
      <div class="strata-auth-card__aux"><slot name="aux"></slot></div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "strata-auth-card": StrataAuthCard;
  }
}
