import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";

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
    css`
      ol {
        display: grid;
        gap: 0;
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: grid;
        grid-template-columns: 16px minmax(0, 1fr);
        gap: 10px;
        padding: 0 0 16px;
      }
      .marker {
        width: 9px;
        height: 9px;
        margin: 5px 0 0 3px;
        border-radius: 50%;
        background: var(--strata-color-action-primary);
        outline: 3px solid var(--strata-color-surface-selected);
      }
      .content {
        min-width: 0;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      h3 {
        margin: 0;
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 10px;
        margin-top: 4px;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-mono);
      }
      p {
        margin: 6px 0 0;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      .reason {
        margin-top: 5px;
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
                        <div class="content">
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
                            ${event.actor ? html`<span>${event.actor}</span>` : nothing}
                            ${event.status ? html`<span>${event.status}</span>` : nothing}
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
            : html`<slot></slot>`
        }
      </section>
    `;
  }
}
