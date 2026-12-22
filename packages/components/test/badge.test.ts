import { describe, expect, it } from "vitest";
import { StrataBadge } from "../src/elements/Badge/Badge.js";
import { feedbackToneStyles } from "../src/utils/feedback-styles.js";

// Badge's own stylesheet is the last entry; the shared tone/hue/base styles
// are composed before it and legitimately contain surface-subtle etc.
const badgeCss =
  (StrataBadge.styles.at(-1) as { cssText?: string } | undefined)?.cssText ??
  "";
const allCss = StrataBadge.styles
  .map((style) => (style as { cssText?: string }).cssText ?? "")
  .join("\n");

describe("strata-badge refinement", () => {
  it("keeps semantic tones on the shared feedback palette", () => {
    // Tone badges resolve --strata-feedback-* vars; the component must not
    // define its own status colors or mix status tokens directly.
    expect(badgeCss).toContain("--strata-feedback-bg");
    expect(badgeCss).toContain("--strata-feedback-fg");
    expect(badgeCss).toContain("--strata-feedback-border");
    expect(allCss).not.toMatch(/color-mix\([^)]*status-/);
    expect(badgeCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(allCss).toContain(feedbackToneStyles.cssText);
  });

  it("uses a paper-like raised surface for the neutral fallback", () => {
    // The neutral/hue fallback must not return to the darker beige
    // --strata-color-surface-subtle; surface-raised is the paper chip tone
    // in both light and dark themes. The filter variant deliberately uses
    // surface-subtle for its unselected chip background.
    expect(badgeCss).toContain("--strata-color-surface-raised");
    // --strata-color-surface-subtle only appears inside the filter-variant block.
    const filterBlock = badgeCss.substring(
      badgeCss.indexOf("strata-badge--filter"),
    );
    expect(filterBlock).toContain("--strata-color-surface-subtle");
    // Outside the filter variant, surface-subtle must not appear.
    const beforeFilter = badgeCss.substring(
      0,
      badgeCss.indexOf("strata-badge--filter"),
    );
    expect(beforeFilter).not.toContain("--strata-color-surface-subtle");
  });

  it("delimits neutral badges with the shared subtle border", () => {
    expect(badgeCss).toContain("--strata-color-border-subtle");
  });

  it("softens semantic borders toward the badge tint", () => {
    expect(badgeCss).toContain("--strata-feedback-border) 60%");
    expect(badgeCss).toContain("--strata-feedback-bg");
  });

  it("is compact with softened corners", () => {
    expect(badgeCss).toContain("padding: 2px 6px");
    expect(badgeCss).toContain("border-radius: var(--strata-radius-small)");
    expect(badgeCss).not.toContain("var(--strata-radius-micro)");
  });

  it("keeps the pressed state inside the semantic family", () => {
    // Pressed interactive badges invert onto --strata-feedback-strong when a
    // tone is present, falling back to the taxonomy ink or action primary.
    expect(badgeCss).toContain("--strata-feedback-strong");
    expect(badgeCss).toContain("--strata-color-action-foreground");
  });

  it("preserves the taxonomy hue path for non-semantic categories", () => {
    expect(badgeCss).toContain("--_ink");
    expect(badgeCss).toContain("--_tint");
    expect(badgeCss).toContain('[data-hue]:not([data-hue="neutral"])');
  });
});
