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
 * The host is a CSS container (`container-type: inline-size`) and always
 * fills its parent, so the layout responds to the space actually
 * available — not the viewport. Stacked (term above value) is the base
 * presentation; from a 30rem container the horizontal variant switches
 * to a two-column grid (rows use `display: contents`, so dt/dd become
 * grid items of the dl and share the same column tracks). A fixed-max
 * `minmax()` term track is only used where the value column is guaranteed
 * room, which keeps badges, links and long values from shattering.
 * `variant="vertical"` stacks term above description at every width.
 * `divider` adds a hairline under each record (never after the last)
 * using the border-subtle token. Empty `<dd>` renders an accessible em
 * dash via the light-DOM stylesheet (`DescriptionList.css`, imported
 * from `main.css`).
 */
@customElement("strata-description-list")
export class StrataDescriptionList extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        container-type: inline-size;
      }
      dl {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        row-gap: var(--strata-space-1);
        margin: 0;
      }
      /* Vertical: each row is a plain block box so records own their
         spacing; the dl drops out of grid layout entirely. Row wrappers
         are block boxes by default, so no ::slotted override is needed. */
      :host([variant="vertical"]) dl {
        display: block;
      }
      /* Two columns only where the container leaves the value column real
         room. The term track keeps a bounded gutter; the value track takes
         the remainder and may shrink to 0-free minmax(0, 1fr). */
      @container (min-width: 30rem) {
        :host(:not([variant="vertical"])) dl {
          grid-template-columns: minmax(140px, 220px) minmax(0, 1fr);
          column-gap: var(--strata-space-4);
          row-gap: var(--strata-space-2);
        }
        :host(:not([variant="vertical"])) ::slotted(div) {
          display: contents;
        }
        /* Dividers are drawn as borders on the dt/dd cells. In the
           two-column grid the column gap would break the rule, so it
           collapses to 0 and the description cell carries the spacing as
           padding instead (see DescriptionList.css). */
        :host(:not([variant="vertical"])[divider]) dl {
          column-gap: 0;
          row-gap: var(--strata-space-3);
        }
      }
    `,
  ];

  /** Accessible name for the list (aria-label on the dl). */
  @property() label = "";

  /**
   * `horizontal` (default): two columns from a 30rem container, stacked
   * below it. `vertical`: term above description at every width.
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
