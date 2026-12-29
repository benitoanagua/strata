import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const roots = [
  path.join(root, "packages/components/src"),
  path.join(root, "integrations/aspnet/src"),
];
const violations = [];

// Radius law: scale tokens only (0-12px, growing with physical size). Literal radii are allowed solely
// on the circular-element allowlist documented in docs/DESIGN-LAWS.md.
const allowedRadiusValue =
  /var\(--strata-radius-[\w-]+\)|var\(--strata-component-radius\)|inherit|^0(?:px)?$/;
const circularRadius = /^(?:50%|999px|9999px|100%)$/;
const allowedRadiusSelectors = [
  // Button ripple + spinner: inherently circular effects.
  { files: ["Button.css"], selectors: ["__ripple-effect", "__spinner"] },
  // StrataBase spinner.
  { files: ["StrataBase.ts"], selectors: [".strata-spinner"] },
  // Card author avatars.
  { files: ["Card.css"], selectors: ["__author-image", "__author-bullet"] },
  // Carousel pagination dots.
  { files: ["Carousel.css"], selectors: ["__dot"] },
  // Switch thumb and pill track are circular by definition.
  { files: ["Switch.ts"], selectors: ["__thumb", "__track"] },
  // Notification status dot.
  { files: ["NotificationItem.ts"], selectors: [".marker"] },
  // Review checklist status mark.
  { files: ["ReviewChecklist.ts"], selectors: [".mark"] },
  // Audit event status dot.
  { files: ["AuditEvent.ts"], selectors: [".status-dot"] },
  // Shared timeline list marker dot.
  { files: ["timeline-styles.ts"], selectors: [".marker"] },
  // Standalone Spinner component (mirrors .strata-spinner in StrataBase).
  { files: ["Spinner.ts"], selectors: [".strata-spinner"] },
  // Timeline event dot.
  { files: ["Timeline.ts"], selectors: [".marker"] },

  // Provenance relation marker dot.
  { files: ["Provenance.ts"], selectors: [".marker"] },
  // Editor frame status dot.
  { files: ["EditorFrame.ts"], selectors: [".status::before"] },
  // Badge is a capsule control in every variant (status, taxonomy hue,
  // removable, interactive) — fully rounded ends by definition.
  { files: ["Badge.ts"], selectors: [".strata-badge"] },
  // Shared StatusIndicator primitive: success state is a circle by
  // definition; the other geometries use clip-path, not radius.
  {
    files: ["status-indicator-styles.ts"],
    selectors: [".strata-status-indicator"],
  },
  // Tooltip bubble is a capsule hint — fully rounded ends by definition.
  { files: ["Tooltip.ts"], selectors: [".strata-tooltip__bubble"] },
];

// Balanced elevation law: cards may use the semantic card shadow; floating
// layers may use popover/modal shadows. No literal shadows are permitted.
const allowedShadow = /^none$/;
const shadowToken = /^var\(--strata-shadow-(card|popover|modal)\)$/;
const floatingLayerFiles = [
  "Card.css",
  "Popover.ts",
  "Modal.css",
  "Drawer.css",
  "Alert.ts",
  "StrataBase.ts",
  "DateField.ts",
  "Select.ts",
  // Mobile collapsible sidebar renders as a fixed drawer overlay.
  "AppShell.ts",
  // Cite preview card renders through the shared floating layer.
  "Cite.ts",
];

const allowedBorderWidth =
  /var\(--strata-border-(micro|small|medium|large|hero)\)|0|thin|medium|thick/;
const rawColor = /#[0-9a-fA-F]{3,8}\b|\brgb\(|\brgba\(|\bhsl\(|\bhsla\(/;
const removedColorToken =
  /--strata-color-(?:red|orange|yellow|green|blue|indigo|violet)\b|--strata-color-status-(?:caution|context|special)\b/;
// Deprecated monochrome aliases: --strata-color-black/white remain emitted for
// external compatibility only; components must use overlay roles instead. The
// gray* ramp was retired and must never reappear.
const deprecatedColorToken = /--strata-color-(?:black|white|gray(?:-\d+)?)\b/;
// Components consume semantic roles, never Radix primitive scales; primitive
// vars exist solely for the Foundations inspection page in apps/catalog.
const primitiveColorToken = /--strata-primitive-[\w-]+/;
// Page-level stacking uses --strata-z-* tokens; literals below 20 are allowed
// for intra-component stacking contexts only.
const literalZIndex = /z-index\s*:\s*(?:[2-9]\d|\d{3,})/;

// Caracteres usados como sustitutos de iconos (símbolos geométricos y de
// acción que nunca deberían renderizarse como tipografía). STRATA usa
// iconos oficiales de Carbon vía `iconify-icon`. Esta lista cubre los
// sustitutos más comunes; los caracteres de uso editorial legítimo (p. ej.
// separadores en texto de usuario) se excluyen comprobando que no estén en
// comentarios ni sean meros separadores de frase.
const unicodeIconSubstitutes = /[✓✔✕×●○•◉◎◌]/;
const iconCaretOrArrow = />\s*[⌄›↗←→↑↓]\s*</;

