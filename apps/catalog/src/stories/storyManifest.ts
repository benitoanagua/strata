import type { CatalogEntry, ControlValue } from "../lib/componentRegistry";

export type StoryGroup =
  "Base" | "Appearance" | "States" | "Composition" | "Responsive";

export interface CatalogStory {
  id: string;
  title: string;
  group: StoryGroup;
  args: Record<string, ControlValue>;
  slotHtml?: string;
  slotContent?: string;
}

const story = (
  id: string,
  title: string,
  group: StoryGroup,
  args: Record<string, ControlValue>,
): CatalogStory => ({ id, title, group, args });

/**
 * Curated stories document useful combinations that cannot be inferred from a
 * single property. The property stories below cover the complete public option
 * and boolean state space without producing a Cartesian product.
 */
const QUICK_VIEW_GRILLE = ["A", "B", "C", "D", "E", "F"]
  .map(
    (label, index) =>
      '<article style="box-sizing:border-box;min-height:56px;padding:8px;display:flex;flex-direction:column;justify-content:space-between"><small style="font:var(--strata-type-label-small) var(--strata-font-mono)">' +
      String(index + 1).padStart(2, "0") +
      '</small><strong style="font:var(--strata-type-title-medium) var(--strata-font-serif)">' +
      label +
      "</strong></article>",
  )
  .join("");

const curated: Record<string, CatalogStory[]> = {
  button: [
    story("icon-leading", "Leading icon", "Composition", {
      icon: "carbon:add",
    }),
    story("icon-trailing", "Trailing icon", "Composition", {
      icon: "carbon:arrow-right",
      trailingIcon: true,
    }),
    story("full-width", "Full width", "Responsive", { fullWidth: true }),
    story("loading-filled", "Loading action", "States", {
      variant: "filled",
      loading: true,
    }),
  ],
  card: [
    story("media-left", "Media · left", "Composition", {
      is_media: true,
      media_align: "left",
    }),
    story("media-top", "Media · top", "Composition", {
      is_media: true,
      media_align: "top",
    }),
  ],
  grille: [
    story("two-columns", "2 columns", "Responsive", { desktop: 2 }),
    story("four-columns", "4 columns", "Responsive", { desktop: 4 }),
    story("mobile-one-column", "Mobile · 1 column", "Responsive", {
      mobile: 1,
    }),
  ],
  "auth-card": [
    story(
      "realista",
      "Inicio de sesión realista",
      "Composition",
      {
        title: "Iniciar sesión",
        description:
          "Accede a tu espacio de trabajo para gestionar artículos y borradores.",
      },
      {
        slotHtml:
          '<div style="display:flex;align-items:center;gap:10px"><strata-logo size="large"></strata-logo><span style="font:var(--strata-type-headline-small) var(--strata-font-serif);font-weight:700">MamayaWiki</span></div>' +
          '<strata-text-field name="email" label="Correo electrónico" type="email" placeholder="nombre@dominio.com" style="display:block"></strata-text-field>' +
          '<strata-text-field name="password" label="Contraseña" type="password" placeholder="••••••••" style="display:block"></strata-text-field>' +
          '<p style="margin:0 0 12px;font:var(--strata-type-label-small) var(--strata-font-sans);color:var(--strata-color-text-secondary)"><a href="#" style="color:var(--strata-color-accent-link);text-decoration:none">¿Olvidaste tu contraseña?</a></p>' +
          '<strata-button variant="filled" label="Ingresar"></strata-button>' +
          '<strata-button variant="text" label="Crear cuenta"></strata-button>',
      },
    ),
    story(
      "con-error",
      "Con mensaje de error",
      "States",
      {
        title: "Iniciar sesión",
        description: "Correo o contraseña incorrectos.",
      },
      {
        slotHtml:
          '<div style="display:flex;align-items:center;gap:10px"><strata-logo size="large"></strata-logo><span style="font:var(--strata-type-headline-small) var(--strata-font-serif);font-weight:700">MamayaWiki</span></div>' +
          '<strata-text-field name="email" label="Correo electrónico" type="email" style="display:block"></strata-text-field>' +
          '<strata-text-field name="password" label="Contraseña" type="password" style="display:block"></strata-text-field>' +
          '<strata-button variant="filled" label="Ingresar"></strata-button>' +
          '<strata-alert tone="error" message="Credenciales inválidas. Inténtalo de nuevo." closable style="margin-top:12px"></strata-alert>',
      },
    ),
  ],
  overlay: [],
  avatar: [
    story("initials", "Initials", "Base", { variant: "initials" }),
    story("photo", "Photo", "Composition", { variant: "photo" }),
  ],
  modal: [
    story("compact-confirmation", "Compact confirmation", "Composition", {
      size: "small",
      title: "Discard changes?",
    }),
    story("long-form", "Long-form dialog", "Composition", {
      size: "large",
      title: "Terms of service",
    }),
  ],
  checkbox: [
    story("unchecked", "Unchecked", "States", { checked: false }),
    story("checked", "Checked", "States", { checked: true }),
    story("disabled", "Disabled", "States", { disabled: true }),
  ],
};

