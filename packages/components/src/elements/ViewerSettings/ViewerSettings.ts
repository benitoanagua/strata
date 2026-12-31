import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./ViewerSettings.css?inline";
import { strataTranslate } from "../../i18n.js";
import type {
  ViewerMotionPreference,
  ViewerSettingsValue,
  ViewerSurfacePreference,
  ViewerThemePreference,
  ViewerViewportPreference,
} from "../../types/viewer-settings.js";
import "../Popover/Popover.js";
import "../Select/Select.js";

type SettingKey = keyof ViewerSettingsValue;

const SETTING_OPTIONS: Record<SettingKey, readonly string[]> = {
  theme: ["system", "light", "dark"],
  surface: ["auto", "light", "dark", "grid"],
  viewport: ["desktop", "tablet", "mobile"],
  motion: ["system", "reduced"],
};

const SETTING_DEFAULTS: ViewerSettingsValue = {
  theme: "system",
  surface: "auto",
  viewport: "desktop",
  motion: "system",
};

/** Every preference the component can render, in display order. */
const ALL_SETTINGS: SettingKey[] = ["theme", "surface", "viewport", "motion"];

/** i18n keys for each preference label and option value. */
const SETTING_LABEL_KEYS: Record<SettingKey, string> = {
  theme: "control.settingTheme",
  surface: "control.settingSurface",
  viewport: "control.settingViewport",
  motion: "control.settingMotion",
};

const OPTION_LABEL_KEYS: Record<string, string> = {
  system: "control.optionSystem",
  light: "control.optionLight",
  dark: "control.optionDark",
  auto: "control.optionAuto",
  grid: "control.optionGrid",
  desktop: "control.optionDesktop",
  tablet: "control.optionTablet",
  mobile: "control.optionMobile",
  reduced: "control.optionReduced",
};

/**
 * Generic viewer/canvas settings control. Composes the shared Popover and
 * Select components for theme, surface, viewport and motion preferences.
 *
 * The component is controlled: set the properties and listen for
 * `strata-change` (detail.value is the full ViewerSettingsValue).
 * It knows nothing about routing, persistence or any specific app.
 *
 * Which preferences render and their labels can be customized per instance
 * through the `show*` and `*Label` properties, so consumers never duplicate
 * the option/default/validation logic.
 */
@customElement("strata-viewer-settings")
export class StrataViewerSettings extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: String, reflect: true })
  theme: ViewerThemePreference = "system";
  @property({ type: String, reflect: true })
  surface: ViewerSurfacePreference = "auto";
  @property({ type: String, reflect: true })
  viewport: ViewerViewportPreference = "desktop";
  @property({ type: String, reflect: true })
  motion: ViewerMotionPreference = "system";
  /** Accessible name of the toggle button and settings panel. */
  @property({ type: String }) label = "";
  /** Whether the settings panel is open. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Whether each preference is shown. All shown by default. */
  @property({ type: Boolean, reflect: true }) showTheme = true;
  @property({ type: Boolean, reflect: true }) showSurface = true;
  @property({ type: Boolean, reflect: true }) showViewport = true;
  @property({ type: Boolean, reflect: true }) showMotion = true;
  /** Custom label for each preference; falls back to the default label. */
  @property({ type: String }) themeLabel = "";
  @property({ type: String }) surfaceLabel = "";
  @property({ type: String }) viewportLabel = "";
  @property({ type: String }) motionLabel = "";

  settings(): ViewerSettingsValue {
    // Properties can be assigned from JavaScript as well as attributes.
    // Never publish an unsupported value to consumers.
    return {
      theme: this.validValue("theme", this.theme),
      surface: this.validValue("surface", this.surface),
      viewport: this.validValue("viewport", this.viewport),
      motion: this.validValue("motion", this.motion),
    };
  }

  private validValue<K extends SettingKey>(
    key: K,
    value: string,
  ): ViewerSettingsValue[K] {
    return (
      SETTING_OPTIONS[key].includes(value) ? value : SETTING_DEFAULTS[key]
    ) as ViewerSettingsValue[K];
  }

  private get accessibleLabel() {
    return this.label || strataTranslate(this, "control.viewerSettings");
  }

  private readonly showProp: Record<SettingKey, string> = {
    theme: "showTheme",
    surface: "showSurface",
    viewport: "showViewport",
    motion: "showMotion",
  };
  private readonly labelProp: Record<SettingKey, string> = {
    theme: "themeLabel",
    surface: "surfaceLabel",
    viewport: "viewportLabel",
    motion: "motionLabel",
  };

  private isShown(key: SettingKey): boolean {
    return (this as unknown as Record<string, boolean>)[this.showProp[key]];
  }

  private labelFor(key: SettingKey): string {
    const custom = (this as unknown as Record<string, string>)[
      this.labelProp[key]
    ];
    return custom || strataTranslate(this, SETTING_LABEL_KEYS[key]);
  }

  private optionsFor(key: SettingKey) {
    return SETTING_OPTIONS[key].map((value) => ({
      value,
      label: strataTranslate(this, OPTION_LABEL_KEYS[value] ?? value),
    }));
  }

  private onPopoverOpen = () => {
    this.open = true;
  };

  private onPopoverClose = () => {
    this.open = false;
  };

  private onSetting(key: SettingKey, event: Event) {
    // Consumers receive one normalized event with the complete settings value.
    event.stopPropagation();
    const value = (event as CustomEvent<{ value: string }>).detail?.value;
    if (typeof value !== "string" || !SETTING_OPTIONS[key].includes(value))
      return;
    (this as unknown as Record<SettingKey, string>)[key] = value;
    this.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { value: this.settings() },
      }),
    );
  }

  private setting(key: SettingKey) {
    return html`
      <strata-select
        label=${this.labelFor(key)}
        .value=${this.validValue(key, this[key])}
        .options=${this.optionsFor(key)}
        @strata-change=${(event: Event) => this.onSetting(key, event)}
      ></strata-select>
    `;
  }

  render() {
    return html`
      <strata-popover
        .open=${this.open}
        label=${this.accessibleLabel}
        @strata-popover-open=${this.onPopoverOpen}
        @strata-popover-close=${this.onPopoverClose}
      >
        <button
          slot="trigger"
          type="button"
          class="vs-toggle"
          aria-haspopup="dialog"
          aria-expanded=${this.open}
        >
          <iconify-icon
            icon="carbon:settings"
            aria-hidden="true"
          ></iconify-icon>
          <span>${this.accessibleLabel}</span>
        </button>
        <div class="vs-panel" role="group" aria-label=${this.accessibleLabel}>
          ${ALL_SETTINGS.filter((key) => this.isShown(key)).map((key) =>
            this.setting(key),
          )}
        </div>
      </strata-popover>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "strata-viewer-settings": StrataViewerSettings;
  }
}
