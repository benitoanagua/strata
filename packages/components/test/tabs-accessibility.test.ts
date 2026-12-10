import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "../src/elements/index.js";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/elements/Tab",
);

describe("Tabs accessibility and keyboard behavior", () => {
  const tabs = fs.readFileSync(path.join(root, "Tabs.ts"), "utf8");
  const tab = fs.readFileSync(path.join(root, "Tab.ts"), "utf8");
  const panel = fs.readFileSync(path.join(root, "TabPanel.ts"), "utf8");

  it("connects each tab to its corresponding panel with unique instance ids", () => {
    expect(tabs).toContain("tabsInstanceSequence");
    expect(tabs).toContain("tab.tabId =");
    expect(tabs).toContain("panel.tabId =");
    expect(tab).toContain("id=${this.tabId");
    expect(panel).toContain("id=${this.panelId");
  });

  it("does not emit cross-shadow IDREF attributes that cannot resolve", () => {
    expect(tab).not.toContain("aria-controls");
    expect(panel).not.toContain("aria-labelledby");
  });

  it("keeps panel content keyboard reachable and updates after slot changes", () => {
    expect(panel).toContain('tabindex="0"');
    expect(tabs).toContain("@slotchange=${this.updateTabs}");
  });

  it("preserves individual disabled tabs while supporting group disablement", () => {
    expect(tabs).toContain("tab.groupDisabled = this.disabled");
    expect(tabs).not.toContain("tab.disabled = false");
    expect(tabs).toContain("tab.disabled ? -1 : index");
    expect(tab).toContain("this.disabled || this.groupDisabled");
  });

  it("renders tabs without panels without dangling ARIA references", async () => {
    const tabsEl = document.createElement("strata-tabs") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    tabsEl.innerHTML = `
      <strata-tab slot="tabs">Solo</strata-tab>
      <div slot="panels"></div>
    `;
    document.body.append(tabsEl);
    await tabsEl.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    const tabButton = tabsEl
      .querySelector("strata-tab")
      ?.shadowRoot?.querySelector("button");
    expect(tabButton?.hasAttribute("aria-controls")).toBe(false);
    tabsEl.remove();
  });
});
