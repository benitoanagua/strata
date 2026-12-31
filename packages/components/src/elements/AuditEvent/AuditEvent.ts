import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import { statusIndicatorStyles } from "../../utils/status-indicator-styles.js";
import { safeHref } from "../../utils/items.js";
import { registerStrataIcons } from "../../iconify.js";

// Registra los iconos de Carbon usados por este componente (idempotente).
registerStrataIcons();

export type StrataAuditEventType =
  "create" | "update" | "delete" | "approve" | "review" | "info";

export type StrataAuditEventVariant = "default" | "compact" | "detailed";

export type StrataAuditEventStatus = "success" | "warning" | "error" | "info";

/**
 * Acción → tratamiento cromático semántico (estado del registro, no taxonomía:
 * por eso se usan los tokens de feedback, nunca tagHue).
 *
 * - create / approve → verde (status-success)
 * - update / review  → azul (status-info)
 * - delete           → rojo (status-error)
 * - info / desconocido → neutro (texto primario, sin carga cromática)
 *
 * Teal queda reservado para enlaces e interactivos (target, focus), nunca se
 * usa como color de acción.
 */
const ACTION_ICON: Record<StrataAuditEventType, string> = {
  create: "carbon:add",
  update: "carbon:edit",
  delete: "carbon:close",
  approve: "carbon:checkmark",
  review: "carbon:information",
  info: "carbon:document",
};

/** Registro de auditoría inmutable: actor, acción, objetivo, fecha, descripción e identificadores técnicos. */
@customElement("strata-audit-event")
export class StrataAuditEvent extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    statusIndicatorStyles,
    css`
      :host {
        display: block;
      }
      article {
        display: grid;
        gap: var(--strata-space-2);
        padding: var(--strata-space-3) 0;
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
      }
      article:last-child {
        border-bottom: 0;
      }
      /* Variantes */
      article.strata-audit-event--compact {
        gap: var(--strata-space-1);
        padding: var(--strata-space-2) 0;
      }
      article.strata-audit-event--compact .details {
        display: none;
      }
      article.strata-audit-event--detailed {
        gap: var(--strata-space-3);
        padding: var(--strata-space-4) 0;
      }
      article.strata-audit-event--detailed .details {
        margin-top: var(--strata-space-1);
      }
      header {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: var(--strata-space-3);
        align-items: start;
      }
      header .event-head {
        display: flex;
        align-items: baseline;
        gap: var(--strata-space-2);
        flex-wrap: wrap;
      }
      /* Actor: mayor énfasis tipográfico del encabezado. */
      .actor {
        font: var(--strata-type-title-medium) var(--strata-font-sans);
        font-weight: 600;
        color: var(--strata-color-text-primary);
        min-width: 0;
      }
      /* Acción: principal indicador cromático del evento. El icono hereda el
         color del texto (currentColor) y nunca sustituye la etiqueta. */
      .action {
        display: inline-flex;
        align-items: center;
        gap: var(--strata-space-1);
        font: var(--strata-type-title-medium) var(--strata-font-sans);
        font-weight: 500;
        min-width: 0;
      }
      .action[data-type="create"],
      .action[data-type="approve"] {
        color: var(--strata-color-status-success);
      }
      .action[data-type="update"],
      .action[data-type="review"] {
        color: var(--strata-color-status-info);
      }
      .action[data-type="delete"] {
        color: var(--strata-color-status-error);
      }
      .action[data-type="info"] {
        color: var(--strata-color-text-primary);
      }
      /* Estado/resultado: StatusIndicator semántico (geometría por estado),
         nunca color como único portador de significado (va acompañado del
         texto de la acción). La tinta la aporta cada variante --*. */
      .status-dot {
        --strata-status-indicator-size: var(--strata-icon-small);
      }
      .status-dot--success {
        color: var(--strata-color-status-success);
      }
      .status-dot--warning {
        color: var(--strata-color-status-warning);
      }
      .status-dot--error {
        color: var(--strata-color-status-error);
      }
      .status-dot--info {
        color: var(--strata-color-text-primary);
      }
      .action-icon {
        font-size: 0.9em;
        width: 1em;
        height: 1em;
        flex-shrink: 0;
        color: inherit;
      }
      /* Contexto: target y timestamp, subordinados al actor y a la acción. */
      .event-context {
        display: flex;
        align-items: baseline;
        gap: var(--strata-space-2);
        flex-wrap: wrap;
        min-width: 0;
      }
      .target {
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-small) var(--strata-font-sans);
        min-width: 0;
      }
      a.target {
        color: var(--strata-color-accent-link);
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
      }
      time,
      .date,
      .meta-label {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      p.details {
        margin: 0;
        font: var(--strata-type-reading-small) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
        overflow-wrap: anywhere;
        min-width: 0;
      }
      a {
        color: inherit;
        text-decoration: underline;
      }
      /* Identificadores técnicos: metadatos, monoespaciado, superficie neutra y sutil. */
      .technical {
        display: flex;
        align-items: baseline;
        gap: var(--strata-space-2);
        margin-top: var(--strata-space-1);
        padding: var(--strata-space-1) var(--strata-space-3);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-subtle);
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        font: var(--strata-type-label-small) var(--strata-font-mono);
        color: var(--strata-color-text-secondary);
        min-width: 0;
      }
      .technical .meta-label {
        font-weight: 600;
        color: var(--strata-color-text-secondary);
      }
      .technical code {
        color: var(--strata-color-text-primary);
        overflow-wrap: anywhere;
        white-space: pre-wrap;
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
  @property({ type: String }) type: StrataAuditEventType = "info";
  @property({ type: String }) variant: StrataAuditEventVariant = "default";
  /** Estado o resultado del registro, cuando corresponde. */
  @property({ type: String }) status: StrataAuditEventStatus = "info";

  private get actionIcon(): string {
    return ACTION_ICON[this.type] ?? ACTION_ICON.info;
  }

  render() {
    const href = safeHref(this.href);
    const hasTarget = Boolean(this.target);
    return html`<article
      class="strata-audit-event strata-audit-event--${this.variant}"
    >
      <header>
        <div class="event-head">
          <strong class="actor">${this.actor}</strong>
          <span class="action" data-type=${this.type}>
            <iconify-icon
              class="action-icon"
              icon=${this.actionIcon}
              aria-hidden="true"
            ></iconify-icon>
            ${this.action}
          </span>
          ${
            this.status !== "info"
              ? html`<span
                  class="status-dot status-dot--${this.status} strata-status-indicator"
                  data-status=${this.status}
                  aria-hidden="true"
                ></span>`
              : nothing
          }
        </div>
        <div class="event-context">
          ${
            hasTarget
              ? href
                ? html`<a class="target" href=${href}>${this.target}</a>`
                : html`<span class="target">${this.target}</span>`
              : nothing
          }
          ${
            this.date
              ? html`<time class="date" datetime=${this.dateTime || ""}
                  >${this.date}</time
                >`
              : nothing
          }
        </div>
      </header>
      ${this.details ? html`<p class="details">${this.details}</p>` : nothing}
      ${
        this.eventId
          ? html`<div class="technical">
              <span class="meta-label">${this.t("audit.eventId")}</span
              ><code>${this.eventId}</code>
            </div>`
          : nothing
      }
      ${
        this.correlationId
          ? html`<div class="technical">
              <span class="meta-label">${this.t("audit.correlationId")}</span
              ><code>${this.correlationId}</code>
            </div>`
          : nothing
      }
      <slot></slot>
    </article>`;
  }
}
