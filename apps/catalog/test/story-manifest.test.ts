import { describe, expect, it } from "vitest";
import { catalog } from "../src/lib/componentRegistry";
import {
  createStoryManifest,
  QUICK_VIEW_EXCLUDED_CONTROLS,
} from "../src/stories/storyManifest";

function signature(args: Record<string, unknown>): string {
  return JSON.stringify(
    Object.fromEntries(
      Object.entries(args).sort(([a], [b]) => a.localeCompare(b)),
    ),
  );
}

describe("Quick view story manifest", () => {
  it("provides deterministic, uniquely keyed stories for every component", () => {
    for (const entry of catalog) {
      const stories = createStoryManifest(entry);
      expect(stories[0]?.id, entry.id).toBe("default");
      expect(stories.length, entry.id).toBeGreaterThan(0);
      expect(new Set(stories.map((item) => item.id)).size, entry.id).toBe(
        stories.length,
      );
      const signatures = stories.map((item) =>
        item.slotHtml || item.previewHtml
          ? `composition:${item.id}:${signature(item.args)}`
          : signature(item.args),
      );
      expect(new Set(signatures).size, entry.id).toBe(signatures.length);
    }
  });

  it("includes each non-default public select option", () => {
    for (const entry of catalog) {
      const stories = createStoryManifest(entry);
      for (const control of entry.controls) {
        if (control.type !== "select" || !control.options) continue;
        if (QUICK_VIEW_EXCLUDED_CONTROLS[entry.id]?.includes(control.name))
          continue;
        for (const option of control.options) {
          if (option === control.defaultValue) continue;
          expect(
            stories.some((item) => item.args[control.name] === option),
            `${entry.id} / ${control.name} / ${option}`,
          ).toBe(true);
        }
      }
    }
  });

  it("includes the opposite state for each public boolean", () => {
    for (const entry of catalog) {
      const stories = createStoryManifest(entry);
      for (const control of entry.controls) {
        if (control.type !== "boolean") continue;
        if (QUICK_VIEW_EXCLUDED_CONTROLS[entry.id]?.includes(control.name))
          continue;
        expect(
          stories.some(
            (item) =>
              item.args[control.name] === !Boolean(control.defaultValue),
          ),
          `${entry.id} / ${control.name}`,
        ).toBe(true);
      }
    }
  });

  it("keeps ViewerSettings to one closed default quick-view story", () => {
    const viewerSettings = catalog.find(
      (entry) => entry.id === "viewer-settings",
    )!;
    const stories = createStoryManifest(viewerSettings);

    expect(stories).toHaveLength(1);
    expect(stories[0]?.id).toBe("default");
    expect(stories[0]?.args.open).toBe(false);
  });

  it("keeps behavior-driven alert modes out of static quick-view cards", () => {
    const alert = catalog.find((entry) => entry.id === "alert")!;
    const stories = createStoryManifest(alert);
    // Snackbar is position:fixed and time-based: a thumbnail card cannot
    // represent it, so mode/placement stay in the interactive demo instead.
    expect(
      stories.every(
        (item) =>
          item.args.mode === undefined && item.args.placement === undefined,
      ),
    ).toBe(true);
    expect(stories.some((item) => item.id.includes("snackbar"))).toBe(false);
  });

  it("uses compact real content for Grille thumbnails", () => {
    const grille = catalog.find((entry) => entry.id === "grille")!;
    const stories = createStoryManifest(grille);
    expect(
      stories.every((item) => item.slotHtml === stories[0]?.slotHtml),
    ).toBe(true);
    expect(stories[0]?.slotHtml).toContain("min-height:56px");
  });

  it("does not generate a Cartesian product of component properties", () => {
    for (const entry of catalog) {
      const controls = entry.controls;
      const upperBound =
        1 +
        controls.reduce((count, control) => {
          if (control.type === "select") {
            return count + (control.options?.length ?? 0);
          }
          if (control.type === "boolean") return count + 1;
          if (control.type === "number") {
            if (control.name === "value") return count + 3;
            if (/columns|desktop|mobile|heading/i.test(control.name))
              return count + 4;
            return count;
          }
          return count;
        }, 0) +
        12; // bounded allowance for explicitly curated combinations
      expect(createStoryManifest(entry).length, entry.id).toBeLessThanOrEqual(
        upperBound,
      );
    }
  });
});
