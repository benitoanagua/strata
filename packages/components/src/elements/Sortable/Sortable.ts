import { css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/** Reorder slotted items with pointer or keyboard; emits the new item order. */
@customElement("strata-sortable")
export class StrataSortable extends StrataElement {
  static styles = [strataComponentStyles, css`
    :host { display:block; min-width:0; }
    .list { display:grid; gap:var(--strata-space-2); }
    ::slotted(*) { cursor:grab; }
    ::slotted([data-sortable-dragging]) { opacity:.45; cursor:grabbing; }
    ::slotted([data-sortable-over]) { outline:2px dashed var(--strata-color-focus-ring); outline-offset:2px; }
    ::slotted(:focus-visible) { outline:2px solid var(--strata-color-focus-ring); outline-offset:2px; }
  `];
  @property({type:String}) label = "Reorder items";
  @property({type:Boolean}) disabled = false;
  @state() private dragging: HTMLElement | null = null;
  private originalOrder: HTMLElement[] = [];
  private items() { return (this.renderRoot.querySelector("slot")?.assignedElements({flatten:true}) ?? []).filter((el):el is HTMLElement=>el instanceof HTMLElement); }
  private onSlotChange = () => {
    this.items().forEach(item => {
      if (!item.hasAttribute("tabindex")) item.tabIndex = 0;
      item.setAttribute("aria-roledescription","sortable item");
      item.draggable = !this.disabled;
    });
  };
  private itemFromEvent(event:Event):HTMLElement|null { return event.composedPath().find((node):node is HTMLElement=>node instanceof HTMLElement && this.items().includes(node)) ?? null; }
  private onDragStart = (event:DragEvent) => {
    if (this.disabled) { event.preventDefault(); return; }
    const item = this.itemFromEvent(event);
    if (!item) return;
    this.dragging = item; this.originalOrder = this.items();
    item.setAttribute("data-sortable-dragging","");
    event.dataTransfer?.setData("text/plain",String(this.items().indexOf(item)));
    if (event.dataTransfer) event.dataTransfer.effectAllowed="move";
  };
  private onDragOver = (event:DragEvent) => {
    if (!this.dragging) return;
    event.preventDefault();
    const target = this.itemFromEvent(event);
    if (!target || target===this.dragging) return;
    target.setAttribute("data-sortable-over","");
    const rect=target.getBoundingClientRect();
    const after=event.clientY > rect.top+rect.height/2;
    target.parentElement?.insertBefore(this.dragging,after?target.nextSibling:target);
  };
  private finish = () => {
    if (!this.dragging) return;
    this.items().forEach(item=>item.removeAttribute("data-sortable-over"));
    this.dragging.removeAttribute("data-sortable-dragging");
    this.dragging=null;
    this.emitOrder();
  };
  private onKeyDown = (event:KeyboardEvent) => {
    if (this.disabled || !["ArrowUp","ArrowDown"].includes(event.key)) return;
    const item=this.itemFromEvent(event); if (!item) return;
    if (!this.items().includes(item)) return;
    event.preventDefault();
    const siblings=this.items(); const index=siblings.indexOf(item);
    const target=siblings[index+(event.key==="ArrowUp"?-1:1)];
    if (!target) return;
    item.parentElement?.insertBefore(event.key==="ArrowUp"?item:target,event.key==="ArrowUp"?target:item);
    item.focus(); this.emitOrder();
  };
  private emitOrder() {
    this.dispatchEvent(new CustomEvent("strata-sort",{
      detail:{items:this.items(),order:this.items().map((item,index)=>({element:item,index,id:item.id||null}))},
      bubbles:true,composed:true,
    }));
  }
  render() { return html`<div class="list" role="list" aria-label=${this.label} @dragstart=${this.onDragStart} @dragover=${this.onDragOver} @drop=${(e:DragEvent)=>{e.preventDefault();this.finish();}} @dragend=${this.finish} @keydown=${this.onKeyDown}><slot @slotchange=${this.onSlotChange}></slot></div>`; }
}
