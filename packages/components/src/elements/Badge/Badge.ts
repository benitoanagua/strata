import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { resolveHue, tagHueStyles, type TagHueInput } from "../../utils/hue.js";
import { feedbackToneStyles } from "../../utils/feedback-styles.js";
import { safeHref } from "../../utils/items.js";

export type StrataBadgeTone =
  "neutral" | "error" | "warning" | "success" | "info";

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
        /* inline-flex (not inline-block): the host shrink-wraps the chip
           exactly — an inline-block host would wrap the inline-flex chip in
           a line box whose strut inherits the surrounding line-height,
           adding phantom vertical space inside every badge. */
        display: inline-flex;
      }
      .strata-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font: var(--strata-type-label-small) var(--strata-font-sans);
        font-weight: 500;
        padding: 2px 7px;
        /* Capsule geometry: a radius far beyond half the height yields
           straight sides with semicircular ends — never an ellipse. */
        border-radius: 9999px;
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
      /* Semantic tones are solid status chips: the tone's solid fill carries
         the capsule and the paired on-solid ink carries text and icons, so a
         status reads at a glance next to the tinted taxonomy hues. The edge
         is a whisper of the on-solid ink — definition without a second hue. */
      .strata-badge:is(
        .strata-feedback-tone--info,
        .strata-feedback-tone--success,
        .strata-feedback-tone--warning,
        .strata-feedback-tone--error
      ) {
        background: var(--strata-feedback-solid);
        color: var(--strata-feedback-on-solid);
        border-color: color-mix(
          in srgb,
          var(--strata-feedback-on-solid) 30%,
          var(--strata-feedback-solid)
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
      /* Semantic tones lead with a bullet, not a glyph: at chip size icons
         lose legibility and optical alignment, while a dot keeps the same
         geometry Provenance uses for its markers. The bullet takes the
         on-solid ink so it always contrasts the solid tone fill; it is
         decorative (aria-hidden) — the text label carries the state. */
      .strata-badge__dot {
        flex: none;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(
          --strata-feedback-on-solid,
          var(--strata-feedback-fg, currentColor)
        );
      }
      .strata-badge--interactive {
        cursor: pointer;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .strata-badge--interactive:hover {
        border-color: var(
          --strata-feedback-on-solid,
          var(
            --strata-feedback-accent,
            var(--_ink, var(--strata-color-border-strong))
          )
        );
      }
      /* Pressed is a *selected* state, not a primary button: each color
         channel keeps its own surface and moves the accent to border +
         label, always on token pairs with guaranteed contrast. On solid
         tones the fill stays put and the on-solid ink draws the edge. */
      .strata-badge--interactive[aria-pressed="true"] {
        background: var(
          --strata-feedback-solid,
          var(
            --strata-feedback-bg,
            var(--_tint, var(--strata-color-surface-selected))
          )
        );
        border-color: var(
          --strata-feedback-on-solid,
          var(
            --strata-feedback-strong,
            var(--_ink, var(--strata-color-action-primary))
          )
        );
        color: var(
          --strata-feedback-on-solid,
          var(
            --strata-feedback-strong,
            var(--_ink, var(--strata-color-text-primary))
          )
        );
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
      .strata-badge--interactive:disabled,
      .strata-badge[aria-disabled="true"] {
        opacity: 0.45;
        cursor: not-allowed;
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
  @property({ type: Boolean, reflect: true }) pressed = false;
  /** Disabled badges are inert: the interactive variant renders a real
     disabled button, link/span variants expose aria-disabled. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  private content() {
    return html`${
      this.tone === "neutral"
        ? ""
        : html`<span class="strata-badge__dot" aria-hidden="true"></span>`
    }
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
    // tone and hue are mutually exclusive channels: a semantic status badge
    // never also carries a taxonomy hue, so the two color systems cannot
    // express the same meaning twice on one chip.
    const hue =
      this.tone === "neutral"
        ? resolveHue(this.hue, this.label || this.textContent || "")
        : "neutral";
    const href = this.disabled ? "" : safeHref(this.href);
    const ariaDisabled = this.disabled ? "true" : nothing;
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
        ?disabled=${this.disabled}
      >
        ${this.content()}
      </button>`;
    }
    if (href && !this.removable) {
      return html`<a class=${classes} data-hue=${hue} href=${href} role=${role}
        >${this.content()}</a
      >`;
    }
    return html`<span
      class=${classes}
      data-hue=${hue}
      role=${role}
      aria-disabled=${ariaDisabled}
      >${this.content()}</span
    >`;
  }
}
