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
import "@strata-design-system/components";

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

  it("loads the STRATA web assets from the _content-style path", () => {
    const links = Array.from(
      doc.querySelectorAll<Element>("link[rel='stylesheet']"),
    ).map((l) => l.getAttribute("href"));
    expect(links).toContain(
      "/integrations/aspnet/dist/strata-web/strata-fonts.css",
    );
    expect(links).toContain("/integrations/aspnet/dist/strata-web/strata.css");
    expect(
      doc.querySelector("script[type='module']")?.getAttribute("src"),
    ).toBe("/integrations/aspnet/dist/strata-web/strata.js");
  });
});

describe("b) strata-data-table and light-DOM SSR markup", () => {
  it("has no <slot>: server-rendered <table> children are ignored (gap fixed in a later phase)", async () => {
    const el = document.createElement("strata-data-table");
    el.innerHTML = "<table><tbody><tr><td>SSR</td></tr></tbody></table>";
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(el.shadowRoot?.querySelector("slot")).toBeNull();
    // Without columns/rows props the shadow table is not even rendered.
    expect(el.shadowRoot?.querySelector("table")).toBeNull();
    el.remove();
  });
});
