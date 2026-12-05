import { html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Description list (entity ficha): native `<dl>/<dt>/<dd>` semantics with
 * server-rendered light-DOM rows:
 *
 * ```html
 * <strata-description-list label="Ficha del artículo">
 *   <div><dt>Autor</dt><dd>Ana Beltrán</dd></div>
 *   <div><dt>Estado</dt><dd><strata-badge tone="success" label="Publicado"></strata-badge></dd></div>
 * </strata-description-list>
 * ```
 *
 * Horizontal two-column layout from 720px up (rows use `display: contents`,
 * so dt/dd become grid items of the dl); stacked on mobile. Empty `<dd>`
 * renders an accessible em dash via the light-DOM stylesheet
 * (`DescriptionList.css`, imported from `main.css`).
 */
@customElement("strata-description-list")
export class StrataDescriptionList extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      dl {
        display: grid;
        grid-template-columns: minmax(140px, 220px) minmax(0, 1fr);
        gap: 8px 16px;
        margin: 0;
      }
      ::slotted(div) {
        display: contents;
      }
      @media (max-width: 719px) {
        dl {
          grid-template-columns: minmax(0, 1fr);
          gap: 2px;
        }
        ::slotted(div) {
          display: block;
          margin-bottom: 10px;
        }
      }
    `,
  ];

  /** Accessible name for the list (aria-label on the dl). */
  @property() label = "";

  render() {
    return html`<dl aria-label=${this.label || nothing}>
      <slot></slot>
    </dl>`;
  }
}
