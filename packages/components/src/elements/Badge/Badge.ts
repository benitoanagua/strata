import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { resolveHue, tagHueStyles, type TagHueInput } from "../../utils/hue.js";
import { feedbackToneStyles } from "../../utils/feedback-styles.js";
import { safeHref } from "../../utils/items.js";

export type StrataBadgeTone =
  "neutral" | "error" | "warning" | "success" | "info";

const TONE_ICONS = {
  error: "carbon:error",
  warning: "carbon:warning-alt",
  success: "carbon:checkmark",
  info: "carbon:information",
} as const;

/**
 * Unified compact label for status and content categories.
 * Use tone for semantic status, hue for taxonomy, and optionally href/removable.
 */
@customElement("strata-badge")
export class StrataBadge extends StrataElement {
  static styles = [
    strataComponentStyles,
    tagHueStyles,
    feedbackToneStyles,
    css`
      :host {
        display: inline-block;
      }
      .strata-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font: var(--strata-type-label-medium) var(--strata-font-mono);
        font-weight: 500;
        padding: 2px 6px;
        border-radius: var(--strata-radius-small);
        border: var(--strata-border-small) solid
          var(--strata-feedback-border, var(--strata-color-border-subtle));
        background: var(
          --strata-feedback-bg,
          var(--_tint, var(--strata-color-surface-raised))
        );
        color: var(
          --strata-feedback-fg,
          var(--_ink, var(--strata-color-text-primary))
        );
      }
      /* Semantic borders stay discreet on a compact chip: soften the shared
         status border toward the badge's own tint instead of full strength. */
      .strata-badge:is(
        .strata-feedback-tone--info,
        .strata-feedback-tone--success,
        .strata-feedback-tone--warning,
        .strata-feedback-tone--error
      ) {
        border-color: color-mix(
          in srgb,
          var(--strata-feedback-border) 60%,
          var(--strata-feedback-bg)
        );
      }
      .strata-badge[data-hue]:not([data-hue="neutral"]) {
        border-color: color-mix(in srgb, var(--_ink) 40%, transparent);
      }
      a.strata-badge {
        text-decoration: none;
      }
      a.strata-badge:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      a.strata-badge:focus-visible,
      .strata-badge button:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 1px;
      }
      .strata-badge iconify-icon {
        font-size: 0.9em;
      }
      .strata-badge--interactive {
        cursor: pointer;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .strata-badge--interactive:hover {
        border-color: var(
          --strata-feedback-accent,
          var(--_ink, var(--strata-color-border-strong))
        );
      }
      .strata-badge--interactive[aria-pressed="true"] {
        background: var(
          --strata-feedback-strong,
          var(--_ink, var(--strata-color-action-primary))
        );
        border-color: var(
          --strata-feedback-strong,
          var(--_ink, var(--strata-color-action-primary))
        );
        color: var(--strata-color-action-foreground);
        font-weight: 700;
      }
      .strata-badge--interactive:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-badge button {
        display: inline-flex;
        align-items: center;
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        cursor: pointer;
      }
    `,
  ];

  @property({ reflect: true }) tone: StrataBadgeTone = "neutral";
  @property({ type: String }) label = "";
  @property({ type: String }) hue: TagHueInput = "neutral";
  @property({ type: String }) href = "";
  @property({ type: Boolean }) removable = false;
  /** Render as an accessible pressed-state control (e.g. a filter chip). */
  @property({ type: Boolean }) interactive = false;
  @property({ type: Boolean }) pressed = false;

  private content() {
    const icon = TONE_ICONS[this.tone as keyof typeof TONE_ICONS];
    return html`${icon ? html`<iconify-icon icon=${icon} aria-hidden="true"></iconify-icon>` : ""}
    ${this.label || html`<slot></slot>`}
    ${
      this.removable
        ? html`<button
            type="button"
            aria-label=${this.t("common.remove")}
            @click=${() => this.dispatchEvent(new CustomEvent("remove", { bubbles: true, composed: true }))}
          >
            <iconify-icon icon="carbon:close" aria-hidden="true"></iconify-icon>
          </button>`
        : ""
    }`;
  }

  render() {
    const hue = resolveHue(this.hue, this.label || this.textContent || "");
    const href = safeHref(this.href);
    // Only semantic tones carry the shared feedback palette; neutral badges
    // keep the taxonomy hue path (--_ink/--_tint) untouched.
    const toneClass =
      this.tone === "neutral" ? "" : ` strata-feedback-tone--${this.tone}`;
    const classes = `strata-badge strata-badge--${this.tone}${toneClass} strata-hue--${hue}`;
    const role = this.tone === "neutral" ? nothing : "status";
    if (this.interactive && !this.removable) {
      return html`<button
        type="button"
        class="${classes} strata-badge--interactive"
        data-hue=${hue}
        aria-pressed=${String(this.pressed)}
      >
        ${this.content()}
      </button>`;
    }
    if (href && !this.removable) {
      return html`<a class=${classes} data-hue=${hue} href=${href} role=${role}
        >${this.content()}</a
      >`;
    }
    return html`<span class=${classes} data-hue=${hue} role=${role}
      >${this.content()}</span
    >`;
  }
}
