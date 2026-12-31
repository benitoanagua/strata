import {
  STRATA_COMPONENT_PROFILES,
  type StrataComponentName,
  type StrataProfile,
} from "@strata-design-system/components/catalog";
import { editorialWorkflow, knowledgeBase } from "./demo-data";

const { articles, authors, sources } = knowledgeBase;
const {
  conversations,
  timeline: articleTimeline,
  provenanceItems,
  reviewChecks,
} = editorialWorkflow;

const demoArticle = articles[0];
const demoAuthor = authors[0];
const demoComment = conversations[0];

export type ControlType = "text" | "boolean" | "number" | "select" | "list";
export type ControlValue = string | number | boolean;
export type Maturity = "experimental" | "beta" | "stable";

export interface PropControl {
  name: string;
  label: string;
  type: ControlType;
  defaultValue: ControlValue;
  options?: readonly string[];
  /**
   * Extra props merged into this control's variant demos. Use when the
   * meaningful way to show an option requires a non-default sibling prop —
   * e.g. semantic colors are demoed as `filled` so their solid treatment
   * is visible instead of a faint outlined tint.
   */
  demoProps?: Record<string, ControlValue>;
}

export interface EventDoc {
  name: string;
  detail?: string;
  description: string;
}

export interface SlotDoc {
  name: string;
  description: string;
}

export interface CatalogEntry {
  id: string;
  name: string;
  category: Category;
  tagName: string;
  /** ADR-0002 bundle profile, derived from the canonical component catalog. */
  profile: StrataProfile;
  description: string;
  maturity: Maturity;
  controls: readonly PropControl[];
  /** Public catalog properties mirrored from the source component contract. */
  controlAllowlist?: readonly string[];
  slotContent?: string;
  slotHtml?: string;
  /**
   * Page-level components that are designed to span their container
   * (headers, tables, timelines, editors). The preview mounts them at the
   * full stage width instead of shrink-wrapping centered content.
   */
  fill?: boolean;
  events?: readonly EventDoc[];
  slots?: readonly SlotDoc[];
  a11y?: string;
  notes?: string;
}

export const CATEGORIES = [
  "Actions",
  "Forms",
  "Navigation",
  "Feedback",
  "Surfaces",
  "Data & Content",
  "Editorial",
  "Article Navigation",
  "Extras",
] as const;
export type Category = (typeof CATEGORIES)[number];

const text = (name: string, label: string, defaultValue = ""): PropControl => ({
  name,
  label,
  type: "text",
  defaultValue,
});
const bool = (
  name: string,
  label: string,
  defaultValue = false,
  demoProps?: Record<string, ControlValue>,
): PropControl => ({
  name,
  label,
  type: "boolean",
  defaultValue,
  demoProps,
});
const num = (
  name: string,
  label: string,
  defaultValue: number,
): PropControl => ({
  name,
  label,
  type: "number",
  defaultValue,
});
const select = (
  name: string,
  label: string,
  defaultValue: string,
  options: readonly string[],
  demoProps?: Record<string, ControlValue>,
): PropControl => ({
  name,
  label,
  type: "select",
  defaultValue,
  options,
  demoProps,
});
const list = (name: string, label: string, defaultValue = ""): PropControl => ({
  name,
  label,
  type: "list",
  defaultValue,
});

// Self-contained demo portrait (grayscale silhouette) so the Avatar photo
// variant never depends on an external image service.
export const AVATAR_PHOTO =
  "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2096%2096%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22%23DBDBDB%22/%3E%3Ccircle%20cx%3D%2248%22%20cy%3D%2235%22%20r%3D%2217%22%20fill%3D%22%238F8F8F%22/%3E%3Cpath%20d%3D%22M14%2092c2-22%2016-32%2034-32s32%2010%2034%2032z%22%20fill%3D%22%238F8F8F%22/%3E%3C/svg%3E";

// A path that always 404s: demos the automatic initials fallback when a
// photograph fails to load, without depending on an external image service.
export const AVATAR_PHOTO_MISSING = "/retratos/maria-fernandez.jpg";

const VALUE_EVENTS: readonly EventDoc[] = [
  {
    name: "strata-input",
    detail: "{ value }",
    description: "Fired on every value change while interacting.",
  },
  {
    name: "strata-change",
    detail: "{ value }",
    description: "Fired when the value is committed.",
  },
];

/** Canonical ADR-0002 profile for a catalog tag (`strata-*` → catalog name). */
export function strataProfileForTag(tagName: string): StrataProfile {
  const name = tagName.replace(/^strata-/, "") as StrataComponentName;
  return STRATA_COMPONENT_PROFILES[name] ?? "wiki";
}

type CatalogEntrySeed = Omit<CatalogEntry, "profile">;

