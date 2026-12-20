import { describe, it, expect } from "vitest";
import { en, es } from "../src/i18n.js";

describe("i18n en/es parity", () => {
  it("es contains every key present in en", () => {
    const missing: string[] = [];
    for (const key of Object.keys(en)) {
      if (!(key in es)) missing.push(key);
    }
    expect(missing).toEqual([]);
  });

  it("es does not declare keys absent from en", () => {
    const extra: string[] = [];
    for (const key of Object.keys(es)) {
      if (!(key in en)) extra.push(key);
    }
    expect(extra).toEqual([]);
  });
});
