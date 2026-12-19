import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";
import { arrayProp } from "../../utils/array-prop.js";

export interface StrataRelationshipNode {
  id: string;
  label: string;
  kind?: string;
  href?: string;
}
export interface StrataRelationshipEdge {
  id: string;
  from: string;
  to: string;
  label: string;
}

/** Accessible, server-filtered relationship map rendered as a linked list. */
@customElement("strata-relationship-graph")
export class StrataRelationshipGraph extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      section {
        display: grid;
        gap: 12px;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 8px;
      }
      li {
        padding: 8px 0;
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      a {
        color: var(--strata-color-action-primary);
        text-underline-offset: 3px;
      }
      .kind,
      .relation {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      .relation {
        padding-inline: 6px;
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property({ type: String, attribute: "current-id" }) currentId = "";
  @property({ attribute: false }) nodes: StrataRelationshipNode[] = [];
  @property({ attribute: false }) relationships: StrataRelationshipEdge[] = [];
  render() {
    const nodes = arrayProp<StrataRelationshipNode>(this.nodes);
    const relationships = arrayProp<StrataRelationshipEdge>(this.relationships);
    const byId = new Map(nodes.map((node) => [node.id, node]));
    const rows = relationships.flatMap((edge) => {
      const from = byId.get(edge.from),
        to = byId.get(edge.to);
      if (!from || !to) return [];
      const other =
        from.id === this.currentId
          ? to
          : to.id === this.currentId
            ? from
            : undefined;
      if (!other) return [];
      return [{ edge, other }];
    });
    return html`<section
      aria-label=${this.label || this.t("relationship.graph")}
    >
      ${
        rows.length
          ? html`<ul>
              ${rows.map(({ edge, other }) => {
                const href = safeHref(other.href);
                return html`<li>
                  ${href ? html`<a href=${href}>${other.label}</a>` : html`<span>${other.label}</span>`}
                  ${other.kind ? html`<span class="kind"> · ${other.kind}</span>` : nothing}
                  <span class="relation">${edge.label}</span>
                </li>`;
              })}
            </ul>`
          : html`<slot></slot>`
      }
    </section>`;
  }
}
