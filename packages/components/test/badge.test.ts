import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { StrataBadge } from "../src/elements/Badge/Badge.js";
import { StrataEntry } from "../src/elements/Entry/Entry.js";
import { StrataFilterBar } from "../src/elements/FilterBar/FilterBar.js";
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
    // in both light and dark themes.
    expect(badgeCss).toContain("--strata-color-surface-raised");
    expect(badgeCss).not.toContain("--strata-color-surface-subtle");
  });

  it("delimits neutral badges with the shared subtle border", () => {
    expect(badgeCss).toContain("--strata-color-border-subtle");
  });

  it("renders semantic tones as solid fills with paired on-solid ink", () => {
    // Tone badges must not keep the tinted notice surface: they consume the
    // dedicated solid/on-solid feedback channels backed by status*Solid and
    // status*OnSolid tokens, so a status reads at a glance next to hues.
    expect(badgeCss).toContain("--strata-feedback-solid");
    expect(badgeCss).toContain("--strata-feedback-on-solid");
    expect(allCss).toContain("--strata-color-status-error-solid");
    expect(allCss).toContain("--strata-color-status-error-on-solid");
    // The badge never references status tokens directly — only the shared
    // feedback channel, which the token validator contrast-checks.
    expect(badgeCss).not.toMatch(/status-[a-z]+-(solid|on-solid)/);
  });

  it("renders every variant as a true capsule", () => {
    // Capsule geometry lives on the shared .strata-badge rule, so default,
    // tone, hue, removable, interactive and pressed variants all inherit it.
    // 9999px clamps to half the height: straight sides, semicircular ends —
    // 50% would produce an ellipse on wide labels.
    const baseBlock = badgeCss.substring(
      badgeCss.indexOf(".strata-badge {"),
      badgeCss.indexOf(".strata-badge {") + 900,
    );
    expect(baseBlock).toContain("border-radius: 9999px");
    // 50% is only allowed on the decorative status dot, never on the chip.
    expect(baseBlock).not.toContain("border-radius: 50%");
    // No variant may keep a rectangular scale radius.
    expect(badgeCss).not.toMatch(/border-radius:\s*var\(--strata-radius/);
    // The retired filter variant must not leave styling behind.
    expect(badgeCss).not.toContain("strata-badge--filter");
  });

  it("is compact with capsule proportions", () => {
    expect(badgeCss).toContain("padding: 2px 7px");
    expect(badgeCss).toContain("var(--strata-type-label-small)");
    expect(badgeCss).toContain("var(--strata-font-sans)");
    expect(badgeCss).not.toContain("var(--strata-font-mono)");
    expect(badgeCss).not.toContain("var(--strata-radius-micro)");
  });

  it("keeps the pressed state inside the semantic family", () => {
    // Pressed interactive badges keep their channel surface and move the
    // accent to border + label — a selected state, never a filled primary
    // button. Solid tones keep the solid fill and draw the edge with the
    // on-solid ink; neutral/hue channels keep tint + accent.
    expect(badgeCss).toContain("--strata-feedback-solid");
    expect(badgeCss).toContain("--strata-feedback-on-solid");
    expect(badgeCss).toContain("--strata-feedback-strong");
    expect(badgeCss).toContain("--strata-color-surface-selected");
    expect(badgeCss).toContain("--strata-color-action-primary");
    expect(badgeCss).not.toContain("--strata-color-action-foreground");
  });

  it("never mixes tone and hue on the same badge", async () => {
    // tone wins: a semantic badge resolves hue to neutral so status and
    // taxonomy cannot express the same meaning twice.
    const el = document.createElement("strata-badge") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("tone", "error");
    el.setAttribute("hue", "red");
    el.setAttribute("label", "Falló");
    document.body.appendChild(el);
    await el.updateComplete;
    const inner = el.shadowRoot!.querySelector("[data-hue]")!;
    expect(inner.getAttribute("data-hue")).toBe("neutral");
    el.remove();
  });

  it("leads semantic tones with the shared StatusIndicator, never a glyph", () => {
    // Icons fail at chip size; the indicator inherits the on-solid ink via
    // currentColor, so it always contrasts the solid tone fill in both
    // themes, and its geometry comes from the single shared primitive.
    expect(allCss).toContain("strata-status-indicator");
    const indBlock = allCss.match(
      /\.strata-status-indicator\s*\{([^}]*)\}/,
    )?.[1];
    expect(indBlock).toBeTruthy();
    expect(indBlock).toContain("background: currentColor");
    expect(indBlock).toContain("--strata-status-indicator-size");
    // One primitive, four geometries — no per-tone CSS duplication.
    for (const status of ["warning", "error", "success", "info"]) {
      expect(allCss).toContain(`data-status="${status}"`);
    }
    // No Carbon glyph may represent a semantic state inside the chip.
    expect(badgeCss).not.toContain("iconify-icon");
    expect(badgeCss).not.toContain("carbon:");
  });

  it("renders the status indicator only for semantic tones", async () => {
    for (const [tone, expected] of [
      ["error", "error"],
      ["warning", "warning"],
      ["success", "success"],
      ["info", "info"],
      ["neutral", null],
    ] as const) {
      const el = document.createElement("strata-badge") as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      el.setAttribute("tone", tone);
      el.setAttribute("label", "Estado");
      document.body.appendChild(el);
      await el.updateComplete;
      const ind = el.shadowRoot!.querySelector(".strata-status-indicator");
      expect(!!ind, tone).toBe(expected !== null);
      if (expected) {
        // Geometry follows the tone through the shared data-status API.
        expect(ind!.getAttribute("data-status")).toBe(expected);
        // The indicator is decorative: the label carries the state.
        expect(ind!.getAttribute("aria-hidden")).toBe("true");
      }
      el.remove();
    }
    // Hue (taxonomy) badges keep the indicator-free tinted treatment.
    const hue = document.createElement("strata-badge") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    hue.setAttribute("hue", "red");
    hue.setAttribute("label", "Categoría");
    document.body.appendChild(hue);
    await hue.updateComplete;
    expect(
      hue.shadowRoot!.querySelector(".strata-status-indicator"),
    ).toBeNull();
    hue.remove();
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
    el.setAttribute("pressed", "");
    el.setAttribute("label", "Arte");
    document.body.appendChild(el);
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector("button")!;
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button.classList.contains("strata-badge--interactive")).toBe(true);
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

describe("strata-badge-group rhythm contract", () => {
  const foundationCss = fs.readFileSync(
    path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../src/elements/StrataFoundation.css",
    ),
    "utf8",
  );
  const groupBlock = foundationCss.match(
    /\.strata-badge-group\s*\{([^}]*)\}/,
  )?.[1];

  it("ships a shared light-DOM group utility with token gaps", () => {
    expect(groupBlock).toBeTruthy();
    expect(groupBlock).toContain("display: flex");
    expect(groupBlock).toContain("flex-wrap: wrap");
    expect(groupBlock).toContain("align-items: center");
    expect(groupBlock).toContain("align-content: flex-start");
    // One gap token for both axes: row separation can never drift into
    // line-height territory or diverge from the column rhythm.
    expect(groupBlock).toContain("gap: var(--strata-space-2)");
    expect(groupBlock).not.toMatch(/margin(-top|-bottom)?:\s*[1-9]/);
  });

  it("ships a shared light-DOM stack utility with a token gap", () => {
    const stackBlock = foundationCss.match(/\.strata-stack\s*\{([^}]*)\}/)?.[1];
    expect(stackBlock).toBeTruthy();
    expect(stackBlock).toContain("display: grid");
    expect(stackBlock).toContain("gap: var(--strata-space-4)");
    // Title→content separation must exceed the badge row-gap (space-2).
    expect(stackBlock).not.toMatch(/margin(-top|-bottom)?:\s*[1-9]/);
  });

  it("shadow-DOM badge groups mirror the same contract", () => {
    for (const styles of [StrataEntry.styles, StrataFilterBar.styles]) {
      const css = styles
        .map((s) => (s as { cssText?: string }).cssText ?? "")
        .join("\n");
      expect(css).toContain("gap: var(--strata-space-2)");
      expect(css).toContain("align-items: center");
      expect(css).toContain("align-content: flex-start");
    }
  });
});
