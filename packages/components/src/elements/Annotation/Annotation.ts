import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";
import "../Badge/Badge.js";
import type { StrataBadgeTone } from "../Badge/Badge.js";

/**
 * Editorial annotation lifecycle states. The host owns the lifecycle —
 * the component only reports the state it is given; it never resolves,
 * dismisses or mutates annotations itself.
 */
export type StrataAnnotationStatus =
  "pending" | "in-review" | "resolved" | "rejected" | "dismissed";

const STATUS_META: Record<
  StrataAnnotationStatus,
  { tone: StrataBadgeTone; i18nKey: string }
> = {
  pending: { tone: "warning", i18nKey: "annotation.status.pending" },
  "in-review": { tone: "info", i18nKey: "annotation.status.inReview" },
  resolved: { tone: "success", i18nKey: "annotation.status.resolved" },
  rejected: { tone: "error", i18nKey: "annotation.status.rejected" },
  // Dismissed is a distinct terminal state (withdrawn as irrelevant), kept
  // neutral so it never reads as a review outcome like rejected/resolved.
  dismissed: { tone: "neutral", i18nKey: "annotation.status.dismissed" },
};

/** Editorial annotation anchored by the host to a stable content fragment. */
@customElement("strata-annotation")
export class StrataAnnotation extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      aside {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-border-strong);
        padding: 8px 12px;
        display: grid;
        gap: 6px;
      }
      header,
      .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 4px 10px;
      }
      header {
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
      .meta {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-mono);
      }
      p {
        margin: 0;
      }
      a {
        color: var(--strata-color-accent-link);
      }
      /* The status badge sits on the title baseline; nudge it to optical
         center since the capsule is shorter than the title line. */
      header strata-badge {
        align-self: center;
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property({ type: String }) author = "";
  @property({ type: String }) date = "";
  @property({ type: String, attribute: "date-time" }) dateTime = "";
  /** Lifecycle state reported by the host. Empty string hides the badge. */
  @property({ type: String }) status: StrataAnnotationStatus | "" = "pending";
  @property({ type: String }) href = "";
  render() {
    const href = safeHref(this.href);
    const meta = STATUS_META[this.status as StrataAnnotationStatus];
    return html`<aside
      aria-label=${this.label || this.t("editorial.annotation")}
    >
      <header>
        <span>${this.label || this.t("editorial.annotation")}</span>
        ${
          meta
            ? html`<strata-badge
                tone=${meta.tone}
                label=${this.t(meta.i18nKey)}
              ></strata-badge>`
            : nothing
        }
      </header>
      <div><slot></slot></div>
      <div class="meta">
        ${this.author ? html`<span>${this.author}</span>` : nothing}
        ${this.date ? html`<time datetime=${this.dateTime || this.date}>${this.date}</time>` : nothing}
        ${href ? html`<a href=${href}>${this.t("editorial.viewAnchor")}</a>` : nothing}
      </div>
    </aside>`;
  }
}
