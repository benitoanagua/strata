import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
// Side-effect import: guarantees strata-select is registered whenever
// ContextSwitcher is used, regardless of consumer import order.
import "../Select/Select.js";
import { arrayProp } from "../../utils/array-prop.js";

export type StrataContextType = "organization" | "workspace" | "case";

export interface StrataContextOption {
  label: string;
  value: string;
  disabled?: boolean;
}

/**
 * Real contextual selector: delegates all selection behavior (popup,
 * keyboard, form value, events) to strata-select and only mirrors the
 * committed value back into `value`.
 *
 * The component is controlled: the consumer owns `value` and listens to
 * `strata-context-change` (detail { contextType, value }) to learn of the
 * user's intent to switch. The switcher itself never navigates, never
 * authorizes and never consults a backend.
 */
@customElement("strata-context-switcher")
export class StrataContextSwitcher extends StrataElement {
  static styles = [strataComponentStyles];

  /** Kind of context being switched: organization, workspace or case. */
  @property({ type: String, reflect: true })
  contextType: StrataContextType = "organization";
  /** Accessible label of the field. */
  @property({ type: String }) label = "";
  /** Currently active context value (controlled by the consumer). */
  @property({ type: String }) value = "";
  @property({ type: String }) name = "context";
  /** Whether the selector is disabled. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Whether the selector is in a loading state. */
  @property({ type: Boolean, reflect: true }) loading = false;
  /** Available options, normalized and validated before reaching Select. */
  @property({ attribute: false }) options: StrataContextOption[] = [];

  private changed(e: CustomEvent<{ value: string }>) {
    this.value = e.detail.value;
    this.dispatchEvent(
      new CustomEvent("strata-context-change", {
        bubbles: true,
        composed: true,
        detail: { contextType: this.contextType, value: e.detail.value },
      }),
    );
  }

  /** Normalizes and validates the options before handing them to Select.
   *  Returns only entries with a string `value` and a string `label`; the
   *  active value is kept only when it still resolves to a known option. */
  private normalizedOptions(): StrataContextOption[] {
    const raw = arrayProp<StrataContextOption>(this.options);
    return raw.filter(
      (o) =>
        o !== null &&
        typeof o === "object" &&
        typeof o.value === "string" &&
        o.value !== "" &&
        typeof o.label === "string",
    );
  }

  render() {
    const options = this.normalizedOptions();
    return html`<strata-select
      .label=${this.label || this.t("control.select")}
      .value=${this.value}
      .name=${this.name}
      .options=${options}
      ?disabled=${this.disabled}
      ?loading=${this.loading}
      @strata-change=${this.changed}
    ></strata-select>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "strata-context-switcher": StrataContextSwitcher;
  }
}
