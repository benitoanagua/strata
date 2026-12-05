import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../../..");
const templateDir = path.join(repoRoot, ".github/ISSUE_TEMPLATE");

const EXPECTED_FILES = [
  "bug.yml",
  "component-improvement.yml",
  "component-request.yml",
  "config.yml",
];

function parseIssueFormFields(yamlText: string) {
  const lines = yamlText.split(/\r?\n/);
  expect(yamlText).not.toContain("\t");

  const topKeys = new Map<string, string>();
  const bodyItems: Array<{
    type: string;
    id?: string;
    label?: string;
    required?: boolean;
  }> = [];
  let inBody = false;
  let current: {
    type: string;
    id?: string;
    label?: string;
    required?: boolean;
  } | null = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;

    if (!line.startsWith(" ")) {
      inBody = false;
      const m = line.match(/^([a-z_]+):\s*(.*)$/);
      expect(m, `invalid top-level YAML line: ${line}`).toBeTruthy();
      topKeys.set(m![1], m![2]);
      if (m![1] === "body") inBody = true;
      continue;
    }

    if (inBody) {
      const itemStart = line.match(/^  - type:\s*(\S+)\s*$/);
      if (itemStart) {
        if (current) bodyItems.push(current);
        current = { type: itemStart[1] };
        continue;
      }
      if (current) {
        const idMatch = line.match(/^    id:\s*(\S+)\s*$/);
        if (idMatch) current.id = idMatch[1];
        const labelMatch = line.match(/^      label:\s*(.+)$/);
        if (labelMatch) current.label = labelMatch[1].trim();
        const reqMatch = line.match(/^      required:\s*(true|false)\s*$/);
        if (reqMatch) current.required = reqMatch[1] === "true";
      }
    }
  }
  if (current) bodyItems.push(current);
  return { topKeys, bodyItems };
}

describe("STRATA GitHub issue templates", () => {
  it("contains only the expected template files", () => {
    const files = fs.readdirSync(templateDir).sort();
    expect(files).toEqual(EXPECTED_FILES);
  });

  it("disables blank issues in config.yml and links to contracts", () => {
    const raw = fs.readFileSync(path.join(templateDir, "config.yml"), "utf8");
    expect(raw).not.toContain("\t");
    expect(raw).toMatch(/^blank_issues_enabled:\s*false$/m);
    expect(raw).toContain("docs/COMPONENT-CHECKLIST.md");
    expect(raw).toContain("docs/DESIGN-LAWS.md");
  });

  it.each(["component-request.yml", "component-improvement.yml", "bug.yml"])(
    "%s has valid issue-form structure, required fields, and contract references",
    (file) => {
      const raw = fs.readFileSync(path.join(templateDir, file), "utf8");
      const { topKeys, bodyItems } = parseIssueFormFields(raw);

      expect(topKeys.get("name")?.trim().length).toBeGreaterThan(0);
      expect(topKeys.get("description")?.trim().length).toBeGreaterThan(0);
      expect(topKeys.has("body")).toBe(true);
      expect(bodyItems.length).toBeGreaterThanOrEqual(6);

      const inputItems = bodyItems.filter((item) => item.type !== "markdown");
      const seenIds = new Set<string>();
      for (const item of inputItems) {
        expect(["input", "textarea", "dropdown", "checkboxes"]).toContain(
          item.type,
        );
        expect(item.id).toBeTruthy();
        expect(seenIds.has(item.id!)).toBe(false);
        seenIds.add(item.id!);
        expect(item.label).toBeTruthy();
        expect(item.required).toBe(true);
      }

      expect(raw).toContain("docs/COMPONENT-CHECKLIST.md");
      expect(raw).toContain("docs/DESIGN-LAWS.md");
      expect(raw).toContain("docs/COMPONENT-UX-CONTRACT.md");
    },
  );

  it("bug.yml includes minimal reproducible case, browser, and version fields", () => {
    const raw = fs.readFileSync(path.join(templateDir, "bug.yml"), "utf8");
    const { bodyItems } = parseIssueFormFields(raw);
    const ids = bodyItems.map((b) => b.id);
    expect(ids).toContain("reproduction");
    expect(ids).toContain("browser_version");
  });

  it("component templates include API axes, states, form association, alternatives, and exclusions", () => {
    for (const file of ["component-request.yml", "component-improvement.yml"]) {
      const raw = fs.readFileSync(path.join(templateDir, file), "utf8");
      expect(raw).toContain("variant");
      expect(raw).toContain("color");
      expect(raw).toContain("size");
      expect(raw).toContain("type");
      expect(raw).toContain("form");
      expect(raw.toLowerCase()).toContain("alternative");
      expect(raw.toLowerCase()).toContain("not included");
    }
  });
});
