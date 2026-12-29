import { mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import "@strata-design-system/components";
import Workspace from "../src/lib/scenarios/Workspace.svelte";
import { workspace } from "../src/lib/demo-data";

let host: HTMLDivElement | undefined;
let app: ReturnType<typeof mount> | undefined;

const tick = () => new Promise((r) => setTimeout(r, 0));

async function render() {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(Workspace, { target: host });
  await tick();
  await tick();
  return host;
}

const q = <T extends Element = HTMLElement>(
  sel: string,
  root: ParentNode = document,
) => root.querySelector(sel) as T | null;
const qa = (sel: string, root: ParentNode = document) =>
  [...root.querySelectorAll(sel)] as HTMLElement[];

afterEach(async () => {
  if (app) await unmount(app);
  host?.remove();
  app = undefined;
  host = undefined;
});

describe("Workspace scenario", () => {
  it("composes the shell with header, sidebar navigation and main content", async () => {
    const el = await render();
    const shell = q<any>("strata-app-shell", el);
    expect(shell).not.toBeNull();
    expect(shell.getAttribute("collapsible")).toBe("auto");

    // Single navigation source: the sidebar slot feeds both the desktop
    // rail and the mobile drawer — there is no second menu in the markup.
    const nav = q(".workspace-nav", el);
    expect(nav).not.toBeNull();
    expect(q(".workspace-nav", el)?.closest('[slot="sidebar"]')).not.toBeNull();
    const items = qa("strata-menu-item", nav!);
    expect(items.length).toBe(7);
    // Every item opts into drawer dismissal so navigating closes the drawer.
    expect(items.every((item) => item.hasAttribute("data-drawer-close"))).toBe(
      true,
    );
    // The only menu control is the shell's own toggle, rendered inside the
    // header — the scenario adds no standalone "Open navigation" button.
    const shellRoot = (shell as HTMLElement).shadowRoot!;
    const toggle = shellRoot.querySelector(".strata-shell__toggle");
    expect(toggle).not.toBeNull();
    expect(
      shellRoot.querySelector(".strata-shell__header")?.contains(toggle),
    ).toBe(true);
    // No duplicate menu control in the scenario's light DOM: textContent
    // never reaches into the shell's shadow root, so any match here would
    // be a second, redundant navigation entry point.
    const dupes = qa("*", el).filter((node) =>
      /open navigation|abrir navegación/i.test(node.textContent ?? ""),
    );
    expect(dupes).toHaveLength(0);
  });

  it("switches views from the sidebar and marks the active section", async () => {
    const el = await render();
    expect(q(".workspace-heading h1", el)?.textContent).toContain(
      "Centro de conocimiento",
    );
    const libraryItem = qa("strata-menu-item", el).find((item) =>
      item.textContent?.includes("Base de conocimiento"),
    )!;
    libraryItem.click();
    await tick();
    expect(q(".library-header h1", el)?.textContent?.trim()).toBe("Artículos");
    expect(libraryItem.hasAttribute("selected")).toBe(true);
    // Library view exposes real filters wired to the demo data.
    expect(q("strata-search-field", el)).not.toBeNull();
    expect(qa("strata-select", el).length).toBeGreaterThanOrEqual(2);
  });

  it("renders overview metrics, review queue and activity from demo data", async () => {
    const el = await render();
    expect(qa(".metric-card", el)).toHaveLength(4);
    const pending = workspace.reviewQueue.length;
    expect(
      q(".review-panel .panel-title-row strata-badge", el)?.textContent,
    ).toContain(String(pending));
    expect(qa(".review-item", el).length).toBeGreaterThan(0);
    expect(qa(".activity-item", el).length).toBe(
      workspace.recentActivity.length,
    );
  });

  it("keeps proposal counts visible in the navigation", async () => {
    const el = await render();
    const proposalsItem = qa("strata-menu-item", el).find((item) =>
      item.textContent?.includes("Propuestas"),
    )!;
    expect(proposalsItem.querySelector(".nav-count")?.textContent).toBe(
      String(workspace.proposals.length),
    );
  });
});
