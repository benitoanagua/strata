import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";
import type {
  StrataAuditEventType,
  StrataAuditEventVariant,
} from "../AuditEvent/AuditEvent.js";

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
  variant?: StrataAuditEventVariant;
  href?: string;
}

/**
 * Secuencia cronológica de registros de auditoría. Reutiliza `strata-audit-event`
 * para cada registro y añade indicadores visuales de continuidad temporal entre
 * ellos. La composición y el orden cronológico son responsabilidad del host;
 * este componente solo los presenta.
 */
@customElement("strata-audit-timeline")
export class StrataAuditTimeline extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      ol {
        display: grid;
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: grid;
        grid-template-columns: 22px minmax(0, 1fr);
        gap: 10px;
        padding: 0 0 14px 4px;
        position: relative;
      }
      li:last-child {
        padding-bottom: 0;
      }
      li:last-child::after {
        content: none;
      }
      /* Línea de continuidad temporal entre eventos. */
      li::after {
        content: "";
        position: absolute;
        left: 9px;
        top: 18px;
        bottom: 0;
        width: 1px;
        background: var(--strata-color-border-subtle);
      }
      /* Marcador del evento: color semántico de su acción. */
      .marker {
        width: 10px;
        height: 10px;
        margin-top: 4px;
        border-radius: 50%;
        background: var(--strata-color-text-secondary);
      }
      .marker--create,
      .marker--approve {
        background: var(--strata-color-status-success);
      }
      .marker--update,
      .marker--review {
        background: var(--strata-color-status-info);
      }
      .marker--delete {
        background: var(--strata-color-status-error);
      }
      .marker--info {
        background: var(--strata-color-text-primary);
      }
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
                      variant=${event.variant || "default"}
                      href=${event.href || nothing}
                    ></strata-audit-event>
                  </li>`,
              )}
            </ol>`
          : nothing
      }
      <slot></slot>
    </section>`;
  }
}
