import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement } from "../StrataBase.js";
import { resolveInitials } from "../../utils/initials.js";

export type StrataAvatarSize = "small" | "medium" | "large";

/**
 * How the avatar resolves its visual representation:
 * - `auto` (default): the photo when `src` resolves, initials otherwise;
 *   a photo that fails to load falls back to initials immediately.
 * - `initials`: always initials, ignoring `src`.
 * - `photo`: the photo when `src` is set; falls back to initials on load
 *   error. Kept for explicit intent and for consumers written against the
 *   pre-`auto` API.
 */
export type StrataAvatarVariant = "auto" | "initials" | "photo";

@customElement("strata-avatar")
export class StrataAvatar extends StrataElement {
  static styles = [
    css`
      .strata-avatar {
        --_size: 40px;
        box-sizing: border-box;
        width: var(--_size);
        height: var(--_size);
        /* STRATA keeps avatars as editorial chips: the radius scale applies
           and circularity stays reserved for geometry that demands it
           (docs/DESIGN-LAWS.md, radius allowlist). */
        border-radius: var(--strata-radius-small);
        overflow: hidden;
        display: grid;
        place-items: center;
        background: var(--strata-color-surface-subtle);
        color: var(--strata-color-text-primary);
        font-family: var(--strata-font-sans);
        font-weight: 700;
        font-size: calc(var(--_size) * 0.4);
        line-height: 1;
        white-space: nowrap;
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
  variant: StrataAvatarVariant = "auto";
  @property({ type: String, reflect: true })
  size: StrataAvatarSize = "medium";
  @state() private photoFailed = false;

  protected willUpdate(changed: Map<string, unknown>) {
    // A new source or a variant switch is a fresh photo attempt: clear any
    // previous failure so the avatar never stays stuck on the fallback.
    if (changed.has("src") || changed.has("variant")) this.photoFailed = false;
  }

  /**
   * `auto` and `photo` both render the photo while a source is present and
   * no load failure is recorded; `initials` forces the text representation.
   */
  private get showPhoto(): boolean {
    return (
      this.variant !== "initials" && this.src.trim() !== "" && !this.photoFailed
    );
  }

  private fallbackText(): string {
    return resolveInitials(this.label, this.initials);
  }

  render() {
    // The container owns the accessible identity; the photo is always
    // decorative (alt="") and the initials are visual content, so the name
    // is never announced twice. Without any identity the avatar is purely
    // presentational and its placeholder glyph is hidden from assistive
    // technology.
    const identified = Boolean(this.alt || this.label);
    return html`<div
      class="strata-avatar"
      role=${identified ? "img" : "presentation"}
      aria-label=${this.alt || this.label || nothing}
    >
      ${
        this.showPhoto
          ? html`<img
              src=${this.src}
              alt=""
              @error=${() => (this.photoFailed = true)}
            />`
          : html`<span ?aria-hidden=${!identified}
              >${this.fallbackText()}</span
            >`
      }
    </div>`;
  }
}
