import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import "../Button/Button.js";
import type { ButtonSize, ButtonVariant } from "../../types/button.js";

export type StrataShareMode = "link" | "native";
export type StrataShareMethod = "clipboard" | "web-share" | "fallback-copy";

/**
 * Generic share action. STRATA provides the mechanism only — it never
 * generates public links, changes permissions or assumes a social network.
 *
 * - `mode="link"` copies `url` (default: the current page URL) to the
 *   clipboard and confirms the result.
 * - `mode="native"` uses the Web Share API when the browser supports it
 *   (`navigator.share` with `title`/`text`/`url`) and falls back to copying
 *   the link otherwise. A user-cancelled share is silent; other failures
 *   surface an error status.
 *
 * The action is a real `strata-button`, so hover, active, focus-visible,
 * disabled and loading states come from Button. `label` is the visible
 * action text (defaults to a localized "Copy link"/"Share"); `tooltip`
 * renders a native `title` hint on the control. Completion is announced
 * through a visible `role="status"` line and a `strata-share` event whose
 * detail is `{ mode, method, url, title, text }`.
 */
@customElement("strata-share")
export class StrataShare extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: inline-block;
      }
      .strata-share {
        display: inline-flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
      }
      .status {
        min-height: 1.3em;
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .status--success {
        color: var(--strata-color-status-success);
      }
      .status--error {
        color: var(--strata-color-status-error);
      }
    `,
  ];

  /** Sharing mechanism: clipboard copy or the Web Share API. */
  @property({ type: String }) mode: StrataShareMode = "link";
  /** Resource URL. Defaults to `location.href` when empty. */
  @property({ type: String }) url = "";
  /** Title offered to the native share sheet. */
  @property({ type: String }) title = "";
  /** Optional body text offered to the native share sheet. */
  @property({ type: String }) text = "";
  /** Visible action label; defaults to a localized per-mode label. */
  @property({ type: String }) label = "";
  /** Native `title` hint shown on hover/focus of the control. */
  @property({ type: String }) tooltip = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: String }) variant: ButtonVariant = "text";
  @property({ type: String }) size: ButtonSize = "small";

  @state() private busy = false;
  @state() private status = "";
  @state() private statusKind: "success" | "error" | "" = "";

  private get target(): string {
    return this.url || (typeof location !== "undefined" ? location.href : "");
  }

  private get actionLabel(): string {
    if (this.label) return this.label;
    return this.t(this.mode === "native" ? "common.share" : "common.copyLink");
  }

  private get actionIcon(): string {
    return this.mode === "native" ? "carbon:share" : "carbon:copy";
  }

  private setStatus(kind: "success" | "error" | "", message: string) {
    this.statusKind = kind;
    this.status = message;
  }

  private async writeClipboard(text: string): Promise<StrataShareMethod> {
    if (globalThis.navigator?.clipboard?.writeText) {
      await globalThis.navigator.clipboard.writeText(text);
      return "clipboard";
    }
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) throw new Error("Clipboard unavailable");
    return "fallback-copy";
  }

  private emitShare(method: StrataShareMethod) {
    this.dispatchEvent(
      new CustomEvent("strata-share", {
        bubbles: true,
        composed: true,
        detail: {
          mode: this.mode,
          method,
          url: this.target,
          title: this.title,
          text: this.text,
        },
      }),
    );
  }

  private async copyLink(): Promise<boolean> {
    const url = this.target;
    if (!url) return false;
    try {
      const method = await this.writeClipboard(url);
      this.setStatus("success", this.t("common.linkCopied"));
      this.emitShare(method);
      return true;
    } catch {
      this.setStatus("error", this.t("common.copyFailed"));
      return false;
    }
  }

  private async activate() {
    if (this.disabled || this.busy) return;
    const url = this.target;
    if (!url) return;

    const nativeShare =
      this.mode === "native" &&
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function";

    if (!nativeShare) {
      this.busy = true;
      try {
        await this.copyLink();
      } finally {
        this.busy = false;
      }
      return;
    }

    this.busy = true;
    try {
      await navigator.share({
        title: this.title || undefined,
        text: this.text || undefined,
        url,
      });
      this.setStatus("", "");
      this.emitShare("web-share");
    } catch (error) {
      // AbortError means the user dismissed the sheet — no feedback needed.
      if ((error as DOMException)?.name !== "AbortError") {
        this.setStatus("error", this.t("common.shareFailed"));
      }
    } finally {
      this.busy = false;
    }
  }

  render() {
    return html`<span class="strata-share">
      <strata-button
        variant=${this.variant}
        size=${this.size}
        icon=${this.actionIcon}
        label=${this.actionLabel}
        title=${this.tooltip || nothing}
        ?disabled=${this.disabled}
        ?loading=${this.busy}
        @click=${this.activate}
      ></strata-button>
      ${
        this.status
          ? html`<span
              class=${`status${this.statusKind ? " status--" + this.statusKind : ""}`}
              role="status"
              >${this.status}</span
            >`
          : ""
      }
    </span>`;
  }
}
