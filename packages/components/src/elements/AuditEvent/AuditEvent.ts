import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import { safeHref } from "../../utils/items.js";

@customElement("strata-audit-event")
export class StrataAuditEvent extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    css`
      article {
        display: grid;
        gap: 6px;
        padding: 12px 0;
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      header {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 6px 12px;
      }
      .actor {
        font: var(--strata-type-title-medium) var(--strata-font-sans);
        font-weight: 600;
        color: var(--strata-color-text-primary);
      }
      .action {
        font: var(--strata-type-title-medium) var(--strata-font-sans);
        font-weight: 500;
        color: var(--strata-color-text-primary);
      }
      /* Colores semánticos por tipo de evento (estado del registro, no
         taxonomía de etiquetas: por eso se usan los tokens de feedback, no
         tagHue). "info" es el neutro por defecto (texto primario, sin carga
         cromática). Teal se reserva para enlaces/interactivos (target). Los
         colores de status tienen contraste suficiente sobre fondo claro. */
      .action[data-type="create"],
      .action[data-type="approve"] {
        color: var(--strata-color-status-success);
      }
      .action[data-type="update"] {
        color: var(--strata-color-status-info);
      }
      .action[data-type="delete"] {
        color: var(--strata-color-status-error);
      }
      .target {
        color: var(--strata-color-text-primary);
      }
      a.target {
        color: var(--strata-color-accent-link);
        text-underline-offset: 3px;
      }
      time,
      .date,
      .meta {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      p.details {
        margin: 0;
        font: var(--strata-type-reading-small) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
      }
      a {
        color: inherit;
        text-decoration: underline;
      }
      code {
        overflow-wrap: anywhere;
        font: var(--strata-type-label-small) var(--strata-font-mono);
      }
    `,
  ];
  @property({ type: String }) actor = "";
  @property({ type: String }) action = "";
  @property({ type: String }) target = "";
  @property({ type: String }) date = "";
  @property({ type: String, attribute: "date-time" }) dateTime = "";
  @property({ type: String }) details = "";
  @property({ type: String }) href = "";
  @property({ type: String, attribute: "event-id" }) eventId = "";
  @property({ type: String, attribute: "correlation-id" }) correlationId = "";
  @property({ type: String }) type:
    "create" | "update" | "delete" | "approve" | "info" = "info";
  render() {
    const href = safeHref(this.href);
    return html`<article>
      <header>
        <strong class="actor">${this.actor}</strong>
        <span class="action" data-type=${this.type}>${this.action}</span>
        ${
          this.target
            ? href
              ? html`<a class="target" href=${href}>${this.target}</a>`
              : html`<span class="target">${this.target}</span>`
            : ""
        }
        ${this.date ? html`<time class="date" datetime=${this.dateTime || ""}>${this.date}</time>` : ""}
      </header>
      ${this.details ? html`<p class="details">${this.details}</p>` : ""}
      ${this.eventId ? html`<div class="meta">ID: <code>${this.eventId}</code></div>` : ""}
      ${this.correlationId ? html`<div class="meta">Correlation: <code>${this.correlationId}</code></div>` : ""}<slot
      ></slot>
    </article>`;
  }
}
