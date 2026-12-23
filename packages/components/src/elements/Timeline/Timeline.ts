import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";
import { timelineListStyles } from "../../utils/timeline-styles.js";

export interface StrataTimelineEvent {
  id?: string;
  title: string;
  date?: string;
  dateTime?: string;
  actor?: string;
  description?: string;
  status?: string;
  reason?: string;
}

/** Ordered, read-only history. The host supplies authoritative event order. */
@customElement("strata-timeline")
export class StrataTimeline extends StrataElement {
  static styles = [
    strataComponentStyles,
    timelineListStyles,
    css`
      h3 {
        margin: 0;
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--strata-space-1) var(--strata-space-3);
        margin-top: var(--strata-space-1);
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      p {
        margin: var(--strata-space-2) 0 0;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      .reason {
        margin-top: var(--strata-space-1);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ attribute: false }) events: StrataTimelineEvent[] = [];

  render() {
    const events = arrayProp<StrataTimelineEvent>(this.events);
    return html`
      <section aria-label=${this.label || this.t("common.history")}>
        ${
          events.length
            ? html`
                <ol>
                  ${events.map(
                    (event) => html`
                      <li>
                        <span class="marker" aria-hidden="true"></span>
                        <div class="timeline-content">
                          <h3>${event.title}</h3>
                          <div class="meta">
                            ${
                              event.date
                                ? html`<time
                                    datetime=${event.dateTime || event.date}
                                    >${event.date}</time
                                  >`
                                : nothing
                            }
                            ${
                              event.actor
                                ? html`<span>${event.actor}</span>`
                                : nothing
                            }
                            ${
                              event.status
                                ? html`<span>${event.status}</span>`
                                : nothing
                            }
                          </div>
                          ${
                            event.description
                              ? html`<p>${event.description}</p>`
                              : nothing
                          }
                          ${
                            event.reason
                              ? html`<div class="reason">
                                  ${this.t("common.reason")}: ${event.reason}
                                </div>`
                              : nothing
                          }
                        </div>
                      </li>
                    `,
                  )}
                </ol>
              `
            : nothing
        }
        ${events.length === 0 ? html`<slot></slot>` : nothing}
      </section>
    `;
  }
}