const catalogEntries: CatalogEntrySeed[] = [
  {
    id: "accordion-item",
    name: "AccordionItem",
    category: "Surfaces",
    tagName: "strata-accordion-item",
    description:
      "A single expandable section with a labelled header and content panel.",
    maturity: "stable",
    controls: [
      bool("open", "Open"),
      bool("disabled", "Disabled"),
    ],
    slotHtml:
      '<span slot="header">Section heading</span><p>Expandable section content.</p>',
    slots: [
      {
        name: "header",
        description: "Visible heading for the expandable section.",
      },
      {
        name: "default",
        description: "Content revealed when the section is open.",
      },
    ],
    a11y:
      "The header is a native button with aria-expanded and aria-controls; the content panel is a labelled region.",
  },
  // ── Actions ────────────────────────────────────────────────────────────
  {
    id: "button",
    name: "Button",
    category: "Actions",
    tagName: "strata-button",
    description: "A clear action with semantic variants and states.",
    maturity: "stable",
    controls: [
      text("label", "Label", "Continue"),
      text("ariaLabel", "Aria label"),
      select("variant", "Variant", "outlined", [
        "filled",
        "outlined",
        "text",
        "elevated",
        "tonal",
      ]),
      select("size", "Size", "medium", ["small", "medium", "large"]),
      select(
        "color",
        "Color",
        "primary",
        ["primary", "error", "success", "warning"],
        // Semantic colors only read as solid actions when filled; the
        // outlined default would reduce them to a tinted label.
        { variant: "filled" },
      ),
      text("href", "Href"),
      select("type", "Type", "button", ["button", "submit", "reset"]),
      text("icon", "Icon", ""),
      // trailingIcon only repositions `icon`; the demo must provide one or
      // the state card renders a button with no icon at all.
      bool("trailingIcon", "Trailing icon", false, {
        icon: "carbon:arrow-right",
      }),
      bool("disabled", "Disabled"),
      bool("loading", "Loading"),
      bool("fullWidth", "Full width"),
      text("name", "Name"),
      text("value", "Value"),
      text("formAttr", "Form ID"),
      text("formaction", "Form action"),
      text("formmethod", "Form method"),
      text("formenctype", "Form enctype"),
      text("formtarget", "Form target"),
      bool("formnovalidate", "Form novalidate"),
      text("confirmTitle", "Confirm title"),
      text("confirmMessage", "Confirm message"),
      text("confirmLabel", "Confirm label", "Confirm"),
    ],
    a11y: "Renders a native <button> (type=button by default, so it never submits a form accidentally) or an <a role=button> when href is set. Form-associated (`formAssociated = true`): type=submit validates and calls form.requestSubmit(submitter), type=reset calls form.reset(), and disabled/loading block submission. Set aria-label for icon-only usage.",
  },
  {
    id: "icon-button",
    name: "IconButton",
    category: "Actions",
    tagName: "strata-icon-button",
    description: "A compact action identified by a Carbon icon.",
    maturity: "stable",
    controls: [
      select("size", "Size", "medium", ["small", "medium", "large"]),
      text("label", "Label", "Add item"),
      text("icon", "Icon", "carbon:add"),
      bool("disabled", "Disabled"),
    ],
    a11y: "Icon is decorative; the button is named by label via aria-label.",
  },
  {
    id: "stepper",
    name: "Stepper",
    category: "Actions",
    tagName: "strata-stepper",
    description: "Increments or decrements a bounded numeric value.",
    maturity: "beta",
    controls: [
      num("value", "Value", 3),
      num("min", "Min", 0),
      num("max", "Max", 10),
      bool("disabled", "Disabled"),
    ],
    a11y: "Minus/plus buttons carry aria-labels; the value uses tabular mono numerals.",
  },
  {
    id: "share",
    name: "Share",
    category: "Actions",
    tagName: "strata-share",
    description:
      'Generic share action: copy the resource URL to the clipboard (mode="link") or hand off to the Web Share API (mode="native", with copy fallback). No social networks and no public-link generation — the consumer owns access policy.',
    maturity: "beta",
    controls: [
      select("mode", "Mode", "link", ["link", "native"]),
      text("url", "URL", "https://example.org/articulo"),
      text("title", "Title", ""),
      text("text", "Text", ""),
      text("label", "Label", ""),
      text("tooltip", "Tooltip", ""),
      select("variant", "Variant", "text", [
        "filled",
        "outlined",
        "text",
        "elevated",
        "tonal",
      ]),
      select("size", "Size", "small", ["small", "medium", "large"]),
      bool("disabled", "Disabled"),
    ],
    events: [
      {
        name: "strata-share",
        detail: "{ mode, method, url, title, text }",
        description:
          "Fired when a share completes. method is clipboard, web-share or fallback-copy.",
      },
    ],
    a11y: "Real strata-button, so hover, focus-visible, active, disabled and loading states come from Button. Success and failure are announced through a visible role=status line; tooltip maps to the native title hint.",
  },

  // ── Forms ──────────────────────────────────────────────────────────────
  {
    id: "text-field",
    name: "TextField",
    category: "Forms",
    tagName: "strata-text-field",
    description: "A labelled single-line text input with error state.",
    maturity: "stable",
    controls: [
      text("label", "Label", "Display name"),
      text("name", "Name", "displayName"),
      text("type", "Type", "text"),
      text("placeholder", "Placeholder", "Enter a value"),
      text("value", "Value"),
      text("pattern", "Pattern"),
      num("minlength", "Min length", 0),
      num("maxlength", "Max length", -1),
      text("autocomplete", "Autocomplete"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("readonly", "Readonly"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "This field is required."),
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true` with `ElementInternals`). Label is associated via for/id; native and explicit errors use aria-invalid, aria-describedby and role=alert.",
  },
  {
    id: "textarea",
    name: "Textarea",
    category: "Forms",
    tagName: "strata-textarea",
    description:
      "A form-associated multiline text input with hint, optional counter and error state.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Descripción"),
      text("name", "Name", "body"),
      text("hint", "Hint", "Se admite Markdown."),
      text("placeholder", "Placeholder", "Escribe aquí…"),
      text("value", "Value"),
      num("rows", "Rows", 3),
      select("resize", "Resize", "vertical", ["vertical", "none"]),
      num("minlength", "Min length", 0),
      num("maxlength", "Max length", -1),
      text("autocomplete", "Autocomplete"),
      bool("spellcheck", "Spellcheck", true),
      bool("counter", "Counter"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("readonly", "Readonly"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "This field is required."),
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). Label is associated via for/id; hint and errors are linked with aria-describedby; the counter is aria-live=polite; errors render with role=alert and a carbon icon. SSR value comes from the value attribute (newlines preserved).",
  },
  {
    id: "fieldset",
    name: "Fieldset",
    category: "Forms",
    tagName: "strata-fieldset",
    description:
      "Form grouping with a real <fieldset>/<legend>; disabled propagates to descendant form-associated controls.",
    maturity: "beta",
    controls: [
      text("legend", "Legend", "Procedencia"),
      text("hint", "Hint", "Dónde se originó el artículo."),
      bool("disabled", "Disabled"),
    ],
    slotHtml:
      '<strata-select name="origin" label="Región de origen" options="Andina|Litoral|Chaco" value="Andina"></strata-select>' +
      '<strata-text-field name="source" label="Fuente"></strata-text-field>',
    slots: [
      {
        name: "legend",
        description: "Legend content when the legend prop is empty.",
      },
      { name: "default", description: "Grouped controls." },
    ],
    a11y: "Real fieldset/legend gives the group an accessible name. disabled is forwarded to descendant form-associated controls via formDisabledCallback.",
  },
  {
    id: "form-row",
    name: "FormRow",
    category: "Forms",
    tagName: "strata-form-row",
    description:
      "Responsive row for 1–3 sibling controls; collapses to one column under 640px.",
    maturity: "beta",
    controls: [select("columns", "Columns", "2", ["1", "2", "3"])],
    slotHtml:
      '<strata-text-field name="first" label="Nombre"></strata-text-field>' +
      '<strata-text-field name="last" label="Apellido"></strata-text-field>',
    slots: [
      { name: "default", description: "Controls to lay out in the row." },
    ],
    a11y: "Pure layout wrapper; no semantics of its own.",
  },
  {
    id: "form-actions",
    name: "FormActions",
    category: "Forms",
    tagName: "strata-form-actions",
    description:
      "Action bar for submit/cancel; aligned to the end on desktop, stacked in DOM order on mobile.",
    maturity: "beta",
    controls: [],
    slotHtml:
      '<strata-button type="submit" variant="filled" label="Guardar"></strata-button>' +
      '<strata-button type="reset" variant="outlined" label="Restablecer"></strata-button>',
    slots: [{ name: "default", description: "Action buttons." }],
    a11y: "Pure layout wrapper; keeps a consistent action order on mobile.",
  },
  {
    id: "search-field",
    name: "SearchField",
    category: "Forms",
    tagName: "strata-search-field",
    description: "A form-associated text input specialised for search queries.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Search"),
      text("name", "Name", "q"),
      text("placeholder", "Placeholder", "Search components"),
      text("value", "Value"),
      text("pattern", "Pattern"),
      num("minlength", "Min length", 0),
      num("maxlength", "Max length", -1),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Please fill out this field."),
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). The input is named by aria-label (label/placeholder/`field.search` fallback); the decorative search icon and the clear button's icon are aria-hidden, and the clear button carries a localized aria-label (`field.clearSearch`). Validation errors render with role=alert.",
  },
  {
    id: "number-field",
    name: "NumberField",
    category: "Forms",
    tagName: "strata-number-field",
    description:
      "A form-associated numeric input with min/max/step validation.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Quantity"),
      text("name", "Name", "quantity"),
      num("value", "Value", 1),
      num("min", "Min", 0),
      num("max", "Max", 100),
      num("step", "Step", 1),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Enter a valid number."),
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). Exposes checkValidity/reportValidity and renders validation errors with role=alert.",
  },
  {
    id: "date-field",
    name: "DateField",
    category: "Forms",
    tagName: "strata-date-field",
    description:
      "A form-associated date field with a custom calendar popover, min/max constraints and localized month/weekday names.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Date"),
      text("name", "Name", "date"),
      text("value", "Value", "2026-11-21"),
      text("min", "Min"),
      text("max", "Max"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Please choose a valid date."),
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). The trigger is a button with aria-haspopup=dialog; the calendar is a keyboard-navigable grid (arrows, PageUp/PageDown, Home/End, Enter, Escape) with localized aria-labels. Supports min/max and accessible error reporting via role=alert.",
  },
  {
    id: "select",
    name: "Select",
    category: "Forms",
    tagName: "strata-select",
    description:
      "A form-associated select control; options come from the `options` property or slotted <option> elements.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Choose an option"),
      bool("hideLabel", "Hide label"),
      text("name", "Name", "choice"),
      text("value", "Value"),
      list("options", "Options", "alpha|beta|gamma"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Please select an option."),
    ],
    slotHtml:
      '<option value="a">Option A</option><option value="b">Option B</option><option value="c">Option C</option>',
    slots: [{ name: "default", description: "<option> elements." }],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). The trigger is a combobox button (aria-expanded, aria-activedescendant) controlling a listbox of options; arrows/Home/End/Enter/Space/Escape are supported and disabled options are skipped. Validation errors use aria-invalid, aria-describedby and role=alert.",
    notes:
      "`options` accepts an array of strings or { value, label, disabled } objects (JSON attribute or property); pipe/newline text works too. Slotted <option> children are mirrored when `options` is empty.",
  },
  {
    id: "checkbox",
    name: "Checkbox",
    category: "Forms",
    tagName: "strata-checkbox",
    description: "A form-associated binary choice with an accessible label.",
    maturity: "stable",
    controls: [
      text("label", "Label", "Accept terms"),
      text("name", "Name", "terms"),
      text("value", "Value", "on"),
      bool("checked", "Checked"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "This field is required."),
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). Submits `value` when checked and omits when unchecked; required validation reports via role=alert.",
  },
  {
    id: "radio",
    name: "Radio",
    category: "Forms",
    tagName: "strata-radio",
    description: "A form-associated single option inside a radio group.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Option A"),
      text("name", "Name", "demo"),
      text("value", "Value", "a"),
      bool("checked", "Checked"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Please select an option."),
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). Coordinates mutual exclusion across same-name peers and delegates FormData to parent strata-radio-group when named.",
  },
  {
    id: "radio-group",
    name: "RadioGroup",
    category: "Forms",
    tagName: "strata-radio-group",
    description: "Form-associated radio group under one fieldset legend.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Plan"),
      text("name", "Name", "plan"),
      text("value", "Value", "starter"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Please select an option."),
    ],
    slotHtml:
      '<strata-radio label="Starter" value="starter" checked></strata-radio>' +
      '<strata-radio label="Pro" value="pro"></strata-radio>' +
      '<strata-radio label="Enterprise" value="enterprise"></strata-radio>',
    slots: [{ name: "default", description: "strata-radio children." }],
    events: VALUE_EVENTS,
    a11y: "Uses a real <fieldset>/<legend> grouping and `formAssociated = true`; reports required validation via role=alert.",
  },
  {
    id: "switch",
    name: "Switch",
    category: "Forms",
    tagName: "strata-switch",
    description: "A form-associated toggle for an immediate on/off setting.",
    maturity: "stable",
    controls: [
      text("label", "Label", "Enable alerts"),
      text("name", "Name", "alerts"),
      text("value", "Value", "on"),
      bool("checked", "Checked"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Please enable this option."),
    ],
    slots: [
      {
        name: "default",
        description: "Visible label content (defaults to the label prop).",
      },
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). role=switch with aria-checked; Space/Enter toggles; the label renders visibly beside the track; reports validation errors via role=alert.",
  },
  {
    id: "slider",
    name: "Slider",
    category: "Forms",
    tagName: "strata-slider",
    description: "A form-associated continuous value selector within a range.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Volume"),
      text("name", "Name", "volume"),
      num("value", "Value", 50),
      num("min", "Min", 0),
      num("max", "Max", 100),
      num("step", "Step", 1),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Value out of range."),
    ],
    events: VALUE_EVENTS,
    a11y: "Form-associated (`formAssociated = true`). Native range input with aria-label and role=alert error feedback.",
  },
  {
    id: "file-upload",
    name: "FileUpload",
    category: "Forms",
    tagName: "strata-file-upload",
    description:
      "A form-associated file picker with drag & drop; submits File entries in FormData and emits strata-change.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Choose file"),
      text("name", "Name", "files"),
      text("accept", "Accept", "image/*"),
      bool("multiple", "Multiple"),
      bool("disabled", "Disabled"),
      bool("required", "Required"),
      bool("error", "Error"),
      text("errorMessage", "Error message", "Please select a file."),
    ],
    events: [
      {
        name: "strata-change",
        detail: "{ value: string[] }",
        description: "Fired with the selected file names.",
      },
    ],
    a11y: "Form-associated (`formAssociated = true`). Native file input inside a label; selected names are listed for review and errors report via role=alert.",
  },

  // ── Navigation ─────────────────────────────────────────────────────────
  {
    id: "sticky",
    name: "Sticky",
    category: "Extras",
    tagName: "strata-sticky",
    description:
      "Keeps a slotted element attached to a viewport edge while its containing section scrolls.",
    maturity: "beta",
    controls: [
      select("position", "Position", "top", ["top", "bottom"]),
      num("offset", "Viewport offset (px)", 0),
      num("start", "Start after (px)", 0),
      num("minWidth", "Minimum viewport width (px)", 0),
      bool("showOnUp", "Show on scroll up"),
      text("activeClass", "Active class", "is-sticky"),
      bool("animated", "Animate state", true),
    ],
    slotHtml:
      '<div style="min-height:260px;padding:16px;background:var(--strata-color-surface-subtle)">' +
      '<strata-sticky offset="12" start="80" style="display:block">' +
      '<div style="padding:14px 18px;background:var(--strata-color-surface);border:1px solid var(--strata-color-border-subtle);border-radius:8px">Sticky toolbar · scroll this preview</div>' +
      '</strata-sticky><p style="padding-top:180px">Scroll within this section to see the sticky element attach to the viewport.</p></div>',
    slots: [
      {
        name: "default",
        description: "The content to keep visible while scrolling.",
      },
    ],
    events: [
      {
        name: "strata-sticky-change",
        detail: "{ active, position }",
        description: "Fired when the sticky state becomes active or inactive.",
      },
    ],
    a11y: "Keeps slotted content in its original document order and does not change its semantics. Motion respects prefers-reduced-motion.",
    notes:
      "Uses native CSS sticky positioning within the nearest scroll container. The containing block naturally limits how long the element can remain attached; start is measured against that container scroll position.",
  },
  {
    id: "nav",
    fill: true,
    name: "Nav",
    category: "Navigation",
    tagName: "strata-nav",
    description:
      "Responsive primary navigation: desktop topbar, mobile hamburger navigation.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Primary navigation"),
      text("menuLabel", "Mobile toggle label", "Open navigation"),
    ],
    slotHtml:
      '<strata-nav-item label="Home" href="/" selected></strata-nav-item>' +
      '<strata-nav-item label="Docs" href="/docs"></strata-nav-item>' +
      '<strata-nav-item label="Components" href="/components"></strata-nav-item>',
    slots: [{ name: "default", description: "strata-nav-item children." }],
    a11y: "Named nav landmark; mobile toggle exposes aria-expanded and links retain normal tab order.",
    notes:
      "Desktop renders a topbar; at mobile widths it collapses into an accessible hamburger panel. This is not the sidebar Menu component.",
  },
  {
    id: "nav-item",
    name: "NavItem",
    category: "Navigation",
    tagName: "strata-nav-item",
    description: "A labelled navigation entry with selected state.",
    maturity: "stable",
    controls: [
      text("label", "Label", "Home"),
      text("href", "Href", "/"),
      bool("selected", "Selected"),
      bool("disabled", "Disabled"),
    ],
    a11y: "Selection is exposed via aria-current=page, not color alone.",
    notes:
      "Group entries inside strata-nav for landmark semantics and arrow-key navigation; standalone use is supported.",
  },
  {
    id: "tabs",
    fill: true,
    name: "Tabs",
    category: "Navigation",
    tagName: "strata-tabs",
    description: "Organises content into switchable panels with arrow-key nav.",
    maturity: "beta",
    controls: [num("activeTab", "Active tab", 0), bool("disabled", "Disabled")],
    slotHtml:
      '<strata-tab slot="tabs" panel-id="p1">Overview</strata-tab>' +
      '<strata-tab slot="tabs" panel-id="p2">Details</strata-tab>' +
      '<strata-tab slot="tabs" panel-id="p3">History</strata-tab>' +
      '<strata-tab-panel slot="panels" panel-id="p1">Overview panel content.</strata-tab-panel>' +
      '<strata-tab-panel slot="panels" panel-id="p2">Details panel content.</strata-tab-panel>' +
      '<strata-tab-panel slot="panels" panel-id="p3">History panel content.</strata-tab-panel>',
    slots: [
      { name: "tabs", description: "strata-tab children." },
      { name: "panels", description: "strata-tab-panel children." },
    ],
    events: [
      {
        name: "strata-tab-change",
        detail: "{ activeTab, previousTab }",
        description: "Fired when the active tab changes.",
      },
    ],
    a11y: "role=tablist/tab/tabpanel with roving tabindex; arrows, Home and End move between tabs.",
  },
  {
    id: "tab",
    name: "Tab",
    category: "Navigation",
    tagName: "strata-tab",
    description: "A single tab inside a tabs container.",
    maturity: "beta",
    controls: [
      text("panelId", "Panel id", "panel-1"),
      bool("active", "Active"),
      bool("disabled", "Disabled"),
    ],
    slotContent: "Tab label",
    notes: "Managed by strata-tabs; standalone use is not supported.",
  },
  {
    id: "breadcrumb",
    name: "Breadcrumb",
    category: "Navigation",
    tagName: "strata-breadcrumb",
    description:
      "Shows the path to the current location; supports links and marks the last item.",
    maturity: "beta",
    controls: [
      list(
        "items",
        "Items (JSON or pipe)",
        '[{"label":"Home","href":"/"},{"label":"Docs","href":"/docs"},{"label":"Components"}]',
      ),
      text("label", "Label", "Breadcrumb"),
    ],
    a11y: "nav landmark; last item carries aria-current=page.",
    notes:
      'items accepts pipe-separated labels ("Inicio|Wiki") or a JSON array of {"label","href"} objects. The final item is always the current page — rendered as text with aria-current="page", never a link — and separators are presentational only.',
  },
  {
    id: "menu",
    name: "Menu",
    category: "Navigation",
    tagName: "strata-menu",
    description:
      "A vertical sidebar navigation list for contextual pages and sections.",
    maturity: "beta",
    controls: [
      bool("open", "Open", true),
      text("label", "Label", "Sidebar navigation"),
      select("variant", "Variant", "default", ["default", "plain"]),
    ],
    slotHtml:
      '<strata-menu-item label="Profile" href="/profile"></strata-menu-item>' +
      '<strata-menu-item label="Settings" href="/settings" selected></strata-menu-item>' +
      '<strata-menu-item label="Sign out" icon="carbon:logout"></strata-menu-item>',
    slots: [{ name: "default", description: "strata-menu-item children." }],
    a11y: "Named navigation landmark with standard link/button tab order; not an ARIA command menu.",
    notes:
      'Use Menu for sidebar navigation. Use Nav/NavItem for the primary responsive topbar. variant="plain" removes the card surface (background, border, radius, padding) so the menu integrates into a parent surface such as strata-drawer or the strata-app-shell sidebar; variant="default" keeps the standalone card and remains the default.',
  },
  {
    id: "menu-item",
    name: "MenuItem",
    category: "Navigation",
    tagName: "strata-menu-item",
    description: "A single actionable entry inside a menu.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Settings"),
      text("icon", "Icon", "carbon:settings"),
      text("href", "Href", "/settings"),
      bool("selected", "Selected"),
      bool("disabled", "Disabled"),
    ],
    notes: "Used inside strata-menu; emits no events of its own yet.",
  },

  // ── Feedback ───────────────────────────────────────────────────────────
  {
    id: "alert",
    fill: true,
    name: "Alert",
    category: "Feedback",
    tagName: "strata-alert",
    description:
      "A semantic feedback message with inline and transient notification modes.",
    maturity: "stable",
    controls: [
      select("tone", "Tone", "info", [
        "neutral",
        "info",
        "error",
        "warning",
        "success",
      ]),
      select("mode", "Mode", "inline", ["inline", "snackbar"]),
      bool("open", "Open", true),
      text("message", "Message", "Changes saved successfully."),
      bool("closable", "Closable"),
      num("duration", "Duration (ms)", 3000),
      select("placement", "Placement", "bottom-center", [
        "top-start",
        "top-center",
        "top-end",
        "bottom-start",
        "bottom-center",
        "bottom-end",
      ]),
    ],
    events: [
      {
        name: "strata-dismiss",
        detail: '{ reason: "manual" | "timeout" }',
        description:
          "Fired when dismissed by the close button or snackbar timer.",
      },
    ],
    a11y: "Status tone is paired with a distinct icon and the shared semantic palette (foreground, tinted background, border and accent filete). Error messages announce assertively; the optional close button is accessible.",
    notes:
      "Inline mode stays in document flow for persistent messages; snackbar mode is a transient, fixed-position notification relative to the viewport with six placements, auto-dismiss after duration (default 3000 ms; 0 disables the timer) and manual close via closable — try it in the Interactive Snackbar section below the preview. Use neutral for information that carries no status semantics; info/success/warning/error map to the centralized status tokens shared with MessageBar, Badge and NotificationItem (persistent ribbons and feed items, not transient toasts).",
  },
  {
    id: "badge",
    name: "Badge",
    category: "Feedback",
    tagName: "strata-badge",
    description:
      "A compact label for status or taxonomy, also used as an interactive filter chip, link, or removable item.",
    maturity: "stable",
    controls: [
      select("tone", "Tone", "neutral", [
        "neutral",
        "error",
        "warning",
        "success",
        "info",
      ]),
      select("hue", "Category hue", "neutral", [
        "neutral",
        "auto",
        "red",
        "orange",
        "yellow",
        "green",
        "blue",
        "indigo",
        "violet",
      ]),
      text("label", "Label", "In review"),
      text("href", "Href"),
      bool("removable", "Removable"),
      bool("interactive", "Interactive"),
      bool("pressed", "Pressed"),
      bool("disabled", "Disabled"),
    ],
    events: [
      {
        name: "strata-remove",
        description: "Fired when the remove button is clicked.",
      },
    ],
    a11y: "Status tones include a distinct icon alongside text; taxonomy hues always retain the text label. Use tone for state and hue for category — the two channels are mutually exclusive on one badge.",
    notes:
      "Every badge is a horizontal capsule (border-radius: 9999px — straight sides, semicircular ends). Two visual families stay deliberately distinct: semantic tones (error/warning/success/info) render as solid status chips — the status*Solid fill with its contrast-paired status*OnSolid ink — while hue (auto/red/orange/yellow/green/blue/indigo/violet) renders as tinted taxonomy chips via --strata-tag-* ink/tint, always discrete and editorial. tone=neutral keeps the paper-like surface-raised chip with a border-subtle hairline. tone and hue are mutually exclusive: when tone is set the hue resolves to neutral so status and taxonomy never express the same meaning twice. Interactive pressed is a selected state inside each channel (solid tones keep the fill and draw the on-solid edge; neutral/hue channels use tint + accent), never a primary button. Wrap badge groups in `.strata-badge-group` (shipped in styles.css) so wrapped rows keep a constant flex-gap rhythm — never line-height.",
  },
  {
    id: "empty-state",
    name: "EmptyState",
    category: "Feedback",
    tagName: "strata-empty-state",
    description:
      "Empty-state placeholder: optional Carbon icon, title, description and actions. Slot-based, so server-rendered text stays readable before JS loads.",
    maturity: "beta",
    controls: [
      text("title", "Title", "No hay artículos todavía"),
      text("icon", "Icon", "carbon:document"),
      select("variant", "Variant", "default", ["default", "compact"]),
    ],
    slotHtml:
      "<p>Aún no hay contenido en esta sección. Crea el primer artículo para empezar.</p>" +
      ' <strata-button slot="actions" variant="filled" label="Crear artículo"></strata-button>',
    slots: [
      {
        name: "icon",
        description: "Icon override; prefer the carbon:* icon prop.",
      },
      {
        name: "title",
        description: "Title content when the title prop is empty.",
      },
      { name: "default", description: "Description text." },
      { name: "actions", description: "Action buttons." },
    ],
    a11y: "Plain content with a real heading; no live region. The icon is decorative (aria-hidden) and invalid non-carbon icon names render nothing.",
  },
  {
    id: "progress",
    name: "Progress",
    category: "Feedback",
    tagName: "strata-progress",
    description: "Determinate progress along a 0–100 scale.",
    maturity: "stable",
    controls: [num("value", "Value", 65), text("label", "Label", "Progress")],
    a11y: "role=progressbar with aria-valuemin/max/now and a label.",
  },
  {
    id: "skeleton",
    name: "Skeleton",
    category: "Feedback",
    tagName: "strata-skeleton",
    description: "A placeholder shape shown while content loads.",
    maturity: "stable",
    controls: [
      text("width", "Width", "60%"),
      text("height", "Height", "var(--strata-space-4)"),
      select("variant", "Variant", "rectangular", [
        "rectangular",
        "text",
        "circle",
      ]),
      num("lines", "Lines", 1),
    ],
    a11y: "aria-hidden; purely decorative loading affordance.",
  },
  {
    id: "spinner",
    name: "Spinner",
    category: "Feedback",
    tagName: "strata-spinner",
    description: "An indeterminate loading indicator.",
    maturity: "stable",
    controls: [text("label", "Label", "Loading")],
    a11y: "role=status with an accessible label.",
  },
  {
    id: "tooltip",
    name: "Tooltip",
    category: "Feedback",
    tagName: "strata-tooltip",
    description:
      "Compact capsule hint on hover or focus; flips sides and stays inside the viewport.",
    maturity: "beta",
    controls: [
      text("text", "Text", "Helpful hint"),
      select("position", "Position", "top", ["top", "bottom", "left", "right"]),
      select("align", "Align", "center", ["start", "center", "end"]),
      num("delay", "Show delay (ms)", 150),
    ],
    slotContent: "Hover target",
    slots: [{ name: "default", description: "The trigger element." }],
    notes:
      "The bubble renders in a body-level floating layer, so overflow, transform and contain ancestors cannot clip it; it flips to the opposite side when the preferred one lacks room and clamps to the viewport. Capsule geometry (9999px), dark overlay surface with light foreground, max-width 16rem, pointer-events none, brief opacity/translate transition disabled under prefers-reduced-motion. Show delay is configurable via the delay property; Escape hides an open tooltip without reaching overlays beneath.",
    a11y: "role=tooltip shown on hover/focus-within; aria-hidden toggles with visibility. For full AT support prefer visible text or aria-describedby on the trigger.",
  },

  // ── Surfaces ───────────────────────────────────────────────────────────
  {
    id: "surface",
    fill: true,
    name: "Surface",
    category: "Surfaces",
    tagName: "strata-surface",
    description:
      "A structural surface primitive with semantic background roles: default, muted and ink.",
    maturity: "stable",
    controls: [
      select("variant", "Variant", "default", ["default", "muted", "ink"]),
      bool("outlined", "Outlined"),
    ],
    slotHtml:
      '<h3 style="margin:0 0 8px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Guía de estilo editorial</h3>' +
      '<p style="margin:0 0 12px;font:var(--strata-type-body-medium) var(--strata-font-sans)">Las superficies resuelven la jerarquía por tono antes que por borde.</p>' +
      '<strata-badge tone="info">Borrador</strata-badge> ' +
      '<a href="#" style="color:var(--strata-color-accent-link)">Leer más</a>',
    notes:
      'Surface is the structural background primitive, not a card or a floating layer. variant=default resolves surface-raised, muted resolves surface-subtle for quieter wells, and ink is the always-dark surface: it uses the monochrome black primitive and manages a data-theme="dark" context on the host, so every slotted descendant (text, links, badges, alerts, inputs) automatically resolves dark-theme tokens — an explicit data-theme on a descendant still wins. outlined adds the shared border-subtle hairline. There is no primary/brand role: the accent ink is reserved for links, focus and selection, and floating containers own their elevation via Modal, Drawer and Popover. For media-rich containers use Card.',
  },
  {
    id: "card",
    name: "Card",
    category: "Surfaces",
    tagName: "strata-card",
    description:
      "Superficie composable para contenido heterogéneo: header, media, cuerpo, pie y acciones, todas opcionales.",
    maturity: "beta",
    controlAllowlist: ["variant", "size", "orientation", "mediaRatio", "url"],
    controls: [
      select("variant", "Apariencia", "outlined", [
        "outlined",
        "subtle",
        "elevated",
        "plain",
        "accent",
      ]),
      select("size", "Tamaño", "regular", [
        "compact",
        "regular",
        "comfortable",
      ]),
      select("orientation", "Orientación", "vertical", [
        "vertical",
        "horizontal",
        "horizontal-reverse",
        "media-bottom",
      ]),
      select("mediaRatio", "Relación de imagen", "auto", [
        "auto",
        "21/9",
        "16/9",
        "3/2",
        "4/3",
        "1/1",
        "4/5",
        "3/4",
      ]),
      text("url", "Url (enlace de toda la tarjeta)", ""),
    ],
    slotHtml:
      '<img slot="media" src="https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHgxMDYxNDMyLWltYWdlLWt3eXJjbnBnLmpwZw.jpg" alt="Facturas y documentos contables sobre un escritorio" loading="lazy" decoding="async" />' +
      '<div slot="header">' +
      '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Regularización de transacciones sin movimiento asociado</h3>' +
      '<p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Contabilidad · 14 Nov 2026</p>' +
      '<strata-badge tone="neutral">Finanzas</strata-badge>' +
      "</div>" +
      '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">Procedimiento para identificar, documentar y regularizar transacciones contables que no presentan movimiento asociado en el libro mayor.</div>' +
      '<div slot="footer" style="display:flex;align-items:center;gap:var(--strata-space-1);color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-mono)">' +
      "<span>Autor: Ana Ríos</span>" +
      '<span style="margin:0 var(--strata-space-1)">·</span>' +
      "<span>5 min read</span>" +
      "</div>" +
      '<div slot="actions" style="display:flex;gap:var(--strata-space-2)">' +
      '<strata-button variant="outlined" size="small" label="Leer"></strata-button>' +
      '<strata-button variant="filled" size="small" label="Guardar"></strata-button>' +
      "</div>",
    a11y: "La tarjeta es un contenedor semántico (sección, o enlace cuando se define `url`). Nunca impone interactividad: las regiones son opcionales y las acciones van en su propio slot como botones nativos. La región `media` solo se renderiza cuando recibe contenido; una imagen que falla muestra un fallback controlado, nunca un hueco reservado. Las imágenes de media aceptan texto alternativo; el orden de lectura sigue el flujo del DOM.",
    notes:
      "Componente de superficie compuesto por regiones opcionales proyectadas mediante slots nativos (`media`, `header`, cuerpo por defecto, `footer`, `actions`). Sin contenido en `media` no se renderiza ningún contenedor de imagen: ni altura, ni proporción, ni placeholder. Las variantes (`outlined`, `subtle`, `elevated`, `plain`, `accent`), tamaños (`compact`, `regular`, `comfortable`) y orientaciones (`vertical`, `horizontal`, `horizontal-reverse`, `media-bottom`) se controlan por atributo. `media-ratio` fija la proporción del marco de imagen (`cover`); `auto` conserva la proporción intrínseca. Las orientaciones horizontales colapsan a vertical mediante container query cuando el contenedor es estrecho. `url` convierte toda la tarjeta en un enlace; las acciones independientes siguen siendo botones. Se consumen tokens semánticos STRATA (superficies, bordes, radios, espaciado, profundidad).",
  },
  {
    id: "modal",
    name: "Modal",
    category: "Surfaces",
    tagName: "strata-modal",
    description:
      "A focused, centered dialog with a restrained overlay and clear content hierarchy.",
    maturity: "beta",
    controls: [
      bool("open", "Open", false),
      text("title", "Title", "Modal title"),
      select("size", "Size", "medium", ["small", "medium", "large"]),
      bool("closeOnOverlay", "Close on overlay"),
      bool("closeOnEscape", "Close on escape"),
      bool("showClose", "Show close", true),
      bool("preventScroll", "Prevent scroll"),
    ],
    slotHtml:
      "<p>Modal body content.</p>" +
      ' <strata-button slot="actions" variant="filled" label="Action"></strata-button>',
    slots: [
      { name: "header", description: "Replaces the generated title header." },
      { name: "default", description: "Body content." },
      { name: "actions", description: "Footer actions." },
    ],
    events: [
      {
        name: "strata-modal-open",
        description: "Fired after the modal opens.",
      },
      {
        name: "strata-modal-before-close",
        detail: "cancelable",
        description: "Fired before closing; preventDefault cancels.",
      },
      {
        name: "strata-modal-close",
        description: "Fired after the modal closes.",
      },
    ],
    a11y: "role=dialog aria-modal; scroll lock, focus trap and Escape handling via the shared overlay stack (topmost surface wins); focus restored on close.",
    notes:
      "Modal owns the backdrop, scroll lock and focus management through the same overlay utilities as strata-drawer; the exit animation settles on animationend (computed-duration fallback), never a fixed delay. Use Drawer for edge-aligned panels.",
  },
  {
    id: "drawer",
    name: "Drawer",
    category: "Surfaces",
    tagName: "strata-drawer",
    description: "A side panel that slides in from the edge.",
    maturity: "beta",
    controls: [
      bool("open", "Open", false),
      text("title", "Title", "Drawer"),
      select("position", "Position", "right", ["left", "right"]),
      bool("overlay", "Backdrop overlay", true),
      bool("closeOnOverlay", "Close on backdrop", true),
      bool("escClose", "Close on Escape", true),
    ],
    slotContent:
      "Drawer body content. Any element inside with data-drawer-close closes the drawer.",
    a11y: "Dialog landmark with a labelled title; modal semantics when backdrop is enabled. Escape and backdrop dismissal are configurable. Focus is moved into the panel, trapped while open, and restored only after the exit transition ends. Reduced-motion preferences are respected.",
    notes:
      'Inspired by UIkit Off-canvas: edge-aligned slide-in panel, optional page-dimming backdrop, left/right placement and configurable dismissal. STRATA keeps its own token-based editorial surface and restrained motion; no framework dependency is introduced. Panel and backdrop share the --strata-motion-slow duration and settle via transitionend. All close paths (Escape, backdrop, close button, data-drawer-close, programmatic open=false) go through one requestClose(reason) flow; lifecycle events: drawer-before-show/show/shown and drawer-before-hide/hide/hidden (drawer-open/drawer-close kept as aliases, close events carry detail.reason). For integrated navigation, place strata-menu variant="plain" in the default slot: the panel provides the surface and padding, the menu provides the landmark.',
  },
  {
    id: "message-bar",
    name: "MessageBar",
    category: "Surfaces",
    tagName: "strata-message-bar",
    description:
      "A colored message ribbon that can slide in from the top or bottom edge.",
    maturity: "beta",
    controls: [
      bool("open", "Open", false),
      text("title", "Title", "Service notice"),
      text("message", "Message", "Scheduled maintenance will begin shortly."),
      select("position", "Position", "top", ["top", "bottom"]),
      select("tone", "Tone", "info", [
        "neutral",
        "info",
        "success",
        "warning",
        "error",
      ]),
      bool("dismissible", "Dismissible", true),
      text("actionLabel", "Action label", "Learn more"),
      text("actionHref", "Action URL", "/"),
    ],
    slotContent: "Additional message content.",
    a11y: "Non-modal status or alert region with polite/assertive live announcements by tone. Each tone pairs the shared semantic palette and iconography with Alert, Badge and NotificationItem — severity is never carried by color alone. Dismiss control has an accessible label; no focus trap or page scroll lock. Reduced motion is respected.",
    notes:
      "A full-width message ribbon, not a dialog or sheet. Position it at the top or bottom, choose a semantic tone, add a short title/message and optional action. The colored leading rail, tone icon and tinted surface resolve the same --strata-feedback-* roles as Alert in both light and dark themes — compare tones side by side with the Alert preview.",
  },
  {
    id: "popover",
    name: "Popover",
    category: "Surfaces",
    tagName: "strata-popover",
    description:
      "A floating panel anchored to its trigger; opens by click or hover and closes on outside interaction.",
    maturity: "experimental",
    controls: [
      bool("open", "Open", false),
      text("label", "Label", ""),
      select("trigger", "Trigger", "click", ["click", "hover"]),
      text("triggerLabel", "Trigger label", "Open popover"),
      bool("closeOnOutside", "Close on outside", true),
      bool("closable", "Closable", false),
    ],
    slotContent: "Popover content.",
    slots: [
      { name: "trigger", description: "Custom trigger element." },
      { name: "default", description: "Popover panel content." },
    ],
    a11y: "role=dialog with aria-label; the default trigger exposes aria-expanded/aria-controls. Escape closes (only when it is the topmost overlay) and refocuses the trigger; focus is never trapped since the popover is non-modal. The explicit close button is opt-in via closable — dismissal stays available through Escape, outside click and the trigger toggle.",
    notes:
      'Set trigger="hover" for hover/focus opening; trigger="click" (default) toggles on click. Clicks inside the panel never close it. The panel is position:fixed and tracks the trigger on scroll/resize, flipping above and shifting horizontally when the viewport lacks room — it cannot be clipped by preview containers. The header (title + optional close button) only renders when a label is set or closable is enabled; by default the content starts directly in the panel. While open the popover joins the shared overlay stack and emits popover-close.',
  },
  {
    id: "tile",
    name: "Tile",
    category: "Extras",
    tagName: "strata-tile",
    description: "Text and metadata layered over a background image.",
    maturity: "beta",
    controlAllowlist: [
      "heading",
      "title",
      "url",
      "feature_image",
      "image_alt",
      "tag_name",
      "tag_url",
      "author_name",
      "published_at",
      "reading_time",
      "aspect_ratio",
      "monochrome",
      "align",
      "position",
    ],
    controls: [
      num("heading", "Heading level", 2),
      text("title", "Title", "Tile title"),
      text("url", "Url", "/article"),
      text(
        "feature_image",
        "Feature image",
        "https://picsum.photos/seed/strata-tile/1200/900",
      ),
      text("image_alt", "Image alt", ""),
      text("tag_name", "Tag", "Reportaje"),
      text("tag_url", "Tag URL", "/category/reportaje"),
      text("author_name", "Author", "Ana Ríos"),
      text("published_at", "Published", "12 Nov 2026"),
      text("reading_time", "Reading time", "5 min read"),
      select("aspect_ratio", "Aspect ratio", "monitor", [
        "square",
        "video",
        "monitor",
      ]),
      select("position", "Position", "center", ["top", "center", "bottom"]),
      select("align", "Align", "center", ["start", "center", "end"]),
      bool("monochrome", "Monochrome images", true),
    ],
    a11y: "Article landmark with configurable heading; title is linked only when URL is safe and non-empty. Informative images accept image-alt; empty alt marks decorative imagery. Category and metadata fields render automatically when provided; title and metadata follow Card typography; the full image scrim preserves text contrast and theme colors inherit the active design tokens.",
    notes:
      "Successor of the removed strata-overlay component: identical presentation and API under the Tile identity. Monochrome is a Strata presentation extension (default true); theme always follows the active design tokens. Full applies a dark image scrim for readable contrast. Category links render as actions; unlinked categories render as badges. Use image-alt for informative images; leave empty for decorative imagery. Opt-in Extras component: import @strata-design-system/components/extras/tile.",
  },
  {
    id: "theme-toggle",
    name: "ThemeToggle",
    category: "Extras",
    tagName: "strata-theme-toggle",
    description: "Switches between light and dark themes.",
    maturity: "stable",
    controls: [],
    events: [
      {
        name: "theme-change",
        detail: "{ theme }",
        description: "Window event with the new theme (light|dark).",
      },
    ],
    a11y: "Button with an accessible label describing the action.",
  },
  {
    id: "close-button",
    name: "CloseButton",
    category: "Surfaces",
    tagName: "strata-close-button",
    description:
      "Shared close affordance for floating surfaces. Renders an accessible button that emits a composed `strata-close` event.",
    maturity: "stable",
    controls: [text("label", "Label", "Close")],
    events: [
      {
        name: "strata-close",
        description:
          "Fired when the close button is activated; bubbles and crosses shadow boundaries.",
      },
    ],
    a11y: "Native <button type=button> named by aria-label; the decorative icon is aria-hidden.",
  },

  // ── Data & Content ─────────────────────────────────────────────────────
  {
    id: "data-table",
    name: "DataTable",
    category: "Data & Content",
    tagName: "strata-data-table",
    description:
      "Semantic table with density, striping, dividers, column options and responsive scroll/stack modes.",
    maturity: "beta",
    fill: true,
    controls: [
      list("columns", "Columns", "Artículo|Categoría|Estado|Autor|Palabras"),
      list(
        "rows",
        "Rows",
        articles
          .map((article) => {
            const author = authors.find((a) => a.id === article.authorId);
            return `${article.title}|${article.category}|${article.status}|${author?.name ?? ""}|${article.wordCount}`;
          })
          .join("\n"),
      ),
      select("size", "Size", "default", ["small", "default", "large"]),
      select("vertical_align", "Vertical align", "middle", [
        "top",
        "middle",
        "bottom",
      ]),
      select("responsive", "Responsive", "scroll", ["scroll", "stack", "auto"]),
      bool("striped", "Striped rows", false),
      bool("hover", "Row hover", true),
      bool("divider", "Row dividers", true),
      text("caption", "Caption", ""),
      list("footer", "Footer rows", ""),
    ],
    a11y: 'Renders a native <table> with <caption>, scope=col headers and an optional <tfoot>; mark numeric columns with {"numeric":true} for mono/tabular figures. Column JSON also supports align, width (sanitized CSS length), truncate (ellipsis + title tooltip) and nowrap. In responsive="stack"/"auto" narrow layouts each cell shows its column label via data-label; thead stays in the accessibility tree (visually hidden, not display:none). Slotted SSR tables need data-label on each <td> for stacked labels.',
    notes:
      "Columns/rows/footer accept JSON or pipe/newline-delimited strings; caption renders a real <caption>. Server-rendered <table> children are slotted instead and win when present (SSR support), styled by the light-DOM DataTable.css; variant attributes style both paths. responsive=scroll keeps horizontal scrolling (default); stack collapses rows into labelled cards below 40rem viewport; auto uses container queries on the table width and falls back to scroll. Rich cell content (links, badges, avatars, actions) goes through slotted markup — prop cells are plain text.",
  },
  {
    id: "description-list",
    fill: true,
    name: "DescriptionList",
    category: "Data & Content",
    tagName: "strata-description-list",
    description:
      'Entity ficha: native <dl>/<dt>/<dd> key-value rows from server-rendered light DOM. orientation="horizontal" (default) puts the term left and the value right — two columns once the container reaches 30rem, stacked below that; orientation="vertical" always stacks term above value and never promotes to columns. Orientation is explicit; the 30rem collapse is automatic responsiveness — the two are independent. divider adds hairlines between records. Empty values show an accessible em dash announced as "Sin valor" (override via --strata-description-list-empty-text).',
    maturity: "beta",
    controls: [
      text("label", "Label", "Ficha del artículo"),
      select("orientation", "Orientation", "horizontal", [
        "horizontal",
        "vertical",
      ]),
      bool("divider", "Dividers"),
    ],
    slotHtml:
      "<div><dt>Autor</dt><dd>Ana Beltrán</dd></div>" +
      '<div><dt>Estado</dt><dd><strata-badge tone="success" label="Publicado"></strata-badge></dd></div>' +
      "<div><dt>Licencia</dt><dd></dd></div>" +
      '<div><dt>Enlace</dt><dd><a href="#/button">Ver artículo</a></dd></div>',
    slots: [
      {
        name: "default",
        description:
          "Rows as <div><dt>Term</dt><dd>Value</dd></div> (native dl semantics).",
      },
    ],
    a11y: "Native dl/dt/dd semantics — each term stays associated with its single value. Empty <dd> renders an em dash plus a visually-hidden label (generated content, localizable via --strata-description-list-empty-text); values wrap (overflow-wrap) and may contain links or badges.",
  },
  {
    id: "pagination",
    name: "Pagination",
    category: "Data & Content",
    tagName: "strata-pagination",
    description:
      "Numbered pagination for collections with a known page count: previous/next controls plus a windowed page list with ellipsis.",
    maturity: "beta",
    controls: [
      num("page", "Page", 6),
      num("pages", "Pages", 12),
      text("label", "Label", "Pagination"),
    ],
    events: [
      {
        name: "strata-pagination-change",
        detail: "{ page, pages }",
        description: "Fired when a page control is activated.",
      },
    ],
    a11y: "nav landmark; current page carries aria-current=page; previous/next are labelled icon buttons.",
    notes:
      "Use when the total page count is known. For server-driven cursor navigation without a total, use CursorPagination instead — they are not interchangeable. The host owns the data slice; the component only reports the requested page.",
  },
  {
    id: "list",
    fill: true,
    name: "List",
    category: "Data & Content",
    tagName: "strata-list",
    description:
      "Composable collection rows: leading, content, trailing and actions regions per item, with plain/surface/bordered surfaces, compact density, dividers and ordered numbering.",
    maturity: "stable",
    controls: [
      select("variant", "Variant", "plain", ["plain", "surface", "bordered"]),
      select("density", "Density", "comfortable", ["comfortable", "compact"]),
      num("columns", "Columns", 1),
      bool("divided", "Divided"),
      bool("ordered", "Ordered"),
      text("label", "Label", "List"),
    ],
    slotHtml:
      '<strata-list-item href="#/list-item">' +
      '<iconify-icon slot="leading" icon="carbon:document"></iconify-icon>' +
      '<span slot="title">Artículo publicado</span>' +
      '<span slot="description">Ana Beltrán · 19 dic</span>' +
      '<strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge>' +
      "</strata-list-item>" +
      '<strata-list-item title="Documento pendiente" description="Carlos Méndez · revisión"></strata-list-item>' +
      '<strata-list-item title="Borrador" description="María Fernández · sin publicar"></strata-list-item>',
    slots: [{ name: "default", description: "strata-list-item children." }],
    a11y: "role=list with labelled regions; rows render role=listitem with aria-posinset/aria-setsize; ordered lists expose visual ordinals and positions to assistive technology.",
  },
  {
    id: "list-item",
    fill: true,
    name: "ListItem",
    category: "Data & Content",
    tagName: "strata-list-item",
    description:
      "One composable list row: leading, content (title/description/meta slots or props), trailing and actions regions; href turns the content into a native link.",
    maturity: "stable",
    controls: [
      text("title", "Title", "Item title"),
      text("description", "Description", "Supporting description."),
      text("meta", "Meta", ""),
      text("href", "Href"),
      text("highlight", "Highlight", ""),
      bool("disabled", "Disabled"),
      bool("selected", "Selected"),
    ],
    slotHtml:
      '<iconify-icon slot="leading" icon="carbon:user-avatar"></iconify-icon>' +
      '<strata-badge slot="trailing" tone="info" label="Editor"></strata-badge>' +
      '<strata-icon-button slot="actions" size="small" icon="carbon:menu" label="Acciones"></strata-icon-button>',
    slots: [
      { name: "leading", description: "Icon, avatar, thumbnail or status." },
      { name: "title", description: "Primary text; overrides the title prop." },
      {
        name: "description",
        description: "Secondary text; overrides the description prop.",
      },
      { name: "meta", description: "Metadata line; overrides the meta prop." },
      { name: "trailing", description: "Badge, date, counter or chevron." },
      {
        name: "actions",
        description: "Independent actions laid out outside the row link.",
      },
      {
        name: "default",
        description: "Custom content inside the content region.",
      },
    ],
    a11y: "Renders role=listitem inside strata-list. With href the content region is a native link; actions sit outside it so controls never trigger navigation. selected exposes aria-current; disabled suppresses the link.",
  },
  {
    id: "accordion",
    fill: true,
    name: "Accordion",
    category: "Data & Content",
    tagName: "strata-accordion",
    description: "Expands and collapses grouped content.",
    maturity: "beta",
    controls: [
      bool("multiple", "Multiple"),
      select("variant", "Variant", "default", [
        "default",
        "bordered",
        "separated",
      ]),
    ],
    slotHtml:
      '<strata-accordion-item open><span slot="header">Section one</span>Content for the first section.</strata-accordion-item>' +
      '<strata-accordion-item><span slot="header">Section two</span>Content for the second section.</strata-accordion-item>' +
      '<strata-accordion-item><span slot="header">Section three</span>Content for the third section.</strata-accordion-item>',
    slots: [
      { name: "default", description: "strata-accordion-item children." },
    ],
    a11y: "Header buttons expose aria-expanded; Enter/Space toggles; single-open by default.",
  },
  {
    id: "carousel",
    name: "Carousel",
    category: "Extras",
    tagName: "strata-carousel",
    description:
      "A responsive horizontal track for browsing multiple content items. " +
      "Layout responds to container width via CSS container queries; " +
      "navigation and layout responsibilities are independent.",
    maturity: "beta",
    controls: [
      num("minItemWidth", "Min item width (px)", 220),
      select("gap", "Gap", "medium", ["0", "small", "medium", "large"], {
        desktop: 2,
      }),
      select("navigation", "Navigation", "arrows-dots", [
        "none",
        "dots",
        "arrows-dots",
      ]),
      bool("loop", "Loop"),
      bool("autoPlay", "Auto play"),
      num("interval", "Interval (ms)", 5000),
      bool("disabled", "Disabled"),
      num("initialIndex", "Initial index", 0),
      text("label", "Accessible label", "Featured content"),
    ],
    slotHtml:
      '<article style="min-height:190px;padding:20px;background:var(--strata-color-surface-subtle)"><small>01 / FIELD</small><h3>Editorial story</h3><p>A distinct item in a continuous horizontal sequence.</p></article>' +
      '<article style="min-height:190px;padding:20px;background:var(--strata-color-surface-subtle)"><small>02 / IMAGE</small><h3>Visual feature</h3><p>Browse several items without losing the next item from view.</p></article>' +
      '<article style="min-height:190px;padding:20px;background:var(--strata-color-surface-subtle)"><small>03 / BRIEF</small><h3>Short briefing</h3><p>Spacing and visible item count adapt to the container.</p></article>' +
      '<article style="min-height:190px;padding:20px;background:var(--strata-color-surface-subtle)"><small>04 / NOTES</small><h3>Field notes</h3><p>Native scrolling, snap points and keyboard navigation.</p></article>',
    slots: [
      {
        name: "default",
        description:
          "Content items (any elements); each direct child is one item.",
      },
    ],
    events: [
      {
        name: "strata-carousel-change",
        detail: "{ index, total, visible, source }",
        description: "Fired when the visible item group changes.",
      },
    ],
    a11y: "Named region with keyboard arrow navigation, focusable scroll viewport and native touch/trackpad scrolling.",
  },
  {
    id: "slideshow",
    fill: true,
    name: "Slideshow",
    category: "Extras",
    tagName: "strata-slideshow",
    description:
      "A single active editorial slide with navigation, optional transitions " +
      "and autoplay. Carousel browses several items; Slideshow presents one " +
      "visual story at a time.",
    maturity: "beta",
    controls: [
      select("aspectRatio", "Aspect ratio", "16 / 9", [
        "16 / 9",
        "4 / 3",
        "3 / 2",
        "1 / 1",
      ]),
      select("fit", "Media fit", "cover", ["cover", "contain"]),
      select("imageTreatment", "Image treatment", "monochrome", [
        "monochrome",
        "original",
      ]),
      select("alignment", "Content alignment", "bottom-left", [
        "bottom-left",
        "center",
      ]),
      select("transition", "Transition", "fade", ["none", "fade", "slide"]),
      num("duration", "Duration (ms)", 500),
      select("navigation", "Navigation", "dots", [
        "none",
        "dots",
        "arrows-dots",
      ]),
      bool("loop", "Loop", false),
      bool("autoPlay", "Auto play", false),
      num("interval", "Interval (ms)", 5000),
      bool("pauseOnHover", "Pause on hover", true),
      bool("pauseOnFocus", "Pause on focus", true),
      text("label", "Accessible label", "Featured stories"),
    ],
    slotHtml:
      '<article style="box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;text-align:left;padding:var(--strata-space-4);width:100%;height:100%;position:relative;background:linear-gradient(135deg,#e7d8cc 0%,#d9c4b0 100%)"><div class="slide-overlay"></div><small class="slide-eyebrow">01 / LANDSCAPE</small><h2 class="slide-heading" style="margin:0 0 8px 0">A wider view</h2><p class="slide-description" style="margin:0">One story takes the full stage.</p></article>' +
      '<article style="box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;text-align:left;padding:var(--strata-space-4);width:100%;height:100%;position:relative;background:linear-gradient(135deg,#d8e2dc 0%,#b8c4b8 100%)"><div class="slide-overlay"></div><small class="slide-eyebrow">02 / FOREST</small><h2 class="slide-heading" style="margin:0 0 8px 0">Into the green</h2><p class="slide-description" style="margin:0">Move between complete visual compositions.</p></article>' +
      '<article style="box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;text-align:left;padding:var(--strata-space-4);width:100%;height:100%;position:relative;background:linear-gradient(135deg,#e3d5ca 0%,#c9b7a6 100%)"><div class="slide-overlay"></div><small class="slide-eyebrow">03 / HORIZON</small><h2 class="slide-heading" style="margin:0 0 8px 0">Beyond the horizon</h2><p class="slide-description" style="margin:0">Editorial imagery with clear navigation.</p></article>',
    slots: [
      {
        name: "default",
        description: "Slides; each direct child is one complete slide.",
      },
    ],
    events: [
      {
        name: "strata-slideshow-change",
        detail: "{ index, total, source }",
        description: "Fired when the active slide changes.",
      },
    ],
    a11y: "Named slideshow region with labelled slide controls, pauseable autoplay, keyboard and touch navigation, restored slotted attributes and reduced-motion support.",
  },
  {
    id: "grille",
    fill: true,
    name: "Grille",
    category: "Extras",
    tagName: "strata-grille",
    description:
      "A responsive content grid with source-style spacing and divider tones.",
    maturity: "beta",
    controlAllowlist: ["desktop", "mobile", "gap", "color"],
    controls: [
      num("desktop", "Desktop columns", 3),
      num("mobile", "Mobile columns", 3),
      select("gap", "Gap", "large", ["small", "medium", "large"]),
      select("color", "Divider color", "soft", ["soft", "muted", "hard"]),
    ],
    slotHtml: [
      ["Alpha", "01"],
      ["Beta", "02"],
      ["Gamma", "03"],
      ["Delta", "04"],
      ["Epsilon", "05"],
      ["Zeta", "06"],
    ]
      .map(
        ([name, index]) =>
          '<article style="box-sizing:border-box;min-height:176px;padding:24px 18px;display:flex;flex-direction:column;justify-content:space-between"><small style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">' +
          index +
          ' / FIELD</small><div><strong style="font:var(--strata-type-headline-small) var(--strata-font-serif)">' +
          name +
          '</strong><p style="margin:8px 0 0;max-width:24ch;line-height:1.5">A distinct content cell for an editorial composition.</p></div></article>',
      )
      .join(""),
    slots: [
      {
        name: "default",
        description:
          "Any direct HTML element; each assigned element is a grid cell.",
      },
    ],
  },
  {
    id: "avatar",
    name: "Avatar",
    category: "Data & Content",
    tagName: "strata-avatar",
    description:
      "Represents a user with an automatically resolved avatar. Displays a photograph when a valid image source is provided, otherwise generates initials from the user's label.",
    maturity: "stable",
    controls: [
      select("variant", "Variant", "auto", ["auto", "initials", "photo"]),
      select("size", "Size", "medium", ["small", "medium", "large"]),
      text("label", "Label", "Ana Beltrán"),
      text("initials", "Initials override", ""),
      text("src", "Photo URL", ""),
      text("alt", "Alt", "Ana Beltrán"),
    ],
    a11y: 'role=img with aria-label (alt, or label) when the person is identified; the inner photo carries alt="" so the name is announced once, and the initials are visual text inside the labelled box. Unnamed avatars render role=presentation with the placeholder glyph hidden from assistive technology.',
    notes:
      "Variant auto (default) resolves the representation automatically: photo when src loads, initials derived from label (first + last name, max two characters, uppercased) when src is absent or fails. The initials property overrides the derivation. Variants initials and photo remain available as explicit overrides. There is no tone property by design: STRATA reserves the accent ink for links, focus and selection (DESIGN-LAWS), so avatars stay monotone.",
  },
  {
    id: "divider",
    name: "Divider",
    category: "Data & Content",
    tagName: "strata-divider",
    description: "A horizontal rule separating content.",
    maturity: "stable",
    controls: [
      select("variant", "Variant", "solid", ["solid", "double", "dashed"]),
    ],
    a11y: "Renders a native <hr> with role=separator. The distinction between solid, double and dashed is visual structure, not meaning.",
  },
  {
    id: "logo",
    name: "Logo",
    category: "Extras",
    tagName: "strata-logo",
    description: "The STRATA brand mark.",
    maturity: "stable",
    controls: [],
  },
  {
    id: "prose",
    fill: true,
    name: "Prose",
    category: "Data & Content",
    tagName: "strata-prose",
    description:
      "Reading wrapper for long-form content. Headings within the prose automatically receive permalink anchors (linked to their section). Requires @strata-design-system/prose/prose.css.",
    maturity: "beta",
    controls: [],
    slotHtml: `<h1>On the architecture of quiet interfaces</h1>
<p class="hatnote">An editorial note on restraint, measure and the filete.</p>
<p>Typography is the voice of an interface. When a page is meant to be read rather than operated, the first decision is not which components to use but how much noise to remove. STRATA answers that question the way a well-set page of LaTeX does: a single serif voice for the text, a modest scale for headings, hairline rules instead of shadows, and a measure narrow enough that the eye never loses the line.</p>
<h2>Measure and rhythm</h2>
<p>A line of text should carry about sixty-five to seventy-five characters. Beyond that, the eye must travel too far to return; below that, the text breaks into choppy fragments. The prose layer enforces this with a <code>ch</code>-based measure, so the column breathes at any font size.</p>
<blockquote><p>Simplicity is not the absence of detail; it is the presence of only the detail that matters.</p></blockquote>
<p>Press <kbd>Ctrl</kbd>+<kbd>K</kbd> to search. A footnote marker looks like this.<sup class="footnote-ref"><a href="#fn1" id="fnref1">1</a></sup></p>
<div class="footnotes"><ol><li id="fn1">See <em>Design Laws</em>, §3, for the measure contract.</li></ol></div>`,
    notes:
      "Import '@strata-design-system/prose/prose.css' in the host page. Headings inside the prose receive permalink anchors automatically (levels and label are configurable).",
  },

  // ── Editorial ──────────────────────────────────────────────────────────
  {
    id: "meta",
    name: "Meta",
    category: "Editorial",
    tagName: "strata-meta",
    description:
      "Metadata line (date, category, author) with slanted filete separators.",
    maturity: "beta",
    controls: [
      list(
        "items",
        "Items (JSON or pipe)",
        `${demoArticle.updatedAt}|${demoArticle.category}|${demoAuthor.name}|${demoArticle.readingMinutes} min`,
      ),
      text("label", "Label", "Article metadata"),
    ],
  },
  {
    id: "section-header",
    fill: true,
    name: "SectionHeader",
    category: "Editorial",
    tagName: "strata-section-header",
    description:
      "Title with a hairline rule and an emphasised segment over the title.",
    maturity: "beta",
    controls: [
      text("heading", "Heading", "Autor"),
      text("subheading", "Subheading", "Ana Ríos"),
      num("level", "Heading level", 2),
    ],
    a11y: "Renders role=heading with aria-level matching the level prop.",
  },
  {
    id: "author-box",
    name: "AuthorBox",
    category: "Editorial",
    tagName: "strata-author-box",
    description:
      "Contributor card: avatar, name, role line, bio and links slot.",
    maturity: "beta",
    controls: [
      text("name", "Name", demoAuthor.name),
      text("avatar", "Avatar label", demoAuthor.initials),
      text("eyebrow", "Eyebrow", "Autora"),
      text(
        "meta",
        "Meta",
        `Editora|Desde 2021|${demoAuthor.articleCount} artículos`,
      ),
      text("description", "Description", demoAuthor.bio),
      text("href", "Href", `/autores/${demoAuthor.id}`),
    ],
    slotHtml: `<strata-share slot="links" mode="link" url="https://example.org/autores/${demoAuthor.id}" tooltip="Copiar enlace del perfil"></strata-share>`,
    slots: [
      {
        name: "links",
        description: "Profile links or a link-mode Share action.",
      },
    ],
  },
  {
    id: "comment",
    name: "Comment",
    category: "Editorial",
    tagName: "strata-comment",
    description:
      "A comment or talk-page message with role and moderation-status badges, permalink, reply action and nested replies.",
    maturity: "beta",
    controls: [
      text("author", "Author", demoComment.author.name),
      text("avatar", "Avatar", demoComment.author.initials),
      text("date", "Date", demoComment.date),
      text("dateTime", "Datetime", "2026-12-09T10:00:00.000Z"),
      text("role", "Role", "Moderador"),
      select("status", "Status", "", [
        "",
        "published",
        "pending",
        "edited",
        "deleted",
      ]),
      text("href", "Permalink", "#c1"),
      text("replyLabel", "Reply label", "Responder"),
      bool("replyable", "Replyable", true),
    ],
    slotHtml:
      `<p>${demoComment.body}</p>` +
      `<strata-comment slot="replies" author="${authors[0].name}" date="hace 1 h" role-label="Autora"><p>La referencia quedó vinculada a su fuente y a la revisión correspondiente.</p></strata-comment>`,
    slots: [
      { name: "default", description: "Comment body (prose HTML)." },
      { name: "replies", description: "Nested strata-comment children." },
    ],
    events: [
      {
        name: "strata-reply",
        description: "Fired when the reply action is activated.",
      },
    ],
  },
  {
    id: "comment-thread",
    name: "CommentThread",
    category: "Editorial",
    tagName: "strata-comment-thread",
    description: "Titled region holding comments, with a form slot.",
    maturity: "beta",
    fill: true,
    controls: [
      text("heading", "Heading", "Discusión"),
      num("count", "Count", conversations.length),
    ],
    slotHtml:
      conversations
        .map(
          (comment) =>
            `<strata-comment author="${comment.author.name}" avatar="${comment.author.initials}" date="${comment.date}"><p>${comment.body}</p></strata-comment>`,
        )
        .join("") +
      '<div slot="form" style="display:grid;gap:10px;max-width:28rem"><strata-textarea label="Comentario" placeholder="Escribe tu comentario" rows="3"></strata-textarea><strata-button variant="filled" size="small" label="Publicar comentario" aria-label="Publicar comentario"></strata-button></div>',
    slots: [
      { name: "default", description: "strata-comment children." },
      { name: "form", description: "Comment submission form." },
    ],
  },
  {
    id: "article-header",
    fill: true,
    name: "ArticleHeader",
    category: "Editorial",
    tagName: "strata-article-header",
    description:
      "Kicker, headline, deck, byline meta, share slot and optional lead figure.",
    maturity: "beta",
    controls: [
      text("heading", "Heading", demoArticle.title),
      text("deck", "Deck", demoArticle.summary),
      text("category", "Category", demoArticle.category),
      text("author", "Author", demoAuthor.name),
      text("date", "Date", demoArticle.updatedAt),
      text(
        "meta",
        "Meta",
        `${demoAuthor.role} · ${demoArticle.readingMinutes} min de lectura`,
      ),
      text("imageAlt", "Image alt", ""),
      text("caption", "Caption", ""),
    ],
    slotHtml:
      '<strata-share slot="share" mode="link" url="https://example.org/articulo" tooltip="Copiar enlace del artículo"></strata-share>',
    slots: [{ name: "share", description: "Share actions row." }],
    a11y: "Header landmark with h1 headline and metadata list.",
  },
  {
    id: "entry",
    name: "Entry",
    category: "Editorial",
    tagName: "strata-entry",
    description:
      "Listing row for articles, search results and recent changes; categories and tags render as Badge.",
    maturity: "beta",
    controls: [
      text("heading", "Heading", demoArticle.title),
      text("href", "Href", "/articulo"),
      text("excerpt", "Excerpt", demoArticle.summary),
      text("highlight", "Search highlight", "agua"),
      text("category", "Category", demoArticle.category),
      text("author", "Author", "Ana Ríos"),
      text("date", "Date", demoArticle.updatedAt),
      list("tags", "Tags", "Agua|Valles"),
      select("layout", "Layout", "stacked", ["stacked", "inline"]),
      bool("mediaEnd", "Media end"),
    ],
    a11y: "Article element with configurable heading level.",
  },
  {
    id: "quote",
    name: "Quote",
    category: "Editorial",
    tagName: "strata-quote",
    description:
      "Block quote with left filete, or pull quote framed by double rules.",
    maturity: "beta",
    controls: [
      select("variant", "Variant", "block", ["block", "pull"]),
      text("cite", "Cite", "Ana Ríos"),
      text("source", "Source url", ""),
    ],
    slotContent: "La cartografía es una forma de memoria compartida.",
    a11y: "figure > blockquote > figcaption > cite semantics.",
  },
  {
    id: "ticker",
    fill: true,
    name: "Ticker",
    category: "Extras",
    tagName: "strata-ticker",
    description:
      "Scroll-snapping strip of short headlines; optional auto-advance.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Últimas"),
      list(
        "items",
        "Items (JSON or pipe)",
        "Nueva página: Cuenca del Pilcomayo|Actualizada: Quebrada de Humahuaca|Revisión pendiente: Lago Titicaca",
      ),
      num("interval", "Interval (ms)", 0),
    ],
  },
  {
    id: "filters",
    fill: true,
    name: "Filters",
    category: "Editorial",
    tagName: "strata-filters",
    description:
      "Composable category, search and facet filters with view and sort controls.",
    maturity: "beta",
    controls: [
      list("items", "Items (JSON or pipe)", "Historia|Ciencia|Arte|Geografía"),
      text("value", "Value", ""),
      text("allLabel", "All label", "Todos"),
      select("view", "View", "list", ["list", "grid"]),
      select("sort", "Sort", "", ["", "asc", "desc"]),
      bool("hues", "Rainbow chips", true),
      bool("hideTools", "Hide tools"),
      bool("searchable", "Search", true),
      text("searchPlaceholder", "Search placeholder", "Search"),
      list(
        "facets",
        "Facets (JSON)",
        '[{"name":"status","label":"Status","options":["Draft","Published"]}]',
      ),
      text("label", "Label", "Filter"),
    ],
    events: [
      {
        name: "strata-change",
        detail: "{ category, view, sort, search, filters }",
        description:
          "Fired when a category, search, facet or view control changes.",
      },
    ],
    a11y: "Chips are interactive Badge instances (real buttons with aria-pressed); view/sort tools are toggle buttons.",
    notes:
      'Category chips render strata-badge interactive — the same component documented under Badge, not a parallel chip system. Category tones resolve through hue="auto" (--strata-tag-* taxonomy tokens); the pressed state is Badge\'s selected treatment (tint + accent), not a primary button. Items given as JSON objects may set disabled: true to render an inert category.',
  },
  {
    id: "index-list",
    fill: true,
    name: "IndexList",
    category: "Editorial",
    tagName: "strata-index-list",
    description:
      "Grouped index of links: site map, category index, alphabetical wiki index.",
    maturity: "beta",
    controls: [
      num("columns", "Columns", 2),
      list(
        "groups",
        "Groups (JSON)",
        '[{"heading":"A","items":[{"label":"Altiplano","href":"/a"},{"label":"Andes","href":"/b"}]},{"heading":"B","items":[{"label":"Bosque seco","href":"/c"}]}]',
      ),
    ],
  },
  {
    id: "ranked-list",
    fill: true,
    name: "RankedList",
    category: "Extras",
    tagName: "strata-ranked-list",
    description: "Numbered list with tabular numerals: most read, most edited.",
    maturity: "beta",
    controls: [
      list(
        "items",
        "Items (JSON or pipe)",
        "Salar de Uyuni|Lago Titicaca|Río Pilcomayo",
      ),
      select("variant", "Variant", "ordered", ["ordered", "none"]),
      bool("divider", "Divider", true),
      bool("striped", "Striped"),
      text("label", "Label", "Ranking"),
    ],
  },
  {
    id: "gallery",
    fill: true,
    name: "Gallery",
    category: "Extras",
    tagName: "strata-gallery",
    description:
      "Responsive image/video gallery with masonry, variable-size mosaic and uniform layouts.",
    maturity: "beta",
    controls: [
      num("columns", "Columns", 3),
      select("layout", "Layout", "masonry", ["masonry", "mosaic", "uniform"]),
      bool("lightbox", "Lightbox", true),
      bool("showCounter", "Show counter", true),
      select("animation", "Lightbox animation", "slide", [
        "slide",
        "fade",
        "scale",
      ]),
      select("navigation", "Lightbox navigation", "none", [
        "none",
        "dots",
        "thumbnails",
      ]),
      bool("autoplay", "Autoplay"),
      num("autoplayInterval", "Autoplay interval (ms)", 7000),
      bool("pauseOnHover", "Pause on hover", false),
      text("label", "Label", "Gallery"),
    ],
    slotHtml:
      '<figure data-size="large"><img alt="Montañas al amanecer" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"></img><figcaption>Montañas al amanecer</figcaption></figure>' +
      '<figure data-size="tall"><img alt="Costa rocosa" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"></img><figcaption>Costa rocosa</figcaption></figure>' +
      '<figure><img alt="Bosque" src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=640"></img><figcaption>Bosque</figcaption></figure>' +
      '<figure data-size="wide"><img alt="Desierto" src="https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900"></img><figcaption>Desierto</figcaption></figure>' +
      '<figure><img alt="Lago de montaña" src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=640"></img><figcaption>Lago de montaña</figcaption></figure>',
    slots: [{ name: "default", description: "figure children." }],
    a11y: "Lightbox supports keyboard navigation, touch swipes, optional dot/thumbnail navigation, captions, and autoplay controls.",
  },
  {
    id: "sortable",
    fill: true,
    name: "Sortable",
    category: "Data & Content",
    tagName: "strata-sortable",
    description:
      "Reorder lists and grids by dragging items, with optional handles, connected groups and keyboard controls.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Reorder items"),
      bool("disabled", "Disabled"),
      text("group", "Connected group", "catalog-demo"),
      text("handle", "Handle selector", ""),
      text("dragClass", "Drag class", ""),
      text("placeholderClass", "Placeholder class", ""),
      num("threshold", "Drag threshold (px)", 5),
      num("duration", "Animation duration (ms)", 150),
      bool("animation", "Animate items", true),
    ],
    slotHtml:
      '<div style="padding:12px;border:1px solid var(--strata-color-border-subtle)">First item</div>' +
      '<div style="padding:12px;border:1px solid var(--strata-color-border-subtle)">Second item</div>' +
      '<div style="padding:12px;border:1px solid var(--strata-color-border-subtle)">Third item</div>',
    events: [
      {
        name: "strata-sort",
        detail: "{ items, order }",
        description: "Fired with the updated order after a change.",
      },
      {
        name: "strata-sort-start",
        detail: "{ item, from }",
        description: "Fired when a drag passes the movement threshold.",
      },
      {
        name: "strata-sort-stop",
        detail: "{ item, from, to }",
        description: "Fired when a drag ends.",
      },
      {
        name: "strata-sort-moved",
        detail: "{ item, order }",
        description: "Fired when an item is reordered within a list.",
      },
      {
        name: "strata-sort-added",
        detail: "{ item, from }",
        description: "Fired on the destination list after a cross-list move.",
      },
      {
        name: "strata-sort-removed",
        detail: "{ item, to }",
        description: "Fired on the source list after a cross-list move.",
      },
    ],
    a11y: "Items support keyboard ArrowUp/ArrowDown reordering. The whole item is draggable by default; set handle to restrict the drag start area. Controls and links are excluded by default. Connected lists share the same group value.",
  },
  {
    id: "page-layout",
    fill: true,
    name: "PageLayout",
    category: "Editorial",
    tagName: "strata-page-layout",
    description:
      "Editorial reading layout driven by container queries: start rail (TOC) · article · end rail (context). Empty asides collapse; compact stacks article-first, reading adds one rail, editorial shows three columns.",
    maturity: "beta",
    controls: [bool("sticky", "Sticky asides", true)],
    notes:
      "Distribution responds to the component's own width (inline-size container queries at 48rem/70rem), not the viewport — a narrow card never triggers three columns. Aside rails get subtle surfaces; the article keeps the editorial measure. `sticky` only engages in the wide editorial distribution and caps rail height with internal scroll. For finer control, slot a `strata-sticky` directly into `aside-start`: the rail then stretches to the full row height so the pinned element has room to travel (a wrapper element would become the sticky containing block instead).",
    slotHtml:
      '<strata-toc slot="aside-start" target="#pl-article" levels="2-3" heading="Contenido" numbered></strata-toc>' +
      '<article id="pl-article"><strata-prose>' +
      "<h2>Introducción</h2><p>Artículo de demostración con medida de lectura editorial. El layout responde al ancho del contenedor, no al del viewport.</p>" +
      "<h2>Desarrollo</h2><p>Segundo bloque de contenido para evaluar la composición de las tres regiones.</p>" +
      "<h2>Conclusión</h2><p>Cierre del artículo de ejemplo.</p>" +
      "</strata-prose></article>" +
      '<section slot="aside-end" class="strata-stack" aria-label="Procedencia"><strata-section-header heading="Procedencia"></strata-section-header>' +
      '<div class="strata-badge-group">' +
      '<strata-badge label="Fuente sintética A" hue="blue"></strata-badge>' +
      '<strata-badge label="Fuente sintética B" hue="green"></strata-badge>' +
      '<strata-badge label="Relación: caso" hue="violet"></strata-badge>' +
      "</div></section>",
    slots: [
      { name: "aside-start", description: "Left rail (TOC, index)." },
      { name: "default", description: "Article body." },
      { name: "aside-end", description: "Right rail (infobox, tags)." },
    ],
  },

  // ── Article Navigation ─────────────────────────────────────────────────
  {
    id: "toc",
    name: "TableOfContents",
    category: "Article Navigation",
    tagName: "strata-toc",
    description:
      "Editorial navigation with scroll-spy: built from a target's headings or a manual list, with hierarchical numbering, collapsible groups, a compact rail variant and optional reading progress.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Contents"),
      text("heading", "Heading", "Contenidos"),
      text("target", "Target selector", ""),
      select("variant", "Variant", "list", ["list", "rail"]),
      bool("numbered", "Numbered", true),
      bool("collapsible", "Collapsible"),
      bool("progress", "Progress"),
      text("levels", "Levels", "2-3"),
      num("offset", "Scroll offset", 0),
      bool("sticky", "Sticky"),
      text("expandLabel", "Expand label", "Show subsections"),
      list(
        "items",
        "Manual items (JSON)",
        JSON.stringify(
          demoArticle.sections.map((section) => ({
            label: section.heading,
            level: 2,
          })),
        ),
      ),
    ],
    a11y: "nav landmark labelled by label; current section marked with aria-current=location; collapsible groups expose aria-expanded/aria-controls; rail ticks carry aria-labels; progress is a real progressbar.",
  },
  {
    id: "reading-time",
    name: "ReadingTime",
    category: "Article Navigation",
    tagName: "strata-reading-time",
    description:
      "Estimated reading time from a target's words (skipping references) or a fixed count.",
    maturity: "beta",
    controls: [
      text("target", "Target selector", ""),
      num("words", "Words", 1450),
      num("wpm", "Words per minute", 220),
      text("label", "Label", "min de lectura"),
      text("wordsLabel", "Words label", "palabras"),
      bool("showWords", "Show words", true),
      text("exclude", "Exclude selector", ""),
    ],
  },
  {
    id: "reading-progress",
    name: "ReadingProgress",
    category: "Article Navigation",
    tagName: "strata-reading-progress",
    description:
      "Thin progress bar showing how far the reader is through the article.",
    maturity: "beta",
    controls: [
      text("target", "Target selector", ""),
      select("placement", "Placement", "inline", ["inline", "fixed"]),
      text("label", "Label", "Reading progress"),
    ],
    a11y: "role=progressbar with aria-valuenow updated on scroll.",
  },
  {
    id: "back-to-top",
    name: "BackToTop",
    category: "Article Navigation",
    tagName: "strata-back-to-top",
    description:
      "Returns to the top and moves focus there; floating after a scroll threshold, or inline.",
    maturity: "beta",
    controls: [
      select("variant", "Variant", "floating", ["floating", "inline"]),
      bool("showLabel", "Show label"),
      text("label", "Label", "Back to top"),
      num("threshold", "Threshold (px)", 400),
      text("target", "Focus target", ""),
    ],
    a11y: "After scrolling, focus moves to the target heading for keyboard users.",
  },
  {
    id: "cite",
    name: "Cite",
    category: "Article Navigation",
    tagName: "strata-cite",
    description:
      "Inline citation marker ([n], superscript or author-date), numbered by first appearance; pairs with References. Supports grouped citations, locators and an optional source preview.",
    maturity: "beta",
    controls: [
      text("ref", "Reference id", "r1"),
      text("refs", "Grouped ids (a|b)", ""),
      select("format", "Format", "numeric", [
        "numeric",
        "superscript",
        "author-date",
      ]),
      text("locator", "Locator", ""),
      bool("preview", "Preview"),
      text("label", "Label override", ""),
      text("note", "Tooltip note", "Ríos, A. (2021). Cartografía andina."),
    ],
    a11y: "Each marker is a link with an accessible reference label; grouped markers expose one link per source. Preview opens on hover and focus and closes on Escape or outside press.",
    notes:
      "Numbers are assigned globally by order of first appearance in the document. Author-date markers resolve author/year from the References entry; locators render inside the marker for numeric and author-date formats.",
  },
  {
    id: "references",
    fill: true,
    name: "References",
    category: "Article Navigation",
    tagName: "strata-references",
    description:
      "Numbered bibliography in citation order: structured entries (author, year, title, venue), lettered back-links to each citation, and reveal() deep-linking from cite markers.",
    maturity: "beta",
    controls: [
      text("heading", "Heading", "Referencias"),
      list(
        "items",
        "Items (JSON)",
        JSON.stringify(
          sources.slice(0, 2).map((source, index) => ({
            id: `r${index + 1}`,
            label: `${source.title}. ${source.reference}. ${source.status}.`,
          })),
        ),
      ),
    ],
    slots: [{ name: "default", description: "Fallback manual entries." }],
  },
  {
    id: "hatnote",
    fill: true,
    name: "Hatnote",
    category: "Article Navigation",
    tagName: "strata-hatnote",
    description: "Disambiguation / see-also line above an article.",
    maturity: "beta",
    controls: [
      text("lead", "Lead", "Para otros usos, véase"),
      list(
        "items",
        "Items (JSON)",
        '[{"label":"Pilcomayo (desambiguación)","href":"/d"},{"label":"Río Paraguay","href":"/p"}]',
      ),
      text("separator", "Separator", "·"),
    ],
  },
  {
    id: "article-nav",
    fill: true,
    name: "ArticleNav",
    category: "Article Navigation",
    tagName: "strata-article-nav",
    description: "Previous / next links at the end of an article or series.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Article navigation"),
      text("prev", "Previous", "Cuenca del Plata"),
      text("prevHref", "Previous URL", "/prev"),
      text("prevLabel", "Previous label", "Anterior"),
      text("next", "Next", "Río Bermejo"),
      text("nextHref", "Next URL", "/next"),
      text("nextLabel", "Next label", "Siguiente"),
    ],
    a11y: "nav landmark with rel=prev/next semantics.",
  },
  {
    id: "tree",
    fill: true,
    name: "Tree",
    category: "Navigation",
    tagName: "strata-tree",
    description:
      "Accessible data-driven tree with selection, expansion and full keyboard navigation.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Tree"),
      list(
        "nodes",
        "Nodes (JSON)",
        '[{"id":"cat","label":"Category","meta":"2","children":[{"id":"one","label":"First item"},{"id":"two","label":"Second item","disabled":true}]},{"id":"solo","label":"Standalone node","icon":"carbon:document"}]',
      ),
      list("selectedIds", "Selected ids (JSON)", '["one"]'),
      select("expandMode", "Expand mode", "multiple", ["multiple", "single"]),
      bool("multiple", "Multiple selection"),
      text("emptyLabel", "Empty label", "No items"),
    ],
    events: [
      {
        name: "strata-select",
        detail: "{ id, node, selected }",
        description: "Fired when a node is activated.",
      },
      {
        name: "strata-selection-change",
        detail: "{ ids }",
        description: "Fired with the full set of selected ids.",
      },
      {
        name: "strata-toggle",
        detail: "{ id, expanded }",
        description: "Fired when a parent node expands or collapses.",
      },
    ],
    a11y: "role=tree/treeitem/group with aria-level, aria-setsize, aria-posinset, aria-expanded, aria-selected and aria-disabled; roving tabindex; ArrowUp/Down/Left/Right, Home, End, Enter and Space.",
    notes:
      "Data-driven only: pass nodes as a StrataTreeNode[] or JSON. Navigation is the consumer's job — listen to strata-select and route yourself.",
  },
  {
    id: "viewer-settings",
    name: "ViewerSettings",
    category: "Extras",
    tagName: "strata-viewer-settings",
    description:
      "Disclosure panel with theme, surface, viewport and motion preferences for viewers and playgrounds.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Viewer settings"),
      select("theme", "Theme", "system", ["system", "light", "dark"]),
      select("surface", "Surface", "auto", ["auto", "light", "dark", "grid"]),
      select("viewport", "Viewport", "desktop", [
        "desktop",
        "tablet",
        "mobile",
      ]),
      select("motion", "Motion", "system", ["system", "reduced"]),
      bool("open", "Open"),
    ],
    events: [
      {
        name: "strata-change",
        detail: "{ value: { theme, surface, viewport, motion } }",
        description: "Fired when any setting changes.",
      },
    ],
    a11y: "Toggle button exposes aria-expanded/aria-controls; the panel is a labelled group of labelled selects; Escape closes and focus returns to the toggle.",
    notes:
      "Controlled component: persistence and theme resolution stay in the consumer. Used by this catalog itself (key: strata-catalog-viewer).",
  },
  // ── Layout ─────────────────────────────────────────────────────────────
  {
    id: "app-shell",
    name: "AppShell",
    category: "Navigation",
    tagName: "strata-app-shell",
    description:
      "Application shell: responsive banner, collapsible sidebar and main content; SSR-readable single column.",
    maturity: "beta",
    controls: [
      select("collapsible", "Collapsible", "auto", ["auto", "never"]),
      text("label", "Nav label"),
    ],
    slotHtml:
      '<div slot="header"><strata-page-header heading="Panel" subheading="Vista general"></strata-page-header></div>' +
      '<strata-menu slot="sidebar" variant="plain" label="Navegación del panel"><strata-menu-item href="#">Inicio</strata-menu-item><strata-menu-item href="#">Ajustes</strata-menu-item></strata-menu>' +
      "<strata-prose><p>Contenido principal de la aplicación.</p></strata-prose>",
    slots: [
      {
        name: "header",
        description: "Banner contents; the shell provides the banner landmark.",
      },
      { name: "sidebar", description: "Navigation sidebar." },
      { name: "skip", description: "Optional custom skip link." },
      { name: "default", description: "Main content." },
    ],
    a11y: "Banner/navigation/main landmarks, a keyboard-visible skip link, focus moves into the mobile navigation and returns to its toggle on close, and Escape closes the drawer. The mobile drawer is a real strata-drawer (backdrop, scroll lock, focus trap and dismissal included); wide layouts keep the integrated sidebar rail. When the sidebar slot contains a strata-menu, the menu provides the single navigation landmark and the shell renders a plain container instead of a nested nav.",
    notes:
      'Below the 56.25rem container breakpoint with collapsible=auto the sidebar slot is projected into an internal strata-drawer; at wider sizes it renders as the persistent rail. The shell mirrors the drawer\'s open state and keeps the background inert while it is open. Compose navigation as strata-menu variant="plain" + strata-menu-item inside the sidebar slot: the menu fills the drawer/rail surface without a nested card, and the shell avoids a duplicate nav landmark.',
  },
  {
    id: "page-header",
    name: "PageHeader",
    category: "Navigation",
    tagName: "strata-page-header",
    description:
      "Page title with optional breadcrumb, subheading, meta and actions slots; real h1 by default.",
    maturity: "beta",
    fill: true,
    controls: [
      text("heading", "Heading", demoArticle.title),
      text("subheading", "Subheading", demoArticle.summary),
      num("level", "Heading level", 1),
      select("size", "Hierarchy", "large", ["large", "small", "micro"]),
    ],
    slotHtml:
      `<strata-breadcrumb slot="breadcrumb" items='[{"label":"Inicio","href":"/"},{"label":"Biblioteca","href":"/biblioteca"},{"label":"Artículo"}]'></strata-breadcrumb>` +
      `<strata-meta slot="meta" items="${demoAuthor.name}|${demoAuthor.organization}|Actualizado ${demoArticle.updatedAt}"></strata-meta>` +
      '<strata-button slot="actions" variant="filled" label="Nuevo artículo" aria-label="Nuevo artículo"></strata-button>',
    slots: [
      { name: "breadcrumb", description: "Optional breadcrumb trail." },
      { name: "meta", description: "Metadata line under the title." },
      { name: "actions", description: "Primary actions, right-aligned." },
    ],
    a11y: "Renders a real h1–h6 chosen by level; breadcrumb/actions are slots so SSR markup is preserved.",
  },
  {
    id: "auth-card",
    name: "AuthCard",
    category: "Surfaces",
    tagName: "strata-auth-card",
    description:
      "Centered sign-in/access card with a real h1, description and named slots (header, content, actions, aux).",
    maturity: "beta",
    controls: [
      text("title", "Title", "Iniciar sesión"),
      text("description", "Description", "Accede a tu espacio de trabajo."),
    ],
    slotHtml:
      '<strata-button slot="actions" variant="filled" label="Continuar" aria-label="Continuar"></strata-button>',
    slots: [
      {
        name: "header",
        description: "Custom header, replaces the default title.",
      },
      { name: "content", description: "Main content (form fields, etc.)." },
      { name: "actions", description: "Primary and secondary actions." },
      { name: "aux", description: "Auxiliary links and supporting content." },
    ],
    a11y: "Real h1; reading-width column; content readable without JS.",
  },

  {
    id: "copy-field",
    name: "CopyField",
    category: "Data & Content",
    tagName: "strata-copy-field",
    description: "Read-only identifier or hash with an explicit copy action.",
    maturity: "beta",
    controls: [
      text("label", "Label", "SHA-256"),
      text("value", "Value", "a4c2…"),
      bool("disabled", "Disabled"),
    ],
    events: [
      {
        name: "strata-copy",
        detail: "{ value }",
        description: "Fired after the full value is copied.",
      },
      {
        name: "strata-copy-error",
        description: "Fired when clipboard access fails.",
      },
    ],
    a11y: "Copy button has a visible label; result is announced through a polite live region. Clipboard access begins only after user activation.",
  },
  {
    id: "timeline",
    name: "Timeline",
    category: "Data & Content",
    tagName: "strata-timeline",
    description: "Ordered, read-only history of versions and editorial events.",
    maturity: "beta",
    fill: true,
    controls: [
      text("label", "Label", "Historial"),
      list("events", "Events (JSON)", JSON.stringify(articleTimeline)),
    ],
    a11y: "Ordered list with textual event headings, dates and actors. Host supplies canonical order.",
    notes:
      "Assign the typed events array as a property; server owns history and authorization.",
  },
  {
    id: "diff",
    fill: true,
    name: "Diff",
    category: "Data & Content",
    tagName: "strata-diff",
    description:
      "Plain-text line/word comparison with hunks, context and change summary.",
    maturity: "beta",
    controls: [
      text("old", "Before", "Texto anterior"),
      text("newText", "After", "Texto actualizado"),
      select("mode", "Mode", "side-by-side", ["side-by-side", "unified"]),
      select("granularity", "Granularity", "line", ["line", "word", "none"]),
      num("context", "Context lines", 3),
    ],
    a11y: "Rows expose line numbers, +/- signs and text marks — never color alone; both sides have explicit headings.",
    notes:
      "Text only; markup is never parsed. Inputs over 5,000 lines degrade to the unmodified two-block view with a notice (ADR-0002).",
  },
  {
    id: "provenance",
    name: "Provenance",
    category: "Data & Content",
    tagName: "strata-provenance",
    description:
      "Read-only source and derivative chain for an asset or knowledge item.",
    maturity: "beta",
    fill: true,
    controls: [
      text("label", "Label", "Procedencia"),
      list("items", "Items (JSON)", JSON.stringify(provenanceItems)),
    ],
    a11y: "Ordered list; links are restricted to safe URL protocols.",
    notes:
      "Only pass authorized provenance records; assign items as a typed property.",
  },
  {
    id: "review-checklist",
    name: "ReviewChecklist",
    category: "Data & Content",
    tagName: "strata-review-checklist",
    description:
      "Displays server-authoritative review criteria and blocking states.",
    maturity: "beta",
    fill: true,
    controls: [
      text("label", "Label", "Lista de revisión"),
      list("items", "Items (JSON)", JSON.stringify(reviewChecks)),
    ],
    a11y: "Textual status labels accompany marks; read-only by design.",
    notes: "Does not approve, publish or mutate review state.",
  },

  {
    id: "annotation",
    name: "Annotation",
    category: "Editorial",
    tagName: "strata-annotation",
    description:
      "Editorial note anchored to a stable content fragment; the host owns anchoring and permissions.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Nota editorial"),
      text("author", "Author", "Equipo editorial"),
      text("date", "Date", "2026-12-09"),
      select("status", "Status", "pending", [
        "pending",
        "in-review",
        "resolved",
        "rejected",
        "dismissed",
      ]),
      text("href", "Anchor URL", "#section-2"),
    ],
    slotContent: "Verificar la atribución de esta fuente antes de publicar.",
    a11y: "Named aside with a status badge (icon + text, never color alone), optional author, date and a link to the host-provided anchor.",
    notes:
      "Status is a typed lifecycle reported by the host (pending → warning, in-review → info, resolved → success, rejected → error, dismissed → neutral); empty string hides the badge. Does not create, resolve or persist annotations; anchor IDs and access checks belong to the host.",
  },
  {
    id: "upload-queue",
    fill: true,
    name: "UploadQueue",
    category: "Forms",
    tagName: "strata-upload-queue",
    description:
      "Read-only queue presentation for host-managed upload, processing and quarantine states.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Cola de archivos"),
      list(
        "items",
        "Items (JSON)",
        '[{"id":"a1","name":"fuente.pdf","size":"2.4 MB","status":"uploading","progress":62},{"id":"a2","name":"imagen.png","status":"quarantined","message":"Pendiente de análisis"}]',
      ),
    ],
    a11y: "Semantic list with textual states and native progress elements.",
    notes:
      "Compose with strata-file-upload in the upload slot. No storage, scanner, cancellation or retry engine is included.",
  },
  {
    id: "relationship-graph",
    fill: true,
    name: "RelationshipGraph",
    category: "Data & Content",
    tagName: "strata-relationship-graph",
    description:
      "Accessible list of authorized relationships around a current entity.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Relaciones"),
      text("currentId", "Current node ID", "article-1"),
      list(
        "nodes",
        "Nodes (JSON)",
        '[{"id":"article-1","label":"Artículo principal"},{"id":"source-1","label":"Fuente primaria","kind":"Fuente","href":"/fuentes/1"},{"id":"case-1","label":"Caso relacionado","kind":"Caso"}]',
      ),
      list(
        "relationships",
        "Relationships (JSON)",
        '[{"id":"r1","from":"article-1","to":"source-1","label":"Citado por"},{"id":"r2","from":"article-1","to":"case-1","label":"Relacionado con"}]',
      ),
    ],
    a11y: "Semantic list of labelled relationships; links are server-supplied and unsafe URL schemes are rejected.",
    notes:
      "The host supplies only authorized nodes and edges. This is a navigable relationship list, not an interactive force-directed graph.",
  },

  {
    id: "facet-panel",
    fill: true,
    name: "FacetPanel",
    category: "Data & Content",
    tagName: "strata-facet-panel",
    description:
      "Server-backed filter facets with native GET form submission and selected values.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Filtrar resultados"),
      list(
        "facets",
        "Facets (JSON)",
        '[{"name":"type","label":"Tipo","options":[{"label":"Artículo","value":"article","count":12},{"label":"Fuente","value":"source","count":4}]}]',
      ),
      list("selected", "Selected (JSON)", '{"type":["article"]}'),
      text("submitLabel", "Submit label", "Aplicar filtros"),
    ],
    a11y: "Native fieldsets, legends and checkboxes; works as a regular form without JavaScript.",
    notes:
      "Facet options and counts must be authorization-filtered by the host. GET/POST and action are host-owned.",
  },
  {
    id: "search-result",
    name: "SearchResult",
    category: "Data & Content",
    tagName: "strata-search-result",
    description:
      "A focused search hit with safe title link, excerpt, metadata and plain-text highlighting.",
    maturity: "beta",
    controls: [
      text("title", "Title", "Procedimiento de revisión"),
      text("href", "URL", "/wiki/revision"),
      text(
        "excerpt",
        "Excerpt",
        "La revisión editorial verifica la procedencia.",
      ),
      text("highlight", "Highlight", "procedencia"),
      text("category", "Category", "Artículo"),
      text("metadata", "Metadata", "Actualizado · 9 dic 2026"),
    ],
    a11y: "Semantic article and heading; matched text is marked without parsing user HTML.",
    notes: "The server owns result ranking, snippets and authorization.",
  },
  {
    id: "notification-item",
    name: "NotificationItem",
    category: "Feedback",
    tagName: "strata-notification-item",
    description:
      "Read-only notification row with read state, severity, timestamp and optional destination.",
    maturity: "beta",
    controls: [
      text("title", "Title", "Una propuesta requiere revisión"),
      text("message", "Message", "Hay una nueva propuesta en tu espacio."),
      text("date", "Date", "Hace 5 minutos"),
      select("level", "Level", "info", ["info", "success", "warning", "error"]),
      bool("read", "Read"),
    ],
    a11y: "Semantic article with explicit title, message and time; unread state has a non-color marker.",
    notes:
      "Read/unread state and permissions are supplied by the host; this component does not mark notifications read or dismiss them.",
  },
  {
    id: "audit-event",
    name: "AuditEvent",
    category: "Data & Content",
    tagName: "strata-audit-event",
    description:
      "Immutable audit record with actor, action, target, timestamp and correlation identifiers.",
    maturity: "beta",
    controls: [
      text("actor", "Actor", "Ana Pérez"),
      text("action", "Action", "Actualizó"),
      text("target", "Target", "Artículo 42"),
      text("date", "Date", "9 dic 2026, 14:32"),
      text("details", "Details", "Se modificó la clasificación."),
      text("eventId", "Event ID", "evt_123"),
      text("correlationId", "Correlation ID", "corr_456"),
      select("type", "Type", "info", [
        "create",
        "update",
        "delete",
        "approve",
        "review",
        "info",
      ]),
      select("variant", "Variant", "default", [
        "default",
        "compact",
        "detailed",
      ]),
    ],
    a11y: "Semantic article with readable event description and machine identifiers.",
    notes:
      "Audit data is immutable and server-authoritative; never pass records the current viewer is not authorized to inspect.",
  },
  {
    id: "cursor-pagination",
    name: "CursorPagination",
    category: "Navigation",
    tagName: "strata-cursor-pagination",
    description:
      "Server-driven previous/next navigation using opaque cursor URLs; no total page count is assumed.",
    maturity: "beta",
    controls: [
      text("label", "Navigation label", "Pagination"),
      text("range", "Visible range", "21–40"),
      text("previousHref", "Previous URL", "/search?q=wiki&cursor=before"),
      text("nextHref", "Next URL", "/search?q=wiki&cursor=after"),
      text("previousLabel", "Previous label", "Anterior"),
      text("nextLabel", "Next label", "Siguiente"),
    ],
    a11y: "Native GET links with rel=prev/next, visible focus and a labelled navigation landmark.",
    notes:
      "Use when the host paginates with opaque server cursors and no total count is known; clear previousHref or nextHref to show one-sided navigation. For numbered pages with a known total, use Pagination instead — they are not interchangeable. The host owns opaque cursors, authorization and preservation of active filters. Unsafe URL schemes are rejected.",
  },
  {
    id: "code-block",
    fill: true,
    name: "CodeBlock",
    category: "Data & Content",
    tagName: "strata-code-block",
    description:
      "Read-only code snippet with optional filename/language label and clipboard copy.",
    maturity: "beta",
    controls: [
      text("code", "Code", "const answer = 42;"),
      text("language", "Language", "ts"),
      text("filename", "Filename", "answer.ts"),
      bool("copyable", "Copyable", true),
    ],
    a11y: "Code is rendered as inert text inside a labelled, focusable pre; copy status is announced via role=status.",
    notes:
      "Never parses markup inside code; the host owns syntax highlighting and sanitization upstream.",
  },
  {
    id: "correction",
    fill: true,
    name: "Correction",
    category: "Editorial",
    tagName: "strata-correction",
    description:
      "Editorial transparency record for published content: what was rectified, when, by whom, and optionally the before/after values and affected content.",
    maturity: "beta",
    controls: [
      text("label", "Label", ""),
      text("date", "Date", "10 dic 2026"),
      text("author", "Author", "Redacción"),
      text("href", "Affected content URL", ""),
    ],
    slotHtml: "<p>Se corrigió la fecha de publicación del artículo.</p>",
    a11y: "Named aside landmark with a visible heading, a decorative warning StatusIndicator, optional date/author metadata, labelled before/after slots and a reference link — meaning never depends on color alone.",
    notes:
      "Composition slots: default = explanation, previous/corrected = before/after values (each side optional and independently hidden), reference = affected-content markup that overrides the href convenience prop. The wrapper is an inline-size container query container: the before/after record stacks when narrow and sits side by side when wide. The host owns the editorial history — render one record per correction; nothing is stored or versioned here.",
  },
  {
    id: "stat",
    name: "Stat",
    category: "Data & Content",
    tagName: "strata-stat",
    description:
      "Single dashboard metric: large mono value, label and optional detail; optionally linked.",
    maturity: "beta",
    controls: [
      text("label", "Label", "Páginas pendientes"),
      text("value", "Value", "37"),
      text("detail", "Detail", "3 urgentes"),
      text("href", "Href", ""),
    ],
    a11y: "Value uses tabular mono figures; when linked the whole card is a single focusable anchor.",
    notes:
      "Host owns the metric semantics and data freshness; unsafe href schemes are rejected.",
  },
  {
    id: "stat-group",
    fill: true,
    name: "StatGroup",
    category: "Data & Content",
    tagName: "strata-stat-group",
    description:
      "Responsive grid container for strata-stat items with optional group heading.",
    maturity: "beta",
    controls: [
      text("label", "Aria label", "Resumen"),
      text("heading", "Heading", "Resumen editorial"),
    ],
    slotHtml:
      '<strata-stat label="Pendientes" value="37"></strata-stat><strata-stat label="Publicadas" value="1.204"></strata-stat>',
    a11y: "Group is a labelled section; the optional heading is a real h2.",
    notes: "Layout-only container; no domain logic lives here.",
  },
  {
    id: "editor-frame",
    fill: true,
    name: "EditorFrame",
    category: "Forms",
    tagName: "strata-editor-frame",
    description:
      "Chrome frame for host-owned editors: title, text status (dirty/saving) and action slot.",
    maturity: "beta",
    controls: [
      text("title", "Title", "Editar artículo"),
      bool("dirty", "Dirty", true),
      bool("saving", "Saving", false),
    ],
    slotHtml:
      '<strata-button slot="actions" variant="filled" color="primary" label="Guardar" type="button"></strata-button><p>Editor del host aquí.</p>',
    a11y: "Status is exposed as text (never color alone) inside a labelled section landmark.",
    notes:
      "Owns no persistence, authorization or save logic — the host wires everything through slots. Actions should use strata-button; a native <button> still receives the filled/primary compat style.",
  },
];

export const catalog: readonly CatalogEntry[] = catalogEntries.map((entry) => ({
  ...entry,
  profile: strataProfileForTag(entry.tagName),
}));

export const categories: readonly Category[] = CATEGORIES;

export function entryById(id: string): CatalogEntry | undefined {
  return catalog.find((entry) => entry.id === id);
}

export function entriesInCategory(category: Category): CatalogEntry[] {
  return catalog.filter((entry) => entry.category === category);
}

export function defaultsFor(
  controls: readonly PropControl[],
): Record<string, ControlValue> {
  return Object.fromEntries(
    controls.map(({ name, defaultValue }) => [name, defaultValue]),
  );
}
