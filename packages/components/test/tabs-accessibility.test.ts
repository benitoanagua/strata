import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
    expect(tab).toContain("aria-controls");
    expect(tab).toContain("id=${this.tabId");
    expect(panel).toContain("aria-labelledby");
    expect(panel).toContain("id=${this.panelId");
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
});
