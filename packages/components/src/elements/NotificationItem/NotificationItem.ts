import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import { safeHref } from "../../utils/items.js";
import { feedbackToneStyles } from "../../utils/feedback-styles.js";
import { statusIndicatorStyles } from "../../utils/status-indicator-styles.js";

@customElement("strata-notification-item")
export class StrataNotificationItem extends StrataElement {
  static styles = [
    strataComponentStyles,
    feedbackToneStyles,
    statusIndicatorStyles,
    focusRingStyles,
    css`
      article {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: var(--strata-space-3);
        padding: var(--strata-space-3);
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
      }
      /* Marcador de nivel: StatusIndicator geométrico; la tinta la aporta el
         canal feedback-accent del tono (currentColor en la primitiva). */
      .marker {
        --strata-status-indicator-size: 9px;
        margin-top: 7px;
        color: var(--strata-feedback-accent);
      }
      article[data-read="true"] .marker {
        color: var(--strata-color-border-subtle);
      }
      .body {
        min-width: 0;
        display: grid;
        gap: var(--strata-space-1);
      }
      .state {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      /* El texto de estado coincide cromáticamente con el indicador de nivel:
         nunca un indicador coloreado con etiqueta monocromática. */
      article[data-level="info"] .state {
        color: var(--strata-color-status-info);
      }
      article[data-level="success"] .state {
        color: var(--strata-color-status-success);
      }
      article[data-level="warning"] .state {
        color: var(--strata-color-status-warning);
      }
      article[data-level="error"] .state {
        color: var(--strata-color-status-error);
      }
      h3,
      p,
      time {
        margin: 0;
      }
      h3 {
        font: var(--strata-type-title-medium) var(--strata-font-sans);
      }
      p,
      time {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      a {
        color: inherit;
        text-decoration: underline;
        text-underline-offset: 3px;
      }
    `,
  ];
  @property({ type: String }) title = "";
  @property({ type: String }) message = "";
  @property({ type: String }) date = "";
  @property({ type: String, attribute: "date-time" }) dateTime = "";
  @property({ type: String }) href = "";
  @property({ type: String }) level: "info" | "success" | "warning" | "error" =
    "info";
  @property({ type: Boolean, reflect: true }) read = false;
  @property({ type: String, attribute: "read-label" }) readLabel = "";
  @property({ type: String, attribute: "unread-label" }) unreadLabel = "";
  render() {
    const href = safeHref(this.href);
    return html`<article
      data-read=${String(this.read)}
      data-level=${this.level}
      class="strata-feedback-tone--${this.level}"
      aria-label=${this.title}
    >
      <span
        class="marker strata-status-indicator"
        data-status=${this.level}
        aria-hidden="true"
      ></span>
      <div class="body">
        <span class="state"
          >${this.read ? this.readLabel || this.t("notification.read") : this.unreadLabel || this.t("notification.unread")}</span
        >
        <h3>${href ? html`<a href=${href}>${this.title}</a>` : this.title}</h3>
        ${this.message ? html`<p>${this.message}</p>` : ""}${this.date ? html`<time datetime=${this.dateTime || ""}>${this.date}</time>` : ""}<slot
        ></slot>
      </div>
    </article>`;
  }
}
