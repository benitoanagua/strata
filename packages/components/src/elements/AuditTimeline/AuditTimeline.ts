import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";
import { timelineListStyles } from "../../utils/timeline-styles.js";
import "../AuditEvent/AuditEvent.js";

export type StrataAuditEventType =
  "create" | "update" | "delete" | "approve" | "review" | "info";

export interface StrataAuditTimelineEvent {
  actor: string;
  action: string;
  target?: string;
  date?: string;
  dateTime?: string;
  details?: string;
  eventId?: string;
  correlationId?: string;
  type?: StrataAuditEventType;
  href?: string;
}

/**
 * Composición de historial de auditoría: `AuditTimeline → Timeline → AuditEvent`.
 *
 * Reutiliza la estructura cronológica compartida (`timelineListStyles`, la
 * misma que `strata-timeline`) y representa cada registro mediante
 * `strata-audit-event`. No duplica la estructura de Timeline ni los estilos
 * de AuditEvent: cada cual aporta lo suyo.
 *
 * La composición y el orden cronológico son responsabilidad del host; este
 * componente solo los presenta.
 */
@customElement("strata-audit-timeline")
export class StrataAuditTimeline extends StrataElement {
  static styles = [
    strataComponentStyles,
    timelineListStyles,
    css`
      :host {
        display: block;
      }
      /* Tamaño del marcador compartido con la estructura de timeline. */
      :host {
        --strata-timeline-marker-size: 10px;
      }
      /* Marcadores cromáticos semánticos por tipo de acción. */
      .marker--create,
      .marker--approve {
        --strata-timeline-marker-color: var(--strata-color-status-success);
      }
      .marker--update,
      .marker--review {
        --strata-timeline-marker-color: var(--strata-color-status-info);
      }
      .marker--delete {
        --strata-timeline-marker-color: var(--strata-color-status-error);
      }
      .marker--info {
        --strata-timeline-marker-color: var(--strata-color-text-primary);
      }
      /* AuditEvent ocupa todo el ancho del ítem de timeline y elimina sus
         propios bordes/separadores para que la línea de continuidad y el
         espaciado los proporcione la estructura de timeline. */
      strata-audit-event {
        display: block;
      }
      strata-audit-event article {
        border-bottom: 0;
        padding: 0;
      }
    `,
  ];

  @property({ attribute: false }) events: StrataAuditTimelineEvent[] = [];

  private markerClass(type: StrataAuditEventType | undefined): string {
    switch (type) {
      case "create":
      case "approve":
        return "marker--create";
      case "update":
      case "review":
        return "marker--update";
      case "delete":
        return "marker--delete";
      case "info":
      default:
        return "marker--info";
    }
  }

  render() {
    const events = arrayProp<StrataAuditTimelineEvent>(this.events);
    return html`<section aria-label=${this.t("common.history")}>
      ${
        events.length
          ? html`<ol>
              ${events.map(
                (event) =>
                  html`<li>
                    <span
                      class="marker ${this.markerClass(event.type)}"
                      aria-hidden="true"
                    ></span>
                    <div class="timeline-content">
                      <strata-audit-event
                        actor=${event.actor}
                        action=${event.action}
                        ?target=${Boolean(event.target)}
                        target=${event.target || nothing}
                        date=${event.date || nothing}
                        date-time=${event.dateTime || nothing}
                        details=${event.details || nothing}
                        event-id=${event.eventId || nothing}
                        correlation-id=${event.correlationId || nothing}
                        type=${event.type || "info"}
                        variant="compact"
                        href=${event.href || nothing}
                      ></strata-audit-event>
                    </div>
                  </li>`,
              )}
            </ol>`
          : nothing
      }
      ${events.length === 0 ? html`<slot></slot>` : nothing}
    </section>`;
  }
}
