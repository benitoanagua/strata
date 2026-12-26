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

/**
 * Generic viewer/canvas settings control. Composes the shared Popover and
 * Select components for theme, surface, viewport and motion preferences.
 *
 * The component is controlled: set the properties and listen for
 * strata-change (detail.value is the full ViewerSettingsValue).
 * It knows nothing about routing, persistence or any specific app.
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
    return (SETTING_OPTIONS[key].includes(value)
      ? value
      : SETTING_DEFAULTS[key]) as ViewerSettingsValue[K];
  }

  private get accessibleLabel() {
    return this.label || strataTranslate(this, "control.viewerSettings");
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
    if (
      typeof value !== "string" ||
      !SETTING_OPTIONS[key].includes(value)
    ) return;
    (this as unknown as Record<SettingKey, string>)[key] = value;
    this.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { value: this.settings() },
      }),
    );
  }

  private setting(key: SettingKey, label: string, options: readonly string[]) {
    return html`
      <strata-select
        label=${label}
        .value=${this.validValue(key, this[key])}
        .options=${[...options]}
        @strata-change=${(event: Event) => this.onSetting(key, event)}
      ></strata-select>
    `;
  }

  render() {
    return html`
      <strata-popover
        .open=${this.open}
        label=${this.accessibleLabel}
        @popover-open=${this.onPopoverOpen}
        @popover-close=${this.onPopoverClose}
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
          ${this.setting(
            "theme",
            strataTranslate(this, "control.settingTheme"),
            SETTING_OPTIONS.theme,
          )}
          ${this.setting(
            "surface",
            strataTranslate(this, "control.settingSurface"),
            SETTING_OPTIONS.surface,
          )}
          ${this.setting(
            "viewport",
            strataTranslate(this, "control.settingViewport"),
            SETTING_OPTIONS.viewport,
          )}
          ${this.setting(
            "motion",
            strataTranslate(this, "control.settingMotion"),
            SETTING_OPTIONS.motion,
          )}
        </div>
      </strata-popover>
    `;
  }
}
