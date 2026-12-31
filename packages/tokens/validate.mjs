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

const tokens = JSON.parse(
  fs.readFileSync(new URL("./src/tokens.json", import.meta.url), "utf8"),
);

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

const resolve = (value) => {
  if (typeof value !== "string") {
    throw new Error("Color tokens must be strings");
  }

  const match = value.match(/^@([A-Za-z]+)\.(\d{1,2})$/);
  if (!match) {
    if (!/^#[0-9a-f]{6}$/i.test(value)) {
      throw new Error("Invalid color token: " + value);
    }
    return value;
  }

  const family = match[1];
  const radixKey = family.endsWith("Dark")
    ? family.slice(0, -4) + match[2]
    : family + match[2];
  const color = palettes[family]?.[radixKey];

  if (!color) {
    throw new Error("Unknown Radix reference: " + value);
  }

  return color;
};

const luminance = (hex) => {
  const color = hex.replace("#", "");
  const channel = (index) => {
    const value = parseInt(color.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
};

const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

const sizes = ["micro", "small", "medium", "large", "hero"];

for (let index = 0; index < sizes.length; index++) {
  const size = sizes[index];
  const scale = tokens.scale[size];

  if (
    !scale ||
    scale.radius < 0 ||
    scale.radius > 12 ||
    ![0, 0.5, 1].includes(scale.border)
  ) {
    throw new Error("Scale contract failed: " + size);
  }

  if (scale.elevation !== 0) {
    throw new Error(
      "Physical scale elevation must remain zero; use semantic shadow tokens",
    );
  }

  if (
    index &&
    (scale.radius < tokens.scale[sizes[index - 1]].radius ||
      scale.border < tokens.scale[sizes[index - 1]].border)
  ) {
    throw new Error("Scale order regresses at " + size);
  }
}

if (tokens.scale.micro.radius !== 0) {
  throw new Error("Micro radius must be zero");
}

for (const family of tokens.radix.families) {
  for (const palette of [family, family + "Dark"]) {
    for (let step = 1; step <= 12; step++) {
      resolve("@" + palette + "." + step);
    }
  }
}

const requiredSemanticRoles = [
  "textPrimary",
  "textSecondary",
  "textDisabled",
  "surfacePage",
  "surfaceDefault",
  "surfaceRaised",
  "surfaceSubtle",
  "surfaceHover",
  "surfaceSelected",
  "actionPrimary",
  "actionHover",
  "actionForeground",
  "borderSubtle",
  "borderStrong",
  "focusRing",
  "overlay",
  "overlayForeground",
];

for (const theme of ["light", "dark"]) {
  const semantic = tokens.semantic[theme];

  for (const role of requiredSemanticRoles) {
    if (typeof semantic?.[role] !== "string") {
      throw new Error(theme + " is missing required semantic role: " + role);
    }
    resolve(semantic[role]);
  }

  if (
    contrast(resolve(semantic.overlayForeground), resolve(semantic.overlay)) <
    4.5
  ) {
    throw new Error(theme + " overlay foreground fails contrast on overlay");
  }

  const surfaces = [
    "surfacePage",
    "surfaceDefault",
    "surfaceRaised",
    "surfaceSubtle",
    "surfaceHover",
    "surfaceSelected",
  ].map((key) => resolve(semantic[key]));

  for (const role of ["textPrimary", "textSecondary"]) {
    for (const surface of surfaces) {
      if (contrast(resolve(semantic[role]), surface) < 4.5) {
        throw new Error(
          theme + " " + role + " fails text contrast on a surface",
        );
      }
    }
  }

  for (const role of ["actionPrimary", "actionHover"]) {
    if (
      contrast(resolve(semantic.actionForeground), resolve(semantic[role])) <
      4.5
    ) {
      throw new Error(theme + " action foreground fails contrast on " + role);
    }
  }

  if (
    contrast(resolve(semantic.focusRing), resolve(semantic.surfacePage)) < 3
  ) {
    throw new Error(theme + " focus ring fails 3:1 contrast");
  }

  for (const surface of ["surfacePage", "surfaceDefault"]) {
    if (
      contrast(resolve(semantic.borderStrong), resolve(semantic[surface])) < 3
    ) {
      throw new Error(theme + " borderStrong fails 3:1 contrast on " + surface);
    }
  }

  for (const role of [
    "statusError",
    "statusWarning",
    "statusSuccess",
    "statusInfo",
  ]) {
    const background = resolve(semantic[role + "Background"]);
    const foreground = resolve(semantic[role]);
    const strong = resolve(semantic[role + "Strong"]);
    const accent = resolve(semantic[role + "Accent"]);
    const border = resolve(semantic[role + "Border"]);
    const solid = resolve(semantic[role + "Solid"]);
    const onSolid = resolve(semantic[role + "OnSolid"]);

    if (contrast(onSolid, solid) < 4.5) {
      throw new Error(
        theme + " " + role + " on-solid ink fails contrast on its solid fill",
      );
    }
    const statusSurfaces = [
      resolve(semantic.surfacePage),
      resolve(semantic.surfaceDefault),
      resolve(semantic.surfaceSubtle),
      background,
    ];

    for (const surface of statusSurfaces) {
      if (
        contrast(foreground, surface) < 4.5 ||
        contrast(strong, surface) < 4.5
      ) {
        throw new Error(theme + " " + role + " text contrast fails");
      }
    }

    if (
      contrast(accent, background) < 3 ||
      contrast(accent, resolve(semantic.surfacePage)) < 3
    ) {
      throw new Error(theme + " " + role + " accent contrast fails");
    }

    if (contrast(border, background) < 2) {
      throw new Error(theme + " " + role + " border contrast fails");
    }
  }

  for (const value of Object.values(tokens.syntax[theme])) {
    if (contrast(resolve(value), resolve(semantic.surfaceSubtle)) < 4.5) {
      throw new Error(theme + " syntax contrast fails");
    }
  }

  for (const value of Object.values(tokens.syntaxDocs?.[theme] ?? {})) {
    if (contrast(resolve(value), resolve(semantic.surfaceSubtle)) < 4.5) {
      throw new Error(theme + " documentation syntax contrast fails");
    }
  }

  for (const [name, value] of Object.entries(tokens.accent[theme])) {
    const color = resolve(value);

    if (name === "link") {
      for (const surface of surfaces) {
        if (contrast(color, surface) < 4.5) {
          throw new Error(theme + " accent link contrast fails");
        }
      }
    }

    if (
      name === "focus" &&
      contrast(color, resolve(semantic.surfacePage)) < 3
    ) {
      throw new Error(theme + " accent focus contrast fails");
    }
  }

  if (tokens.tagHue?.enabled) {
    for (const [hue, value] of Object.entries(tokens.tagHue[theme])) {
      if (contrast(value.ink, value.tint) < 4.5) {
        throw new Error(
          theme + " taxonomy hue " + hue + " fails ink/tint contrast",
        );
      }

      for (const surface of surfaces) {
        if (contrast(value.ink, surface) < 4.5) {
          throw new Error(
            theme + " taxonomy hue " + hue + " fails surface contrast",
          );
        }
      }
    }
  }

  const shadowKeys = Object.keys(tokens.shadow[theme]).sort().join(",");
  if (shadowKeys !== "card,modal,popover") {
    throw new Error(
      "Elevation tokens must define card, popover and modal for " + theme,
    );
  }
}

const zOrder = [
  ["sticky", "stickyActive"],
  ["stickyActive", "floatingControl"],
  ["floatingControl", "progress"],
  ["modal", "modalContent"],
  ["modalContent", "drawer"],
  ["drawer", "messageBar"],
  ["messageBar", "popover"],
  ["popover", "overlayPanel"],
  ["overlayPanel", "alert"],
  ["alert", "dragOverlay"],
];

for (const [lower, upper] of zOrder) {
  if (!(tokens.zIndex?.[lower] < tokens.zIndex?.[upper])) {
    throw new Error(
      "z-index contract failed: " + lower + " must sit below " + upper,
    );
  }
}

for (const name of ["standard", "enter", "exit"]) {
  if (!/^cubic-bezier\(/.test(tokens.ease?.[name] ?? "")) {
    throw new Error("Missing motion easing: " + name);
  }
}

if (!tokens.fontsUrl?.startsWith("https://fonts.googleapis.com/")) {
  throw new Error("Fonts must load from Google Fonts");
}

for (const role of ["serif", "sans", "mono"]) {
  if (!tokens.font[role]) {
    throw new Error("Missing font role: " + role);
  }
}

console.log("STRATA Radix token contract passed");
