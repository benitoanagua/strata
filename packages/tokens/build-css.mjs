import fs from "node:fs";
import {
  amber,
  amberDark,
  blue,
  blueDark,
  green,
  greenDark,
  red,
  redDark,
  sand,
  sandDark,
  teal,
  tealDark,
} from "@radix-ui/colors";

const tokenFile = new URL("./src/tokens.json", import.meta.url);
const outDir = new URL("./dist/", import.meta.url);
const outFile = new URL("./styles.css", outDir);
const fontsFile = new URL("./fonts.css", outDir);
const tokens = JSON.parse(fs.readFileSync(tokenFile, "utf8"));

const palettes = {
  sand,
  sandDark,
  teal,
  tealDark,
  red,
  redDark,
  amber,
  amberDark,
  green,
  greenDark,
  blue,
  blueDark,
};

const resolveColor = (value) => {
  if (typeof value !== "string") return value;
  const match = value.match(/^@([A-Za-z]+)\.(\d{1,2})$/);
  if (!match) return value;

  const family = match[1];
  const step = match[2];
  const radixKey = family.endsWith("Dark")
    ? family.slice(0, -4) + step
    : family + step;
  const color = palettes[family]?.[radixKey];

  if (!color) {
    throw new Error("Unknown Radix color reference: " + value);
  }

  return color;
};

const kebab = (key) =>
  key
    .replace(/[A-Z]/g, (match) => "-" + match.toLowerCase())
    .replace(/([a-z])(\d)/g, "$1-$2");

const vars = [];

for (const family of tokens.radix.families) {
  for (const paletteName of [family, family + "Dark"]) {
    for (let step = 1; step <= 12; step++) {
      vars.push(
        "--strata-primitive-" +
          kebab(paletteName) +
          "-" +
          step +
          ": " +
          resolveColor("@" + paletteName + "." + step) +
          ";",
      );
    }
  }
}

for (const [key, value] of Object.entries(tokens.font)) {
  vars.push("--strata-font-" + kebab(key) + ": " + value + ";");
}

for (const [key, value] of Object.entries(tokens.scale)) {
  vars.push("--strata-radius-" + key + ": " + value.radius + "px;");
  vars.push("--strata-border-" + key + ": " + value.border + "px;");
  vars.push(
    "--strata-elevation-" +
      key +
      ": " +
      (value.elevation
        ? "0 " +
          Math.max(1, value.elevation / 2) +
          "px " +
          Math.max(2, value.elevation * 4) +
          "px rgba(0,0,0,0.14)"
        : "none") +
      ";",
  );
}

for (const [key, value] of Object.entries(tokens.monochrome ?? {})) {
  vars.push("--strata-color-" + kebab(key) + ": " + resolveColor(value) + ";");
}

for (const [key, value] of Object.entries(tokens.spacing)) {
  vars.push("--strata-space-" + key + ": " + value + "px;");
}

for (const [key, value] of Object.entries(tokens.motion)) {
  vars.push("--strata-motion-" + key + ": " + value + "ms;");
}

for (const [key, value] of Object.entries(tokens.ease ?? {})) {
  vars.push("--strata-ease-" + kebab(key) + ": " + value + ";");
}

for (const [key, value] of Object.entries(tokens.typography ?? {})) {
  const name = kebab(key);
  vars.push(
    "--strata-type-" +
      name +
      ": " +
      value.weight +
      " " +
      value.size +
      "px/" +
      value.lineHeight +
      "px;",
  );
  vars.push(
    "--strata-type-" + name + "-tracking: " + value.letterSpacing + "px;",
  );
}

for (const [key, value] of Object.entries(tokens.editorial)) {
  const unit = ["measure", "gutter", "dividerDouble"].includes(key) ? "px" : "";
  vars.push("--strata-editorial-" + kebab(key) + ": " + value + unit + ";");
}

for (const [key, value] of Object.entries(tokens.icon)) {
  vars.push("--strata-icon-" + kebab(key) + ": " + value + "px;");
}

