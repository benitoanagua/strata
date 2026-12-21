import { describe, expect, it } from "vitest";
import { StrataReviewChecklist } from "../src/elements/ReviewChecklist/ReviewChecklist.js";

// ReviewChecklist's own stylesheet is the last entry; base styles precede it.
const checklistCss =
  (StrataReviewChecklist.styles.at(-1) as { cssText?: string } | undefined)
    ?.cssText ?? "";
const allCss = StrataReviewChecklist.styles
  .map((style) => (style as { cssText?: string }).cssText ?? "")
  .join("\n");

const items = [
  { id: "a", label: "Procedencia de fuentes", status: "passed" as const },
  { id: "b", label: "Enlaces verificados", status: "pending" as const },
  {
    id: "c",
    label: "Referencias bloqueantes",
    status: "pending" as const,
    blocking: true,
  },
  { id: "d", label: "Índice coherente", status: "failed" as const },
  { id: "e", label: "Licencia", status: "not-applicable" as const },
];

describe("strata-review-checklist refinement", () => {
  it("keeps marks perfectly circular (no oval deformation)", () => {
    expect(checklistCss).toContain("width: 18px");
    expect(checklistCss).toContain("height: 18px");
    expect(checklistCss).toContain("min-width: 18px");
    expect(checklistCss).toContain("min-height: 18px");
    expect(checklistCss).toContain("box-sizing: border-box");
    expect(checklistCss).toContain("aspect-ratio: 1 / 1");
    expect(checklistCss).toContain("flex-shrink: 0");
    expect(checklistCss).toContain("border-radius: 50%");
    expect(checklistCss).toContain("place-items: center");
    expect(checklistCss).toContain(".mark iconify-icon");
    // Never allow text-driven deformation: every dimension is locked.
    expect(allCss).not.toMatch(/mark\s*\{[^}]*width:\s*auto/);
  });

  it("consumes semantic status tokens, never literal HEX colors", () => {
    expect(checklistCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(checklistCss).toContain("--strata-color-status-success-background");
    expect(checklistCss).toContain("--strata-color-status-success-border");
    expect(checklistCss).toContain("--strata-color-status-success-accent");
    expect(checklistCss).toContain("--strata-color-status-warning-background");
    expect(checklistCss).toContain("--strata-color-status-warning-border");
    expect(checklistCss).toContain("--strata-color-status-warning-accent");
    expect(checklistCss).toContain("--strata-color-status-warning-strong");
    expect(checklistCss).toContain("--strata-color-status-error-background");
    expect(checklistCss).toContain("--strata-color-status-error-border");
    expect(checklistCss).toContain("--strata-color-status-error-accent");
  });

  it("distinguishes pending blocking from pending non-blocking", () => {
    expect(checklistCss).toContain(
      '[data-status="pending"][data-blocking="true"]',
    );
    expect(checklistCss).toContain("--strata-color-status-warning-strong");
    expect(checklistCss).toContain("--strata-color-status-warning-accent");
  });

  it("treats not-applicable as a neutral low-prominence state", () => {
    expect(checklistCss).toContain('[data-status="not-applicable"] .mark');
    expect(checklistCss).toContain("--strata-color-surface-subtle");
    expect(checklistCss).toContain("--strata-color-border-subtle");
    expect(checklistCss).toContain("--strata-color-text-secondary");
  });

  it("renders every state with matching mark text and status label", async () => {
    const el = new StrataReviewChecklist();
    el.items = items;
    document.body.appendChild(el);
    await el.updateComplete;

    const listItems = el.shadowRoot!.querySelectorAll("li");
    const marks = el.shadowRoot!.querySelectorAll(".mark");
    expect(listItems).toHaveLength(5);
    expect(marks).toHaveLength(5);

    const markIcons = Array.from(marks).map((m) =>
      m.querySelector("iconify-icon")?.getAttribute("icon"),
    );

    const passedItem = listItems[0];
    expect(passedItem.getAttribute("data-status")).toBe("passed");
    expect(markIcons[0]).toBe("carbon:checkmark");

    const pendingItem = listItems[1];
    expect(pendingItem.getAttribute("data-status")).toBe("pending");
    expect(markIcons[1]).toBe("carbon:warning-alt");

    const pendingBlockingItem = listItems[2];
    expect(pendingBlockingItem.getAttribute("data-status")).toBe("pending");
    expect(marks[2].getAttribute("data-blocking")).toBe("true");
    expect(markIcons[2]).toBe("carbon:warning-alt");

    const failedItem = listItems[3];
    expect(failedItem.getAttribute("data-status")).toBe("failed");
    expect(markIcons[3]).toBe("carbon:error");

    const naItem = listItems[4];
    expect(naItem.getAttribute("data-status")).toBe("not-applicable");
    expect(markIcons[4]).toBe("carbon:document");

    // Status labels match their marks semantically and are colored accordingly.
    const statusLabels = el.shadowRoot!.querySelectorAll(".status");
    expect(statusLabels[0].textContent).toMatch(/passed/i);
    expect(statusLabels[1].textContent).toMatch(/pending/i);
    expect(statusLabels[2].textContent).toMatch(/blocking/i);
    expect(statusLabels[3].textContent).toMatch(/failed/i);
    expect(statusLabels[4].textContent).toMatch(/not.?applicable/i);

    document.body.removeChild(el);
  });

  it("surfaces blocking items in the summary without an alert surface", () => {
    expect(checklistCss).toContain(".summary--blocking");
    expect(checklistCss).toContain("--strata-color-status-warning-background");
    expect(checklistCss).toContain("--strata-color-status-warning-border");
    // Blocking uses the warning family, never error red.
    expect(checklistCss).not.toMatch(/\.summary--blocking[^}]*status-error/);
  });

  it("separates criteria with a subtle divider and keeps the last borderless", () => {
    expect(checklistCss).toContain("border-bottom: 1px solid");
    expect(checklistCss).toContain("li:last-child");
    expect(checklistCss).toContain("border-bottom: 0");
  });
});
