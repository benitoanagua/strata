import { html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

export type StrataDescriptionListVariant = "horizontal" | "vertical";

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
 * `variant="horizontal"` (default) renders a two-column grid from 720px up
 * (rows use `display: contents`, so dt/dd become grid items of the dl and
 * share the same column tracks); below 720px terms stack above values.
 * `variant="vertical"` stacks term above description at every width, suited
 * to long editorial values. `divider` adds a hairline under each record
 * (never after the last) using the border-subtle token. Empty `<dd>`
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
        column-gap: var(--strata-space-4);
        row-gap: var(--strata-space-2);
        margin: 0;
      }
      ::slotted(div) {
        display: contents;
      }
      /* Vertical: each row is a plain block box so records own their
         spacing; the dl drops out of grid layout entirely. */
      :host([variant="vertical"]) dl {
        display: block;
      }
      :host([variant="vertical"]) ::slotted(div) {
        display: block;
      }
      /* Dividers are drawn as borders on the dt/dd cells. In the horizontal
         grid the column gap would break the rule, so it collapses to 0 and
         the description cell carries the spacing as padding instead. */
      :host([divider]) dl {
        column-gap: 0;
        row-gap: var(--strata-space-3);
      }
      @media (max-width: 719px) {
        :host(:not([variant="vertical"])) dl {
          grid-template-columns: minmax(0, 1fr);
          row-gap: var(--strata-space-3);
        }
        ::slotted(div) {
          display: block;
        }
      }
    `,
  ];

  /** Accessible name for the list (aria-label on the dl). */
  @property() label = "";

  /**
   * `horizontal` (default): two columns from 720px, stacked below.
   * `vertical`: term above description at every width.
   */
  @property({ reflect: true }) variant: StrataDescriptionListVariant =
    "horizontal";

  /** Hairline separators between records (no trailing separator). */
  @property({ type: Boolean, reflect: true }) divider = false;

  render() {
    return html`<dl aria-label=${this.label || nothing}>
      <slot></slot>
    </dl>`;
  }
}