for (const [key, value] of Object.entries(tokens.controlHeight ?? {})) {
  vars.push("--strata-control-height-" + kebab(key) + ": " + value + "px;");
}

const themeVars = (theme) => {
  const semantic = Object.entries(tokens.semantic[theme]).map(
    ([key, value]) =>
      "--strata-color-" + kebab(key) + ": " + resolveColor(value) + ";",
  );
  const syntax = Object.entries(tokens.syntax?.[theme] ?? {}).map(
    ([key, value]) =>
      "--strata-color-syntax-" + kebab(key) + ": " + resolveColor(value) + ";",
  );
  const syntaxDocs = Object.entries(tokens.syntaxDocs?.[theme] ?? {}).map(
    ([key, value]) =>
      "--strata-color-syntax-docs-" +
      kebab(key) +
      ": " +
      resolveColor(value) +
      ";",
  );
  const shadows = Object.entries(tokens.shadow?.[theme] ?? {}).map(
    ([key, value]) => "--strata-shadow-" + kebab(key) + ": " + value + ";",
  );

  return [...semantic, ...syntax, ...syntaxDocs, ...shadows];
};

const accentVars = (theme) =>
  tokens.accent?.enabled
    ? Object.entries(tokens.accent[theme] ?? {}).map(
        ([key, value]) =>
          "--strata-color-accent-" +
          kebab(key) +
          ": " +
          resolveColor(value) +
          ";",
      )
    : [];

const kebabHue = (hue) => hue.replace(/([A-Z])/g, "-$1").toLowerCase();

const tagHueVars = (theme) =>
  tokens.tagHue?.enabled
    ? Object.entries(tokens.tagHue[theme]).flatMap(([hue, value]) => [
        "--strata-tag-" + kebabHue(hue) + "-ink: " + value.ink + ";",
        "--strata-tag-" + kebabHue(hue) + "-tint: " + value.tint + ";",
      ])
    : [];

const tagHueMono = tokens.tagHue?.enabled
  ? Object.keys(tokens.tagHue.light).flatMap((hue) => [
      "--strata-tag-" +
        kebabHue(hue) +
        "-ink: var(--strata-color-text-secondary);",
      "--strata-tag-" +
        kebabHue(hue) +
        "-tint: var(--strata-color-surface-subtle);",
    ])
  : [];

const block = (selector, theme) => [
  selector + " {",
  ...themeVars(theme).map((value) => "  " + value),
  ...accentVars(theme).map((value) => "  " + value),
  ...tagHueVars(theme).map((value) => "  " + value),
  "  color-scheme: " + theme + ";",
  "}",
];

const cssLines = [
  ...block(":root", "light"),
  ...block('[data-theme="light"]', "light"),
  ...block('[data-theme="dark"]', "dark"),
  "@media (prefers-color-scheme: dark) {",
  ...block(':root:not([data-theme="light"])', "dark").map(
    (line) => "  " + line,
  ),
  "}",
  ':root[data-tag-hues="mono"] {',
  ...tagHueMono.map((value) => "  " + value),
  "}",
  "@media (prefers-reduced-motion: reduce) {",
  "  :root {",
  ...Object.keys(tokens.motion).map(
    (key) => "    --strata-motion-" + key + ": 0ms;",
  ),
  "  }",
  "}",
];

const resolveTree = (value) => {
  if (typeof value === "string") {
    return value.startsWith("@") ? resolveColor(value) : value;
  }
  if (Array.isArray(value)) {
    return value.map(resolveTree);
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, resolveTree(item)]),
    );
  }
  return value;
};

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  outFile,
  [":root {", ...vars.map((value) => "  " + value), "}", ...cssLines].join(
    "\n",
  ),
);
fs.writeFileSync(
  new URL("./tokens.json", outDir),
  JSON.stringify(resolveTree(tokens), null, 2) + "\n",
);
fs.writeFileSync(
  fontsFile,
  '/* STRATA fonts are loaded from Google Fonts, never bundled. */\n@import url("' +
    tokens.fontsUrl +
    '");\n',
);
