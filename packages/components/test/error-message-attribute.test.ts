import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";

/**
 * SSR/Razor hosts bind server-side ModelState with the kebab-case attributes
 * `error` and `error-message`. Lit's default attribute name for `errorMessage`
 * would be `errormessage`, so every form control must declare
 * `attribute: "error-message"` explicitly — this test pins that contract.
 */
const CONTROLS = [
  "strata-text-field",
  "strata-search-field",
  "strata-number-field",
  "strata-date-field",
  "strata-select",
  "strata-checkbox",
  "strata-radio",
  "strata-radio-group",
  "strata-switch",
  "strata-slider",
  "strata-file-upload",
] as const;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("error / error-message attributes (ModelState binding)", () => {
  it.each(CONTROLS)(
    "%s binds error-message attribute to the alert",
    async (tag) => {
      document.body.innerHTML = `<${tag} label="F" error error-message="Server says no"></${tag}>`;
      const el = document.body.firstElementChild as HTMLElement & {
        updateComplete: Promise<unknown>;
        error: boolean;
        errorMessage: string;
      };
      await el.updateComplete;
      expect(el.error).toBe(true);
      expect(el.errorMessage).toBe("Server says no");
      const alert = el.shadowRoot?.querySelector('[role="alert"]');
      expect(alert?.textContent).toContain("Server says no");
    },
  );
});
