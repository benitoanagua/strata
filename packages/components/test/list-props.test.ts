import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";

/**
 * Catalog `list` controls hand components JSON strings; array props must
 * coerce them instead of crashing render (same contract as Select.options
 * and DataTable.columns).
 */
describe("serialized list props", () => {
  const cases: Array<[string, string, string]> = [
    ["strata-timeline", "events", '[{"title":"Creada"}]'],
    ["strata-provenance", "items", '[{"title":"Origen"}]'],
    [
      "strata-review-checklist",
      "items",
      '[{"label":"Privacidad","status":"passed"}]',
    ],
    [
      "strata-upload-queue",
      "items",
      '[{"id":"u1","name":"a.pdf","status":"complete"}]',
    ],
    ["strata-relationship-graph", "nodes", '[{"id":"a","label":"Alpha"}]'],
    [
      "strata-facet-panel",
      "facets",
      '[{"name":"tag","label":"Tag","options":[{"label":"x","value":"x"}]}]',
    ],
    [
      "strata-context-switcher",
      "options",
      '[{"label":"Equipo","value":"team"}]',
    ],
  ];

  for (const [tag, prop, json] of cases) {
    it(`${tag} renders when ${prop} is a JSON string`, async () => {
      const el = document.createElement(tag) as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      (el as unknown as Record<string, unknown>)[prop] = json;
      document.body.append(el);
      await el.updateComplete;

      expect(el.shadowRoot?.innerHTML.trim().length).toBeGreaterThan(0);
      el.remove();
    });
  }

  it("strata-timeline renders event titles from a JSON string", async () => {
    const el = document.createElement("strata-timeline") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    (el as unknown as Record<string, unknown>).events =
      '[{"title":"Creada","actor":"Ana"}]';
    document.body.append(el);
    await el.updateComplete;

    expect(el.shadowRoot?.textContent).toContain("Creada");
    expect(el.shadowRoot?.textContent).toContain("Ana");
    el.remove();
  });
});
