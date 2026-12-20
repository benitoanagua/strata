import fs from "node:fs";
import {
  amber, amberDark, blue, blueDark, green, greenDark,
  red, redDark, sand, sandDark, teal, tealDark,
} from "@radix-ui/colors";

const tokenFile = new URL("./src/tokens.json", import.meta.url);
const outDir = new URL("./dist/", import.meta.url);
const outFile = new URL("./styles.css", outDir);
const fontsFile = new URL("./fonts.css", outDir);
const tokens = JSON.parse(fs.readFileSync(tokenFile, "utf8"));

const palettes = { sand, sandDark, teal, tealDark, red, redDark, amber, amberDark, green, greenDark, blue, blueDark };
const resolveColor = (value) => {
  if (typeof value !== "string") return value;
  const match = value.match(/^@([A-Za-z]+)\.(\d{1,2})$/);
  if (!match) return value;
  const [, family, step] = match;
  const palette = palettes[family];
  const resolved = palette?.[family + step];
  if (!resolved) throw new Error("Unknown Radix color reference: " + value);
  return resolved;
};
const kebab = (key) => key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()).replace(/([a-z])(\d)/g, "$1-$2");
const vars = [];
for (const family of tokens.radix.families) {
  for (const paletteName of [family, family + "Dark"]) {
    const palette = palettes[paletteName];
    for (let step = 1; step <= 12; step++) {
      vars.push("--strata-primitive-" + kebab(paletteName) + "-" + step + ": " + resolveColor("@" + paletteName + "." + step) + ";");
    }
  }
}
for (const [key, value] of Object.entries(tokens.font)) vars.push("--strata-font-" + kebab(key) + ": " + value + ";");
for (const [key, value] of Object.entries(tokens.scale)) {
  vars.push("--strata-radius-" + key + ": " + value.radius + "px;");
  vars.push("--strata-border-" + key + ": " + value.border + "px;");
  vars.push("--strata-elevation-" + key + ": " + (value.elevation ? "0 " + Math.max(1,value.elevation/2) + "px " + Math.max(2,value.elevation*4) + "px rgba(0,0,0,0.14)" : "none") + ";");
}
for (const [key, value] of Object.entries(tokens.monochrome ?? {})) vars.push("--strata-color-" + kebab(key) + ": " + resolveColor(value) + ";");
for (const [key, value] of Object.entries(tokens.spacing)) vars.push("--strata-space-" + key + ": " + value + "px;");
for (const [key, value] of Object.entries(tokens.motion)) vars.push("--strata-motion-" + key + ": " + value + "ms;");
for (const [key, value] of Object.entries(tokens.ease ?? {})) vars.push("--strata-ease-" + kebab(key) + ": " + value + ";");
for (const [key, value] of Object.entries(tokens.typography ?? {})) {
  const name = kebab(key);
  vars.push("--strata-type-" + name + ": " + value.weight + " " + value.size + "px/" + value.lineHeight + "px;");
  vars.push("--strata-type-" + name + "-tracking: " + value.letterSpacing + "px;");
}
for (const [key, value] of Object.entries(tokens.editorial)) vars.push("--strata-editorial-" + kebab(key) + ": " + value + (key === "measure" || key === "gutter" || key === "dividerDouble" ? "px" : "") + ";");
for (const [key, value] of Object.entries(tokens.icon)) vars.push("--strata-icon-" + kebab(key) + ": " + value + "px;");

const themeVars = (theme) => {
  const semantic = tokens.semantic[theme];
  const semanticCss = Object.entries(semantic).map(([key,value]) => "--strata-color-" + kebab(key) + ": " + resolveColor(value) + ";").join("");
  const syntax = Object.entries(tokens.syntax?.[theme] ?? {}).map(([key,value]) => "--strata-color-syntax-" + kebab(key) + ": " + resolveColor(value) + ";").join("");
  const shadow = Object.entries(tokens.shadow?.[theme] ?? {}).map(([key,value]) => "--strata-shadow-" + kebab(key) + ": " + value + ";").join("");
  return semanticCss + syntax + shadow;
};
const accentVars = (theme) => tokens.accent?.enabled
  ? Object.entries(tokens.accent[theme] ?? {}).map(([key,value]) => "--strata-color-accent-" + kebab(key) + ": " + resolveColor(value) + ";").join("")
  : "";
const kebabHue = (h) => h.replace(/([A-Z])/g,"-$1").toLowerCase();
const tagHueVars = (theme) => tokens.tagHue?.enabled
  ? Object.entries(tokens.tagHue[theme]).map(([hue,v]) => "--strata-tag-" + kebabHue(hue) + "-ink: " + v.ink + ";--strata-tag-" + kebabHue(hue) + "-tint: " + v.tint + ";").join("")
  : "";
const tagHueMono = tokens.tagHue?.enabled
  ? Object.keys(tokens.tagHue.light).map((hue) => "--strata-tag-" + kebabHue(hue) + "-ink: var(--strata-color-text-secondary);--strata-tag-" + kebabHue(hue) + "-tint: var(--strata-color-surface-subtle);").join("")
  : "";
const css = \`:root {
  \${vars.join("\\n  ")}
  \${themeVars("light")}
  \${accentVars("light")}
  \${tagHueVars("light")}
  color-scheme: light;
}
[data-theme="light"] {
  \${themeVars("light")}
  \${accentVars("light")}
  \${tagHueVars("light")}
  color-scheme: light;
}
[data-theme="dark"] {
  \${themeVars("dark")}
  \${accentVars("dark")}
  \${tagHueVars("dark")}
  color-scheme: dark;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    \${themeVars("dark")}
    \${accentVars("dark")}
    \${tagHueVars("dark")}
    color-scheme: dark;
  }
}
:root[data-tag-hues="mono"] { \${tagHueMono} }
@media (prefers-reduced-motion: reduce) {
  :root { \${Object.keys(tokens.motion).map((key) => "--strata-motion-" + key + ": 0ms;").join("\\n    ")} }
}\`;
fs.mkdirSync(outDir,{recursive:true});
fs.writeFileSync(outFile,css);
fs.writeFileSync(fontsFile,"/* Fuentes STRATA: se cargan desde Google Fonts, nunca desde el repo. */\\n@import url(\\\"" + tokens.fontsUrl + "\\\");\\n");
