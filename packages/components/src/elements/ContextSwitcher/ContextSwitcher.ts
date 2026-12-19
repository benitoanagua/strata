import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
// Side-effect import: guarantees strata-select is registered whenever
// ContextSwitcher is used, regardless of consumer import order.
import "../Select/Select.js";
import { arrayProp } from "../../utils/array-prop.js";

export interface StrataContextOption {
  label: string;
  value: string;
  disabled?: boolean;
}

/**
 * Specialized context picker: delegates all selection behavior (popup,
 * keyboard, form value, events) to strata-select and only mirrors the
 * committed value back into `value`.
 */
@customElement("strata-context-switcher")
export class StrataContextSwitcher extends StrataElement {
  static styles = [strataComponentStyles];

  @property({ type: String }) label = "";
  @property({ type: String }) value = "";
  @property({ type: String }) name = "context";
  @property({ attribute: false }) options: StrataContextOption[] = [];

  private changed(e: CustomEvent<{ value: string }>) {
    this.value = e.detail.value;
  }

  render() {
    const options = arrayProp<StrataContextOption>(this.options);
    return html`<strata-select
      .label=${this.label || this.t("control.select")}
      .value=${this.value}
      .name=${this.name}
      .options=${options}
      @strata-change=${this.changed}
    ></strata-select>`;
  }
}
