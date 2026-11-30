import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

export interface StrataDescriptionItem { term:string; description:string; }
@customElement("strata-description-list")
export class StrataDescriptionList extends StrataElement {
  static styles=[strataComponentStyles,css`
    :host { display:block; min-width:0; container-type:inline-size; }
    dl { display:grid; grid-template-columns:repeat(var(--_cols,1),minmax(0,1fr)); gap:var(--strata-space-3) var(--strata-space-5); margin:0; }
    .item { display:grid; grid-template-columns:minmax(6rem,.7fr) minmax(0,1.3fr); gap:var(--strata-space-3); padding-block:var(--strata-space-2); border-bottom:1px solid var(--strata-color-border-subtle); }
    dt { color:var(--strata-color-text-secondary); font:var(--strata-type-label-medium) var(--strata-font-sans); }
    dd { min-width:0; margin:0; color:var(--strata-color-text-primary); font:var(--strata-type-reading-small) var(--strata-font-serif); overflow-wrap:anywhere; }
    :host([orientation="vertical"]) .item { grid-template-columns:1fr; gap:var(--strata-space-1); }
    :host([divided="false"]) .item { border-bottom:0; }
    @container (max-width: 36rem) { dl { grid-template-columns:1fr; } }
    @media (max-width:640px) { dl { grid-template-columns:1fr; } }
  `];
  @property() items:string|StrataDescriptionItem[]="";
  @property({type:Number}) columns=1;
  @property({type:String}) orientation:"horizontal"|"vertical"="horizontal";
  @property({type:Boolean,reflect:true}) divided=true;
  @property({type:String}) label="Details";
  private parse():StrataDescriptionItem[] {
    if(Array.isArray(this.items)) return this.items;
    try { const value=JSON.parse(this.items||"[]"); return Array.isArray(value)?value.filter((x)=>x&&typeof x.term==="string"):[]; }
    catch { return []; }
  }
  render() {
    const cols=Math.min(3,Math.max(1,Math.floor(this.columns)||1));
    return html`<dl aria-label=${this.label} style=${`--_cols:${cols}`}>
      ${this.parse().map(item=>html`<div class="item"><dt>${item.term}</dt><dd>${item.description}</dd></div>`)}
    </dl>`;
  }
}
