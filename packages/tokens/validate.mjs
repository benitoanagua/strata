import fs from "node:fs";
const t = JSON.parse(
  fs.readFileSync(new URL("./src/tokens.json", import.meta.url)),
);
const order = ["micro", "small", "medium", "large", "hero"];
for (const size of order) {
  const g = t.scale[size];
  if (g.radius < 0 || g.radius > 12)
    throw new Error(`STRATA Scale Law: ${size} radius must stay within 0-12px`);
  if (![0, 0.5, 1].includes(g.border))
    throw new Error(
      `STRATA Scale Law: ${size} border must be a 0, 0.5 or 1px filete`,
    );
  if (g.elevation !== 0)
    throw new Error(
      `STRATA Scale Law: resting elevation is 0; only floating layers use tokens.shadow (${size})`,
    );
}
if (t.scale.micro.radius !== 0)
  throw new Error("STRATA Scale Law: micro radius must be 0");
const layers = ["popover", "modal"];
for (const theme of ["light", "dark"]) {
  const got = Object.keys(t.shadow?.[theme] ?? {}).sort();
  if (got.join() !== [...layers].sort().join())
    throw new Error(
      `STRATA Elevation Law: shadow.${theme} must define exactly ${layers.join(", ")}`,
    );
}
for (const name of ["standard", "enter", "exit"])
  if (!/^cubic-bezier\(/.test(t.ease?.[name] ?? ""))
    throw new Error(`STRATA Motion Law: missing ease.${name}`);
for (let i = 1; i < order.length; i++) {
  const a = t.scale[order[i - 1]],
    b = t.scale[order[i]];
  if (b.radius < a.radius || b.border < a.border)
    throw new Error(
      `STRATA Scale Law violated: ${order[i - 1]} -> ${order[i]}`,
    );
}

if ("spectrum" in t)
  throw new Error(
    "STRATA spectrum was removed: the system is grayscale-first with an optional single accent",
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
// Functional color roles: each status ships a foreground (text/icons), a
// tinted background, a perceptible border, a solid accent for indicators and
// filetes, and a stronger variant for high-emphasis treatments.
const statusTextRoles = (status) => [status, `${status}Strong`];
// Text-grade roles must read on every surface and on their own tinted
// background; the accent indicator needs 3:1, the border 2:1 against it.
// `map` resolves token keys to hex; `surfaceHexes` are already resolved.
const checkStatusRoles = (map, surfaceHexes, label) => {
  for (const status of statuses) {
    const bg = map[`${status}Background`];
    for (const role of statusTextRoles(status))
      for (const surface of [...surfaceHexes, bg]) {
        const ratio = contrast(map[role], surface);
        if (ratio < 4.5)
          throw new Error(
            `STRATA contrast contract: ${label}.${role} on ${surface} is ${ratio.toFixed(2)}:1 (needs >= 4.5:1)`,
          );
      }
    const accentBg = contrast(map[`${status}Accent`], bg);
    if (accentBg < 3)
      throw new Error(
        `STRATA contrast contract: ${label}.${status}Accent on its background is ${accentBg.toFixed(2)}:1 (needs >= 3:1)`,
      );
    for (const surface of surfaceHexes) {
      const accentSurface = contrast(map[`${status}Accent`], surface);
      if (accentSurface < 3)
        throw new Error(
          `STRATA contrast contract: ${label}.${status}Accent on ${surface} is ${accentSurface.toFixed(2)}:1 (needs >= 3:1)`,
        );
    }
    const borderBg = contrast(map[`${status}Border`], bg);
    if (borderBg < 2)
      throw new Error(
        `STRATA contrast contract: ${label}.${status}Border on its background is ${borderBg.toFixed(2)}:1 (needs >= 2:1)`,
      );
  }
};
// Monotone Law: neutrals are one warm family (ink on paper). Chroma must stay
// small so the ramp reads as paper/ink and never as a hue.
const chroma = (hex) => {
  const c = hex.replace("#", "");
  const ch = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
  return Math.max(...ch) - Math.min(...ch);
};
for (const [key, value] of Object.entries(t.monochrome))
  if (chroma(value) > 24)
    throw new Error(
      `STRATA Monotone Law: monochrome.${key} (${value}) is too saturated for a paper/ink neutral`,
    );

for (const theme of ["light", "dark"]) {
  const s = t.semantic[theme];
  for (const key of ["textPrimary", "textSecondary"])
    for (const surface of surfaces) {
      const ratio = contrast(s[key], s[surface]);
      if (ratio < 4.5)
        throw new Error(
          `STRATA contrast contract: ${theme}.${key} on ${surface} is ${ratio.toFixed(2)}:1 (needs >= 4.5:1)`,
        );
    }
  checkStatusRoles(
    s,
    surfaces.map((key) => s[key]),
    theme,
  );
  const focus = contrast(s.focusRing, s.surfacePage);
  if (focus < 3)
    throw new Error(
      `STRATA contrast contract: ${theme}.focusRing on surfacePage is ${focus.toFixed(2)}:1 (needs >= 3:1)`,
    );
  const onAction = theme === "light" ? "#FFFFFF" : "#111111";
  const action = contrast(onAction, s.actionPrimary);
  if (action < 4.5)
    throw new Error(
      `STRATA contrast contract: ${theme}.actionPrimary vs label text is ${action.toFixed(2)}:1 (needs >= 4.5:1)`,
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
    for (const surface of surfaces) {
      const ratio = contrast(a.link, s[surface]);
      if (ratio < 4.5)
        throw new Error(
          `STRATA contrast contract: accent.${theme}.link on ${surface} is ${ratio.toFixed(2)}:1 (needs >= 4.5:1)`,
        );
    }
    const focus = contrast(a.focus, s.surfacePage);
    if (focus < 3)
      throw new Error(
        `STRATA contrast contract: accent.${theme}.focus on surfacePage is ${focus.toFixed(2)}:1 (needs >= 3:1)`,
      );
  }
}

console.log("STRATA token validation passed");
