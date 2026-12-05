/**
 * Tests for the strata-theme cookie behaviour added to @strata-design-system/core.
 *
 * setStrataTheme / getStrataTheme now write/read the `strata-theme` cookie
 * alongside localStorage so an ASP.NET Razor server can read the value on the
 * next request and render `data-theme` on `<html>` before first paint — zero
 * FOUC without an inline `<script>`.
 *
 * NOTE: jsdom in this vitest/Node 26 environment does not expose
 * window.localStorage (Node 26 defines its own experimental localStorage that
 * does not propagate into the jsdom window). localStorage behaviour is covered
 * via vi.stubGlobal with a Map-backed mock, which is the standard pattern for
 * jsdom-based tests that need storage APIs.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  _readCookie,
  getStrataTheme,
  setStrataTheme,
} from "@strata-design-system/core";

// --- localStorage mock ---
function makeStorageMock(): Storage {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
    get length() {
      return store.size;
    },
    key: (i: number) => [...store.keys()][i] ?? null,
  } as Storage;
}

let storageMock: Storage;

function cookieValue(): string | null {
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("strata-theme="));
  return match ? match.slice("strata-theme=".length) : null;
}

function clearAll() {
  document.cookie = "strata-theme=; Path=/; Max-Age=0";
  document.documentElement.removeAttribute("data-theme");
  storageMock.clear();
}

beforeEach(() => {
  storageMock = makeStorageMock();
  vi.stubGlobal("localStorage", storageMock);
  clearAll();
});

afterEach(() => {
  clearAll();
  vi.unstubAllGlobals();
});

describe("setStrataTheme", () => {
  it("sets data-theme on <html>", () => {
    setStrataTheme("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("writes the strata-theme cookie", () => {
    setStrataTheme("dark");
    expect(cookieValue()).toBe("dark");
    setStrataTheme("light");
    expect(cookieValue()).toBe("light");
  });

  it("writes localStorage", () => {
    setStrataTheme("dark");
    expect(storageMock.getItem("strata-theme")).toBe("dark");
  });

  it("dispatches theme-change on window", () => {
    const spy = vi.fn();
    window.addEventListener("theme-change", spy);
    setStrataTheme("dark");
    window.removeEventListener("theme-change", spy);
    expect(spy).toHaveBeenCalledOnce();
    expect((spy.mock.calls[0][0] as CustomEvent).detail.theme).toBe("dark");
  });

  it("auto removes data-theme and deletes the cookie", () => {
    setStrataTheme("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    setStrataTheme("auto");
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
    expect(_readCookie()).toBeNull();
  });

  it("auto removes localStorage entry", () => {
    setStrataTheme("dark");
    setStrataTheme("auto");
    expect(storageMock.getItem("strata-theme")).toBeNull();
  });
});

describe("getStrataTheme", () => {
  it("returns dark when data-theme=dark is already on <html> (SSR path)", () => {
    document.documentElement.setAttribute("data-theme", "dark");
    expect(getStrataTheme()).toBe("dark");
  });

  it("falls back to cookie when no data-theme attr", () => {
    document.cookie = "strata-theme=dark; Path=/";
    expect(getStrataTheme()).toBe("dark");
  });

  it("falls back to localStorage when no attr and no cookie", () => {
    storageMock.setItem("strata-theme", "dark");
    expect(getStrataTheme()).toBe("dark");
  });

  it("returns light as ultimate fallback", () => {
    expect(getStrataTheme()).toBe("light");
  });

  it("cookie takes precedence over localStorage", () => {
    storageMock.setItem("strata-theme", "light");
    document.cookie = "strata-theme=dark; Path=/";
    expect(getStrataTheme()).toBe("dark");
  });
});

describe("cookie persistence across setStrataTheme round-trip", () => {
  it("two successive calls produce the last value", () => {
    setStrataTheme("dark");
    setStrataTheme("light");
    expect(cookieValue()).toBe("light");
    expect(storageMock.getItem("strata-theme")).toBe("light");
  });
});
