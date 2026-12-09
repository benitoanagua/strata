import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";

@customElement("strata-notification-item")
export class StrataNotificationItem extends StrataElement {
  static styles=[strataComponentStyles,css`
    article { display:grid; grid-template-columns:auto minmax(0,1fr); gap:10px; padding:12px; border-bottom:1px solid var(--strata-color-border-subtle); }
    .marker { width:9px; height:9px; margin-top:7px; border-radius:50%; background:var(--strata-color-status-info); }
    article[data-read="true"] .marker { background:var(--strata-color-border); }
    article[data-level="success"] .marker { background:var(--strata-color-status-success); }
    article[data-level="warning"] .marker { background:var(--strata-color-status-warning); }
    article[data-level="error"] .marker { background:var(--strata-color-status-error); }
    .body { min-width:0; display:grid; gap:4px; }
    .state { color:var(--strata-color-text-secondary); font:var(--strata-type-label-small) var(--strata-font-sans); }
    h3,p,time { margin:0; }
    h3 { font:var(--strata-type-title-medium) var(--strata-font-sans); }
    p,time { color:var(--strata-color-text-secondary); font:var(--strata-type-label-medium) var(--strata-font-sans); }
    a { color:inherit; text-decoration:underline; text-underline-offset:3px; }
    a:focus-visible { outline:2px solid var(--strata-color-focus-ring); outline-offset:2px; }
  `];
  @property({type:String}) title="";
  @property({type:String}) message="";
  @property({type:String}) date="";
  @property({type:String,attribute:"date-time"}) dateTime="";
  @property({type:String}) href="";
  @property({type:String}) level:"info"|"success"|"warning"|"error"="info";
  @property({type:Boolean,reflect:true}) read=false;
  @property({type:String,attribute:"read-label"}) readLabel="";
  @property({type:String,attribute:"unread-label"}) unreadLabel="";
  render(){const href=safeHref(this.href);return html`<article data-read=${String(this.read)} data-level=${this.level} aria-label=${this.title}>
    <span class="marker" aria-hidden="true"></span><div class="body"><span class="state">${this.read ? (this.readLabel || this.t("notification.read")) : (this.unreadLabel || this.t("notification.unread"))}</span><h3>${href?html`<a href=${href}>${this.title}</a>`:this.title}</h3>
    ${this.message?html`<p>${this.message}</p>`:""}${this.date?html`<time datetime=${this.dateTime||""}>${this.date}</time>`:""}<slot></slot></div></article>`;}
}
