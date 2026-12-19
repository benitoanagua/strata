import { html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

export type StrataDescriptionListOrientation = "horizontal" | "vertical";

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
 * available — not the viewport. `orientation` is the explicit axis of the
 * list, independent of responsiveness:
 *
 * - `horizontal` (default): term left, value right. Stacked is the base
 *   presentation; from a 30rem container it switches to a two-column grid
 *   (rows use `display: contents`, so dt/dd become grid items of the dl
 *   and share the same column tracks) and falls back to stacked below it.
 * - `vertical`: term above value at every width — it never promotes to
 *   columns, no matter how much room the container has.
 *
 * A fixed-max `minmax()` term track is only used where the value column
 * is guaranteed room, which keeps badges, links and long values from
 * shattering. `divider` adds a hairline under each record (never after
 * the last) using the border-subtle token. Empty `<dd>` renders an
 * accessible em dash via the light-DOM stylesheet
 * (`DescriptionList.css`, imported from `main.css`).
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
      :host([orientation="vertical"]) dl {
        display: block;
      }
      /* Two columns only where the container leaves the value column real
         room. The term track keeps a bounded gutter; the value track takes
         the remainder and may shrink to 0-free minmax(0, 1fr). */
      @container (min-width: 30rem) {
        :host(:not([orientation="vertical"])) dl {
          grid-template-columns: minmax(140px, 220px) minmax(0, 1fr);
          column-gap: var(--strata-space-4);
          row-gap: var(--strata-space-2);
        }
        :host(:not([orientation="vertical"])) ::slotted(div) {
          display: contents;
        }
        /* Dividers are drawn as borders on the dt/dd cells. In the
           two-column grid the column gap would break the rule, so it
           collapses to 0 and the description cell carries the spacing as
           padding instead (see DescriptionList.css). */
        :host(:not([orientation="vertical"])[divider]) dl {
          column-gap: 0;
          row-gap: var(--strata-space-3);
        }
      }
    `,
  ];

  /** Accessible name for the list (aria-label on the dl). */
  @property() label = "";

  /**
   * `horizontal` (default): term left, value right — two columns from a
   * 30rem container, stacked below it. `vertical`: term above value at
   * every width, never switching back to columns.
   */
  @property({ reflect: true }) orientation: StrataDescriptionListOrientation =
    "horizontal";

  /** Hairline separators between records (no trailing separator). */
  @property({ type: Boolean, reflect: true }) divider = false;

  render() {
    return html`<dl aria-label=${this.label || nothing}>
      <slot></slot>
    </dl>`;
  }
}
