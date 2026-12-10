import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement } from "../StrataBase.js";

@customElement("strata-avatar")
export class StrataAvatar extends StrataElement {
  static styles = [
    css`
      .strata-avatar {
        box-sizing: border-box;
        width: 40px;
        height: 40px;
        border-radius: var(--strata-radius-small);
        overflow: hidden;
        display: grid;
        place-items: center;
        background: var(--strata-color-surface-subtle);
        font-weight: 700;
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
  @property({ type: String, reflect: true })
  variant: "initials" | "photo" = "initials";
  @state() private photoFailed = false;

  protected willUpdate(changed: Map<string, unknown>) {
    if (changed.has("src")) this.photoFailed = false;
  }

  render() {
    const initials =
      this.label
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || "?";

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
          : html`<span>${initials}</span>`
      }
    </div>`;
  }
}
