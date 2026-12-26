import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";

export type StrataUploadStatus =
  "queued" | "uploading" | "processing" | "quarantined" | "complete" | "failed";
export interface StrataUploadItem {
  id: string;
  name: string;
  size?: string;
  status: StrataUploadStatus;
  progress?: number;
  message?: string;
}

/** Read-only view of host-managed upload and scanning states. */
@customElement("strata-upload-queue")
export class StrataUploadQueue extends StrataElement {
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
        gap: 10px;
      }
      li {
        display: grid;
        gap: 5px;
        padding: 10px 0;
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      .top,
      .meta {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 12px;
      }
      .name {
        overflow-wrap: anywhere;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      .meta {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-mono);
      }
      progress {
        width: 100%;
        accent-color: var(--strata-color-action-primary);
      }
      .message {
        margin: 0;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      /* El texto de estado de cada subida comunica el resultado por color,
         no solo el nombre del estado. */
      .top [data-status="complete"] {
        color: var(--strata-color-status-success);
      }
      .top [data-status="failed"] {
        color: var(--strata-color-status-error);
      }
      .top [data-status="uploading"],
      .top [data-status="processing"] {
        color: var(--strata-color-status-info);
      }
      .top [data-status="queued"],
      .top [data-status="quarantined"] {
        color: var(--strata-color-status-warning);
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property({ attribute: false }) items: StrataUploadItem[] = [];
  private statusLabel(status: StrataUploadStatus): string {
    const keys: Record<StrataUploadStatus, string> = {
      queued: "upload.queued",
      uploading: "upload.uploading",
      processing: "upload.processing",
      quarantined: "upload.quarantined",
      complete: "upload.complete",
      failed: "upload.failed",
    };
    return this.t(keys[status]);
  }
  render() {
    const items = arrayProp<StrataUploadItem>(this.items);
    return html`<section aria-label=${this.label || this.t("upload.queue")}>
      <slot name="upload"></slot>
      ${
        items.length
          ? html`<ul>
              ${items.map((item) => {
                const progress = Number.isFinite(item.progress)
                  ? Math.max(0, Math.min(100, Number(item.progress)))
                  : undefined;
                return html`<li>
                  <div class="top">
                    <span class="name">${item.name}</span
                    ><span data-status=${item.status}>
                      ${this.statusLabel(item.status)}
                    </span>
                  </div>
                  <div class="meta">${item.size || nothing}</div>
                  ${
                    progress !== undefined &&
                    (item.status === "uploading" ||
                      item.status === "processing")
                      ? html`<progress
                          max="100"
                          value=${progress}
                          aria-label=${this.t("upload.progressFor", { name: item.name })}
                        ></progress>`
                      : nothing
                  }
                  ${item.message ? html`<p class="message">${item.message}</p>` : nothing}
                </li>`;
              })}
            </ul>`
          : html`<slot></slot>`
      }
    </section>`;
  }
}
