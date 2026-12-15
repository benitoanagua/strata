import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement } from "../StrataBase.js";

export type StrataAvatarSize = "small" | "medium" | "large";

@customElement("strata-avatar")
export class StrataAvatar extends StrataElement {
  static styles = [
    css`
      .strata-avatar {
        --_size: 40px;
        box-sizing: border-box;
        width: var(--_size);
        height: var(--_size);
        border-radius: var(--strata-radius-small);
        overflow: hidden;
        display: grid;
        place-items: center;
        background: var(--strata-color-surface-subtle);
        font-weight: 700;
        font-size: calc(var(--_size) * 0.4);
        line-height: 1;
      }
      :host([size="small"]) .strata-avatar {
        --_size: 24px;
      }
      :host([size="large"]) .strata-avatar {
        --_size: 64px;
      }
      .strata-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property({ type: String }) src = "";
  @property({ type: String }) alt = "";
  /** Explicit initials override; derived from `label` when empty. */
  @property({ type: String }) initials = "";
  @property({ type: String, reflect: true })
  variant: "initials" | "photo" = "initials";
  @property({ type: String, reflect: true })
  size: StrataAvatarSize = "medium";
  @state() private photoFailed = false;

  protected willUpdate(changed: Map<string, unknown>) {
    if (changed.has("src")) this.photoFailed = false;
  }

  private fallbackText() {
    const explicit = this.initials.trim().toUpperCase();
    if (explicit) return explicit;
    return (
      this.label
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || "?"
    );
  }

  render() {
    return html`<div
      class="strata-avatar"
      role=${this.alt || this.label ? "img" : "presentation"}
      aria-label=${this.alt || this.label || nothing}
    >
      ${
        this.variant === "photo" && this.src && !this.photoFailed
          ? html`<img
              src=${this.src}
              alt=""
              @error=${() => (this.photoFailed = true)}
            />`
          : html`<span>${this.fallbackText()}</span>`
      }
    </div>`;
  }
}