/** Resolve a complete, deterministic story list before rendering the gallery. */
export function createStoryManifest(entry: CatalogEntry): CatalogStory[] {
  const stories: CatalogStory[] = [story("default", "Default", "Base", {})];

  for (const control of entry.controls) {
    if (
      entry.id === "modal" &&
      ["size", "position", "variant", "animation"].includes(control.name)
    )
      continue;
    if (control.type === "select" && control.options?.length) {
      for (const option of control.options) {
        if (option === control.defaultValue) continue;
        stories.push(
          story(
            `${control.name}-${option}`,
            `${control.label} · ${option}`,
            /theme|color|tone|hue|variant|size|gap|align|position|fill|box|aspect|media/i.test(
              control.name,
            )
              ? "Appearance"
              : /media|icon|meta|category|image|content|slot|show/i.test(
                    control.name,
                  )
                ? "Composition"
                : /fullwidth|inline|mobile|desktop|columns/i.test(control.name)
                  ? "Responsive"
                  : "States",
            { [control.name]: option, ...(control.demoProps ?? {}) },
          ),
        );
      }
    } else if (control.type === "boolean") {
      stories.push(
        story(
          `${control.name}-${control.defaultValue ? "off" : "on"}`,
          `${control.label} · ${control.defaultValue ? "Off" : "On"}`,
          "States",
          {
            [control.name]: !Boolean(control.defaultValue),
            ...(control.demoProps ?? {}),
          },
        ),
      );
    } else if (control.type === "number") {
      const values =
        control.name === "value"
          ? [0, 50, 100]
          : /columns|desktop|mobile/i.test(control.name)
            ? [1, 2, 3, 4]
            : /heading/i.test(control.name)
              ? [1, 2, 3, 4]
              : [];
      for (const value of values) {
        stories.push(
          story(
            `${control.name}-${value}`,
            `${control.label} · ${value}`,
            "States",
            {
              [control.name]: value,
            },
          ),
        );
      }
    }
  }

  stories.push(...(curated[entry.id] ?? []));

  // Grille's full editorial fixture is too dense for a compact thumbnail.
  // Keep the real component but use short cells so all column states remain legible.
  if (entry.id === "grille") {
    for (const item of stories) item.slotHtml = QUICK_VIEW_GRILLE;
  }

  // Keep one story per effective argument set. Preserve authored ordering.
  const seen = new Set<string>();
  return stories.filter((item) => {
    if (
      item.id !== "default" &&
      Object.entries(item.args).length > 0 &&
      Object.entries(item.args).every(
        ([name, value]) =>
          entry.controls.find((control) => control.name === name)
            ?.defaultValue === value,
      )
    )
      return false;
    const normalized = Object.fromEntries(
      Object.entries(item.args).sort(([a], [b]) => a.localeCompare(b)),
    );
    const signature = JSON.stringify(normalized);
    if (seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });
}
