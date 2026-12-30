// @vitest-environment jsdom
/**
 * FASE 0 evidence for docs/SSR-ADOPTION.md: structural assertions on the
 * Razor-like SSR maquette (test/fixtures/ssr-host.html) plus a direct check
 * that strata-data-table ignores light-DOM table markup (no <slot>).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import "@strata-design-system/components/wiki";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.join(here, "fixtures", "ssr-host.html");
const html = fs.readFileSync(fixturePath, "utf8");
const doc = new DOMParser().parseFromString(html, "text/html");

describe("SSR host maquette (Razor-like markup)", () => {
  it("a) shell: skip link to #main, topbar with search + user menu, sidenav with group headers and a selected item", () => {
    const skip = doc.querySelector("a.skip-link");
    expect(skip?.getAttribute("href")).toBe("#main");
    expect(doc.querySelector("main#main")).toBeTruthy();

    const topbar = doc.querySelector("header.topbar");
    expect(topbar?.querySelector("strata-search-field[name='q']")).toBeTruthy();
    const popover = topbar?.querySelector("strata-popover.user-menu");
    expect(popover?.querySelector("[slot='trigger']")).toBeTruthy();
    expect(
      popover?.querySelectorAll("strata-menu strata-menu-item").length,
    ).toBe(3);

    const sidenav = doc.querySelector("aside.sidenav");
    expect(sidenav?.querySelectorAll("h2").length).toBe(2); // group headers
    expect(sidenav?.querySelectorAll("strata-nav").length).toBe(2);
    const selected = sidenav?.querySelector("strata-nav-item[selected]");
    expect(selected?.getAttribute("href")).toBe("/");
  });

  it("c) status badges: all five tones present, each with a text label", () => {
    const tones = Array.from(doc.querySelectorAll<Element>("strata-badge")).map(
      (b) => b.getAttribute("tone"),
    );
    expect(tones).toEqual(["success", "warning", "error", "info", "neutral"]);
    for (const badge of doc.querySelectorAll("strata-badge")) {
      expect(badge.textContent?.trim().length).toBeGreaterThan(0);
    }
  });

  it("e) POST form: antiforgery hidden input, named controls, submit with name/value, ModelState bound via error/error-message", () => {
    const form = doc.querySelector("form[method='post']");
    expect(form?.getAttribute("action")).toBe("/articulos/guardar");
    const token = form?.querySelector(
      "input[type='hidden'][name='__RequestVerificationToken']",
    );
    expect(token?.getAttribute("value")?.length).toBeGreaterThan(10);

    const title = form?.querySelector("strata-text-field[name='Title']");
    expect(title?.hasAttribute("required")).toBe(true);
    expect(title?.hasAttribute("error")).toBe(true);
    expect(title?.getAttribute("error-message")).toContain("Ya existe");

    expect(
      form?.querySelector("strata-select[name='Category'][required]"),
    ).toBeTruthy();
    const submit = form?.querySelector("strata-button[type='submit']");
    expect(submit?.getAttribute("name")).toBe("intent");
    expect(submit?.getAttribute("value")).toBe("save");
  });

  it("loads the Wiki profile web assets from the NuGet Static Web Assets path", () => {
    const links = Array.from(
      doc.querySelectorAll<Element>("link[rel='stylesheet']"),
    ).map((l) => l.getAttribute("href"));
    expect(links).toContain(
      "/_content/StrataDesignSystem.Web/strata-fonts.css",
    );
    expect(links).toContain("/_content/StrataDesignSystem.Web/strata.css");
    expect(
      doc.querySelector("script[type='module']")?.getAttribute("src"),
    ).toBe("/_content/StrataDesignSystem.Web/strata-wiki.js");
  });
});

describe("b) strata-data-table and light-DOM SSR markup", () => {
  it("slots server-rendered <table> children (light DOM wins over columns/rows props)", async () => {
    const el = document.createElement("strata-data-table");
    el.setAttribute("columns", "A|B");
    el.innerHTML = "<table><tbody><tr><td>SSR</td></tr></tbody></table>";
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    const slot = el.shadowRoot?.querySelector("slot");
    expect(slot).toBeTruthy();
    // Slotted table wins: no generated <table> in the shadow root.
    expect(el.shadowRoot?.querySelector("table")).toBeNull();
    expect(el.querySelector("table tbody td")?.textContent).toBe("SSR");
    el.remove();
  });

  it("still renders the prop-driven table when no table is slotted", async () => {
    const el = document.createElement("strata-data-table");
    el.setAttribute("columns", "A|B");
    el.setAttribute("rows", "1|2");
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(el.shadowRoot?.querySelector("table")).toBeTruthy();
    expect(el.shadowRoot?.querySelectorAll("tbody td").length).toBe(2);
    el.remove();
  });
});
