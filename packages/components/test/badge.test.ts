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

  it("renders every variant as a capsule", () => {
    // Capsule geometry lives on the shared .strata-badge rule, so default,
    // tone, hue, removable, interactive and filter variants all inherit it.
    const baseBlock = badgeCss.substring(
      badgeCss.indexOf(".strata-badge {"),
      badgeCss.indexOf(".strata-badge {") + 900,
    );
    expect(baseBlock).toContain("border-radius: 50%");
    // No variant may keep a rectangular scale radius.
    expect(badgeCss).not.toMatch(/border-radius:\s*var\(--strata-radius/);
  });

  it("is compact with capsule proportions", () => {
    expect(badgeCss).toContain("padding: 2px 6px");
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

describe("strata-badge interactive states", () => {
  it("renders a real button with aria-pressed when interactive", async () => {
    const el = document.createElement("strata-badge") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("interactive", "");
    el.setAttribute("variant", "filter");
    el.setAttribute("pressed", "");
    el.setAttribute("label", "Arte");
    document.body.appendChild(el);
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector("button")!;
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button.classList.contains("strata-badge--filter")).toBe(true);
    el.remove();
  });

  it("renders a disabled native button and drops href when disabled", async () => {
    const el = document.createElement("strata-badge") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("interactive", "");
    el.setAttribute("disabled", "");
    el.setAttribute("label", "Arte");
    document.body.appendChild(el);
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector<HTMLButtonElement>("button")!;
    expect(button.disabled).toBe(true);
    el.remove();

    const link = document.createElement("strata-badge") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    link.setAttribute("href", "/arte");
    link.setAttribute("disabled", "");
    link.setAttribute("label", "Arte");
    document.body.appendChild(link);
    await link.updateComplete;
    // Disabled link badges degrade to an inert span with aria-disabled.
    expect(link.shadowRoot!.querySelector("a")).toBeNull();
    expect(
      link.shadowRoot!.querySelector("span")!.getAttribute("aria-disabled"),
    ).toBe("true");
    link.remove();
  });
});
