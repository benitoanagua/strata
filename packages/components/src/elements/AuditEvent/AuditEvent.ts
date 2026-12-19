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
      strong {
        font: var(--strata-type-title-medium) var(--strata-font-sans);
      }
      time,
      .meta {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      p {
        margin: 0;
        font: var(--strata-type-reading-small) var(--strata-font-serif);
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
  render() {
    const href = safeHref(this.href);
    return html`<article>
      <header>
        <strong>${this.actor}</strong><span>${this.action}</span>
        ${this.target ? (href ? html`<a href=${href}>${this.target}</a>` : html`<span>${this.target}</span>`) : ""}
        ${this.date ? html`<time datetime=${this.dateTime || ""}>${this.date}</time>` : ""}
      </header>
      ${this.details ? html`<p>${this.details}</p>` : ""}
      ${this.eventId ? html`<div class="meta">ID: <code>${this.eventId}</code></div>` : ""}
      ${this.correlationId ? html`<div class="meta">Correlation: <code>${this.correlationId}</code></div>` : ""}<slot
      ></slot>
    </article>`;
  }
}