// Generated artifacts synced from @strata-design-system/tokens / @strata-design-system/prose.
const GENERATED = /^strata-(tokens|fonts|prose)\.css$/;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (
      entry.name === "node_modules" ||
      entry.name === "dist" ||
      entry.name.startsWith(".")
    )
      continue;
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|css)$/.test(entry.name) && !GENERATED.test(entry.name))
      checkFile(full);
  }
}

function radiusAllowed(file, blockText, value) {
  if (allowedRadiusValue.test(value.trim())) return true;
  if (!circularRadius.test(value.trim())) return false;
  const base = path.basename(file);
  return allowedRadiusSelectors.some(
    (entry) =>
      entry.files.includes(base) &&
      entry.selectors.some((sel) => blockText.includes(sel)),
  );
}

function checkFile(file) {
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split(/\n/);
  let blockText = "";
  lines.forEach((line, i) => {
    const n = i + 1;
    if (rawColor.test(line))
      violations.push(`${file}:${n} raw color; use STRATA color tokens`);
    if (removedColorToken.test(line))
      violations.push(
        `${file}:${n} removed spectrum/status token; use semantic or status-* tokens`,
      );
    if (deprecatedColorToken.test(line))
      violations.push(
        `${file}:${n} deprecated monochrome alias; use --strata-color-overlay* or a semantic role`,
      );
    if (primitiveColorToken.test(line))
      violations.push(
        `${file}:${n} Radix primitive token; components must consume semantic roles`,
      );
    const trimmed = line.trimStart();
    const isComment =
      trimmed.startsWith("//") ||
      trimmed.startsWith("/*") ||
      trimmed.startsWith("*") ||
      (trimmed.includes("/*") && trimmed.includes("*/"));
    if (!isComment) {
      if (unicodeIconSubstitutes.test(line)) {
        violations.push(
          `${file}:${n} Unicode icon substitute; use an official Carbon icon via iconify-icon`,
        );
      }
      if (iconCaretOrArrow.test(line)) {
        violations.push(
          `${file}:${n} Unicode caret/arrow used as icon; use an official Carbon icon via iconify-icon`,
        );
      }
    }
    if (literalZIndex.test(line))
      violations.push(
        `${file}:${n} literal page-level z-index; use a --strata-z-* token (locals < 20 are exempt)`,
      );
    const shadow = line.match(/box-shadow\s*:\s*([^;]+)/);
    if (shadow) {
      const value = shadow[1].trim();
      const base = path.basename(file);
      if (shadowToken.test(value)) {
        if (!floatingLayerFiles.includes(base))
          violations.push(
            `${file}:${n} only floating layers (${floatingLayerFiles.join(", ")}) may cast a shadow`,
          );
      } else if (!allowedShadow.test(value))
        violations.push(
          `${file}:${n} box-shadow must be "none" or a semantic card/popover/modal shadow token on an approved surface`,
        );
    }
    const radius = line.match(/border-radius\s*:\s*([^;]+)/);
    if (radius && !radiusAllowed(file, blockText, radius[1]))
      violations.push(
        `${file}:${n} border-radius must use a scale token; circular shapes need an explicit allowlist entry`,
      );
    const border = line.match(
      /(?:^|[;{])border(?:-(?:width|top|right|bottom|left))?\s*:\s*([^;]+)/,
    );
    if (
      border &&
      !allowedBorderWidth.test(border[1]) &&
      !border[1].includes("solid")
    )
      violations.push(`${file}:${n} non-token border width`);
    for (const decl of line.matchAll(
      /\bborder(?!-radius|-color|-style)(?:-[a-z]+)*\s*:\s*([^;]+)/g,
    )) {
      const px = decl[1].match(/(\d+(?:\.\d+)?)px/);
      if (px && Number(px[1]) > 1 && !decl[1].includes("currentColor"))
        violations.push(
          `${file}:${n} border exceeds the 1px filete law (focus/spinner borders in currentColor are exempt)`,
        );
    }
    if (
      file.endsWith("NavItem.ts") &&
      line.includes(":host([selected])") &&
      line.slice(line.indexOf(":host([selected])")).includes("border:")
    )
      violations.push(
        `${file}:${n} selected navigation must not use a decorative border`,
      );
    if (
      line.includes("<iconify-icon") &&
      /icon\s*=\s*["'](?!carbon:)/.test(line)
    )
      violations.push(`${file}:${n} icon must use carbon:*`);
    blockText += line + "\n";
    if (line.includes("}")) blockText = "";
  });
}

for (const dir of roots) {
  if (fs.existsSync(dir)) walk(dir);
}

if (violations.length) {
  console.error("STRATA design-rule lint failed:");
  console.error(violations.join("\n"));
  process.exit(1);
}
console.log("STRATA design-rule lint passed");
