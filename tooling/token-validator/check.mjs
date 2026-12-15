import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const here = path.dirname(fileURLToPath(import.meta.url));
const t = JSON.parse(
  fs.readFileSync(
    path.join(here, "../../packages/tokens/src/tokens.json"),
    "utf8",
  ),
);
const sizes = ["micro", "small", "medium", "large", "hero"];
for (const size of sizes) {
  const g = t.scale[size];
  if (g.radius < 0 || g.radius > 12)
    throw new Error(`Scale Law: ${size} radius outside 0-12px`);
  if (![0, 0.5, 1].includes(g.border))
    throw new Error(`Scale Law: ${size} border not a 0/0.5/1px filete`);
  if (g.elevation !== 0)
    throw new Error(`Scale Law: ${size} resting elevation must be 0`);
}
if (t.scale.micro.radius !== 0)
  throw new Error("Scale Law: micro radius must be 0");
for (const theme of ["light", "dark"]) {
  const got = Object.keys(t.shadow?.[theme] ?? {}).sort();
  if (got.join() !== "modal,popover")
    throw new Error(
      `Elevation Law: shadow.${theme} must define exactly popover and modal`,
    );
}
for (const name of ["standard", "enter", "exit"])
  if (!/^cubic-bezier\(/.test(t.ease?.[name] ?? ""))
    throw new Error(`Motion Law: missing ease.${name}`);
for (let i = 1; i < sizes.length; i++) {
  if (
    t.scale[sizes[i]].radius < t.scale[sizes[i - 1]].radius ||
    t.scale[sizes[i]].border < t.scale[sizes[i - 1]].border
  )
    throw new Error(`Scale Law: ${sizes[i]} regresses`);
}

if ("spectrum" in t)
  throw new Error(
    "Spectrum contract removed: STRATA is grayscale-first with an optional single accent",
  );

const luminance = (hex) => {
  const c = hex.replace("#", "");
  const chan = (i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * chan(0) + 0.7152 * chan(2) + 0.0722 * chan(4);
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const surfaces = [
  "surfacePage",
  "surfaceDefault",
  "surfaceRaised",
  "surfaceSubtle",
  "surfaceHover",
  "surfaceSelected",
];
const statuses = [
  "statusError",
  "statusWarning",
  "statusSuccess",
  "statusInfo",
];
// Functional color roles: foreground (text/icons), tinted background,
// perceptible border, solid accent for indicators/filetes, and a stronger
// variant. Text-grade roles need 4.5:1, accent 3:1, border 2:1 on its tint.
const statusTextRoles = (status) => [status, `${status}Strong`];
const checkStatusRoles = (map, surfaceHexes, label) => {
  for (const status of statuses) {
    const bg = map[`${status}Background`];
    for (const role of statusTextRoles(status))
      for (const surface of [...surfaceHexes, bg]) {
        const ratio = contrast(map[role], surface);
        if (ratio < 4.5)
          throw new Error(
            `Contrast contract: ${label}.${role} on ${surface} is ${ratio.toFixed(2)}:1 (needs >= 4.5:1)`,
          );
      }
    const accentBg = contrast(map[`${status}Accent`], bg);
    if (accentBg < 3)
      throw new Error(
        `Contrast contract: ${label}.${status}Accent on its background is ${accentBg.toFixed(2)}:1 (needs >= 3:1)`,
      );
    for (const surface of surfaceHexes) {
      const accentSurface = contrast(map[`${status}Accent`], surface);
      if (accentSurface < 3)
        throw new Error(
          `Contrast contract: ${label}.${status}Accent on ${surface} is ${accentSurface.toFixed(2)}:1 (needs >= 3:1)`,
        );
    }
    const borderBg = contrast(map[`${status}Border`], bg);
    if (borderBg < 2)
      throw new Error(
        `Contrast contract: ${label}.${status}Border on its background is ${borderBg.toFixed(2)}:1 (needs >= 2:1)`,
      );
  }
};

for (const theme of ["light", "dark"]) {
  const s = t.semantic[theme];
  for (const key of ["textPrimary", "textSecondary"])
    for (const surface of surfaces) {
      const ratio = contrast(s[key], s[surface]);
      if (ratio < 4.5)
        throw new Error(
          `Contrast contract: ${theme}.${key} on ${surface} is ${ratio.toFixed(2)}:1 (needs >= 4.5:1)`,
        );
    }
  checkStatusRoles(
    s,
    surfaces.map((key) => s[key]),
    theme,
  );
  if (contrast(s.focusRing, s.surfacePage) < 3)
    throw new Error(`Contrast contract: ${theme}.focusRing below 3:1`);
  for (const surface of ["surfaceDefault", "surfaceRaised", "surfaceSubtle"])
    if (contrast(s.focusRing, s[surface]) < 3)
      throw new Error(
        `Contrast contract: ${theme}.focusRing on ${surface} below 3:1`,
      );
  for (const [key, value] of Object.entries(t.syntax?.[theme] ?? {}))
    if (contrast(value, s.surfaceSubtle) < 4.5)
      throw new Error(
        `Contrast contract: ${theme}.syntax.${key} on surfaceSubtle is below 4.5:1`,
      );
  for (const [key, value] of Object.entries(t.syntaxDocs?.[theme] ?? {}))
    if (contrast(value, s.surfaceSubtle) < 4.5)
      throw new Error(
        `Contrast contract: ${theme}.syntaxDocs.${key} on surfaceSubtle is below 4.5:1`,
      );
}

// Strict monochrome swaps the status family for the grayscale ramp; the same
// role contract must hold on the merged palette that ships to consumers.
if (t.strictMonochrome)
  for (const theme of ["light", "dark"]) {
    const merged = {
      ...t.semantic[theme],
      ...(t.monochromeStatus?.[theme] ?? {}),
    };
    checkStatusRoles(
      merged,
      surfaces.map((key) => merged[key]),
      `mono ${theme}`,
    );
  }

if (t.accent?.enabled) {
  for (const theme of ["light", "dark"]) {
    const a = t.accent[theme];
    const s = t.semantic[theme];
    for (const surface of surfaces)
      if (contrast(a.link, s[surface]) < 4.5)
        throw new Error(`Contrast contract: accent.${theme}.link below 4.5:1`);
    if (contrast(a.focus, s.surfacePage) < 3)
      throw new Error(`Contrast contract: accent.${theme}.focus below 3:1`);
  }
}

if (t.tagHue?.enabled) {
  // Taxonomy hues: ink must read on its own tint and on every surface.
  const required = [
    "red",
    "orange",
    "yellow",
    "green",
    "blue",
    "indigo",
    "violet",
  ];
  for (const theme of ["light", "dark"]) {
    const s = t.semantic[theme];
    for (const hue of required) {
      const v = t.tagHue[theme]?.[hue];
      if (!v) throw new Error(`Tag hue contract: missing ${theme}.${hue}`);
      if (contrast(v.ink, v.tint) < 4.5)
        throw new Error(
          `Contrast contract: tagHue.${theme}.${hue} ink on tint below 4.5:1`,
        );
      for (const surface of surfaces)
        if (contrast(v.ink, s[surface]) < 4.5)
          throw new Error(
            `Contrast contract: tagHue.${theme}.${hue} ink on ${surface} below 4.5:1`,
          );
    }
  }
}

if (
  !t.fontsUrl?.startsWith("https://fonts.googleapis.com/") ||
  !["Source+Serif+4", "Source+Sans+3", "Source+Code+Pro"].every((f) =>
    t.fontsUrl.includes(f),
  )
)
  throw new Error("Fonts must load from Google Fonts (serif, sans, mono)");
for (const role of ["serif", "sans", "mono"])
  if (!t.font[role]) throw new Error(`Missing font role: ${role}`);
console.log("STRATA token contract passed");
