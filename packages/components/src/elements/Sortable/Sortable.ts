import { css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

type SortablePointer = {
  item: HTMLElement;
  source: StrataSortable;
  pointerId: number;
  startX: number;
  startY: number;
  active: boolean;
  placeholder?: HTMLElement;
  ghost?: HTMLElement;
  originParent: HTMLElement;
  originNext: Node | null;
  originalDisplay: string;
  offsetX: number;
  offsetY: number;
};

/** Reorder slotted items across connected lists with pointer and keyboard input. */
@customElement("strata-sortable")
export class StrataSortable extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .list {
        display: grid;
        gap: var(--strata-space-2);
        min-height: 1px;
      }
      ::slotted(*) {
        cursor: grab;
        touch-action: pan-y;
      }
      :host([data-sortable-pending]) ::slotted(*),
      :host([data-sortable-active]) ::slotted(*) {
        user-select: none;
        -webkit-user-select: none;
      }
      ::slotted([data-sortable-dragging]) {
        opacity: 0 !important;
        cursor: grabbing;
      }
      /* A quiet insertion cue, using the same hairline language as the rest of STRATA. */
      ::slotted([data-sortable-over]) {
        outline: 0;
        background: var(--strata-color-surface-hover);
      }
      ::slotted(:focus-visible) {
        outline: 1px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      :host([disabled]) ::slotted(*) {
        cursor: default;
      }
      @media (prefers-reduced-motion: no-preference) {
        ::slotted([data-sortable-animate]) {
          animation: sortable-settle var(--_sortable-duration, 150ms) ease;
        }
        @keyframes sortable-settle {
          from {
            transform: translateY(5px);
          }
          to {
            transform: translateY(0);
          }
        }
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: String, reflect: true }) group = "";
  @property({ type: String, attribute: "handle" }) handle = "";
  @property({ type: String, attribute: "handle-visibility", reflect: true })
  handleVisibility: "always" | "hover" | "press" | "hidden" = "always";
  @property({ type: String, attribute: "no-drag" }) noDrag =
    "[data-sortable-nodrag],button,input,textarea,select,a";
  @property({ type: Number }) duration = 150;
  @property({ type: Number }) threshold = 5;
  @property({ type: Boolean }) animation = true;
  @property({ type: String, attribute: "drag-class" }) dragClass = "";
  @property({ type: String, attribute: "placeholder-class" }) placeholderClass =
    "";

  private pointer: SortablePointer | null = null;
  private cleanupTimer: number | undefined;
  /** Screen-reader announcement of the last committed position change. */
  @state() private announcement = "";

  private items(): HTMLElement[] {
    return (
      this.renderRoot
        .querySelector("slot")
        ?.assignedElements({ flatten: true }) ?? []
    ).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement &&
        !el.hasAttribute("data-sortable-placeholder"),
    );
  }

  private handlesIn(item: HTMLElement): HTMLElement[] {
    if (!this.handle) return [];
    try {
      return Array.from(item.querySelectorAll<HTMLElement>(this.handle));
    } catch {
      return [];
    }
  }

  private setHandleVisibility(item: HTMLElement, visible: boolean) {
    this.handlesIn(item).forEach((handle) => {
      if (!handle.hasAttribute("data-sortable-display")) {
        handle.setAttribute(
          "data-sortable-display",
          handle.style.display || getComputedStyle(handle).display,
        );
      }
      const shown = visible && this.handleVisibility !== "hidden";
      handle.style.display = shown
        ? handle.getAttribute("data-sortable-display") || "inline"
        : "none";
      handle.style.opacity =
        this.handleVisibility === "always" ? "0.55" : "0.78";
      handle.style.pointerEvents = shown ? "" : "none";
      handle.style.transition = "opacity 140ms ease";
    });
  }

  private syncHandleVisibility() {
    this.items().forEach((item) => {
      const visible = this.handleVisibility === "always";
      this.setHandleVisibility(item, visible);
      if (this.handleVisibility === "hidden") {
        this.handlesIn(item).forEach((handle) => {
          handle.setAttribute("aria-hidden", "true");
          handle.tabIndex = -1;
        });
      } else {
        this.handlesIn(item).forEach((handle) => {
          handle.removeAttribute("aria-hidden");
          if (handle.hasAttribute("data-sortable-tabindex")) {
            handle.tabIndex = Number(
              handle.getAttribute("data-sortable-tabindex"),
            );
            handle.removeAttribute("data-sortable-tabindex");
          }
        });
      }
    });
  }

  private onPointerOver = (event: PointerEvent) => {
    if (this.handleVisibility !== "hover") return;
    const item = this.itemFromEvent(event);
    if (item) this.setHandleVisibility(item, true);
  };

  private onPointerOut = (event: PointerEvent) => {
    if (this.handleVisibility !== "hover") return;
    const item = this.itemFromEvent(event);
    const related = event.relatedTarget;
    if (item && !(related instanceof Node && item.contains(related))) {
      this.setHandleVisibility(item, false);
    }
  };

  private onFocusIn = (event: FocusEvent) => {
    const item = this.itemFromEvent(event);
    if (
      item &&
      (this.handleVisibility === "hover" || this.handleVisibility === "press")
    ) {
      this.setHandleVisibility(item, true);
    }
  };

  private onFocusOut = (event: FocusEvent) => {
    const item = this.itemFromEvent(event);
    const related = event.relatedTarget;
    if (
      item &&
      !(related instanceof Node && item.contains(related)) &&
      (this.handleVisibility === "hover" || this.handleVisibility === "press")
    ) {
      this.setHandleVisibility(
        item,
        this.handleVisibility === "hover" && item.matches(":hover"),
      );
    }
  };

  private onSlotChange = () => {
    this.items().forEach((item) => {
      if (!item.hasAttribute("tabindex")) item.tabIndex = 0;
      item.setAttribute("aria-roledescription", "sortable item");
      if (!item.hasAttribute("role")) item.setAttribute("role", "listitem");
      item.draggable = false;
      item.toggleAttribute("data-sortable-animate", this.animation);
      this.handlesIn(item).forEach((handle) => {
        if (!handle.hasAttribute("data-sortable-tabindex")) {
          handle.setAttribute(
            "data-sortable-tabindex",
            String(handle.tabIndex),
          );
        }
      });
    });
    this.syncHandleVisibility();
  };

  private itemFromEvent(
    event: Event,
    host: StrataSortable = this,
  ): HTMLElement | null {
    return (
      event
        .composedPath()
        .find(
          (node): node is HTMLElement =>
            node instanceof HTMLElement && host.items().includes(node),
        ) ?? null
    );
  }

  private hostFromPoint(x: number, y: number): StrataSortable | null {
    const targets = this.ownerDocument.elementsFromPoint(x, y);
    for (const target of targets) {
      const directHost = target.closest("strata-sortable");
      const rootHost =
        target.getRootNode() instanceof ShadowRoot
          ? (target.getRootNode() as ShadowRoot).host
          : null;
      const host =
        directHost ?? (rootHost instanceof StrataSortable ? rootHost : null);
      if (!(host instanceof StrataSortable) || host.disabled) continue;
      if (host !== this && (!this.group || host.group !== this.group)) continue;
      return host;
    }
    return null;
  }

  private onPointerDown = (event: PointerEvent) => {
    if (this.disabled || event.button !== 0 || this.pointer) return;
    const item = this.itemFromEvent(event);
    if (!item) return;
    const target = event.target;
    if (target instanceof Element) {
      const isHandle = Boolean(this.handle && target.closest(this.handle));
      if (this.handle && !isHandle) return;
      if (!isHandle && this.noDrag && target.closest(this.noDrag)) return;
      if (isHandle && this.handleVisibility === "press")
        this.setHandleVisibility(item, true);
    } else if (this.handle) return;

    const rect = item.getBoundingClientRect();
    this.setAttribute("data-sortable-pending", "");
    this.pointer = {
      item,
      source: this,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      originParent: item.parentElement ?? this,
      originNext: item.nextSibling,
      originalDisplay: item.style.display,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    };
    this.ownerDocument.addEventListener("pointermove", this.onPointerMove, {
      passive: false,
    });
    this.ownerDocument.addEventListener("pointerup", this.onPointerUp);
    this.ownerDocument.addEventListener("pointercancel", this.onPointerCancel);
  };

  private releasePointerListeners() {
    this.ownerDocument.removeEventListener("pointermove", this.onPointerMove);
    this.ownerDocument.removeEventListener("pointerup", this.onPointerUp);
    this.ownerDocument.removeEventListener(
      "pointercancel",
      this.onPointerCancel,
    );
  }

  private onPointerMove = (event: PointerEvent) => {
    const drag = this.pointer;
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.active) {
      const distance = Math.hypot(
        event.clientX - drag.startX,
        event.clientY - drag.startY,
      );
      if (distance < Math.max(0, this.threshold)) return;
      drag.active = true;
      this.setAttribute("data-sortable-active", "");
      drag.item.setAttribute("data-sortable-dragging", "");
      if (this.dragClass)
        drag.item.classList.add(
          ...this.dragClass.split(/\\s+/).filter(Boolean),
        );
      this.ownerDocument.getSelection()?.removeAllRanges();

      const rect = drag.item.getBoundingClientRect();
      const placeholder = this.ownerDocument.createElement(
        drag.item.tagName.toLowerCase(),
      );
      placeholder.setAttribute("data-sortable-placeholder", "");
      if (this.placeholderClass)
        placeholder.classList.add(
          ...this.placeholderClass.split(/\\s+/).filter(Boolean),
        );
      placeholder.setAttribute("aria-hidden", "true");
      placeholder.style.cssText = [
        "box-sizing:border-box",
        `width:${rect.width}px`,
        `height:${rect.height}px`,
        "min-width:0",
        "border:1px dashed var(--strata-color-border-strong)",
        "background:var(--strata-color-surface-subtle)",
        "border-radius:var(--strata-radius-small)",
        "opacity:.8",
      ].join(";");
      drag.item.after(placeholder);
      drag.placeholder = placeholder;

      const ghost = drag.item.cloneNode(true) as HTMLElement;
      ghost.removeAttribute("data-sortable-dragging");
      ghost.removeAttribute("data-sortable-over");
      ghost.setAttribute("data-sortable-ghost", "");
      if (this.dragClass)
        ghost.classList.add(...this.dragClass.split(/\\s+/).filter(Boolean));
      ghost.setAttribute("aria-hidden", "true");
      ghost.style.cssText = [
        "position:fixed",
        "pointer-events:none",
        "z-index:var(--strata-z-drag-overlay)",
        "box-sizing:border-box",
        `width:${rect.width}px`,
        `height:${rect.height}px`,
        `left:${event.clientX - drag.offsetX}px`,
        `top:${event.clientY - drag.offsetY}px`,
        "margin:0",
        "opacity:.92",
        "transform:scale(1.02)",
        "border:1px solid var(--strata-color-border-strong)",
        "transition:transform 100ms ease,opacity 100ms ease",
      ].join(";");
      this.ownerDocument.body.append(ghost);
      drag.ghost = ghost;
      drag.item.style.display = "none";
      this.dispatchSortableEvent("strata-sort-start", {
        item: drag.item,
        from: this,
      });
    }
    event.preventDefault();
    if (drag.ghost) {
      drag.ghost.style.left = `${event.clientX - drag.offsetX}px`;
      drag.ghost.style.top = `${event.clientY - drag.offsetY}px`;
    }
    const targetHost = this.hostFromPoint(event.clientX, event.clientY);
    if (!targetHost || !drag.placeholder) return;
    const targetItems = targetHost.items().filter((item) => item !== drag.item);
    if (!targetItems.length) {
      targetHost.append(drag.placeholder);
      return;
    }
    const targetItem =
      targetItems.find((item) => {
        const rect = item.getBoundingClientRect();
        return (
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        );
      }) ??
      targetItems.reduce<HTMLElement | null>((nearest, item) => {
        if (!nearest) return item;
        const rect = item.getBoundingClientRect();
        const nearestRect = nearest.getBoundingClientRect();
        const vertical = rect.height >= rect.width;
        const distance = vertical
          ? Math.abs(event.clientY - (rect.top + rect.height / 2))
          : Math.abs(event.clientX - (rect.left + rect.width / 2));
        const nearestDistance = vertical
          ? Math.abs(event.clientY - (nearestRect.top + nearestRect.height / 2))
          : Math.abs(
              event.clientX - (nearestRect.left + nearestRect.width / 2),
            );
        return distance < nearestDistance ? item : nearest;
      }, null);
    if (!targetItem || targetItem === drag.item) return;
    const rect = targetItem.getBoundingClientRect();
    const vertical = rect.height >= rect.width;
    const after = vertical
      ? event.clientY > rect.top + rect.height / 2
      : event.clientX > rect.left + rect.width / 2;
    targetItem.parentElement?.insertBefore(
      drag.placeholder,
      after ? targetItem.nextSibling : targetItem,
    );
  };

  private onPointerUp = (event: PointerEvent) => {
    const drag = this.pointer;
    if (!drag || event.pointerId !== drag.pointerId) return;
    this.releasePointerListeners();
    this.items().forEach((item) => item.removeAttribute("data-sortable-over"));
    const destination =
      drag.placeholder?.closest("strata-sortable") ??
      drag.item.closest("strata-sortable");
    drag.item.removeAttribute("data-sortable-dragging");
    if (this.dragClass)
      drag.item.classList.remove(
        ...this.dragClass.split(/\\s+/).filter(Boolean),
      );
    drag.item.style.display = drag.originalDisplay;
    this.removeAttribute("data-sortable-active");
    this.removeAttribute("data-sortable-pending");
    this.pointer = null;
    if (drag.source.handleVisibility === "press")
      drag.source.setHandleVisibility(drag.item, false);
    if (drag.active && drag.placeholder?.isConnected) {
      drag.placeholder.replaceWith(drag.item);
    } else if (drag.placeholder?.isConnected) {
      drag.placeholder.remove();
    }
    drag.ghost?.remove();
    if (!drag.active || !(destination instanceof StrataSortable)) return;
    destination
      .items()
      .forEach((item) => item.removeAttribute("data-sortable-over"));

    if (destination !== drag.source) {
      drag.source.emitOrder();
      destination.emitOrder();
      drag.source.dispatchSortableEvent("strata-sort-removed", {
        item: drag.item,
        to: destination,
      });
      destination.dispatchSortableEvent("strata-sort-added", {
        item: drag.item,
        from: drag.source,
      });
    } else {
      destination.emitOrder();
      destination.dispatchSortableEvent("strata-sort-moved", {
        item: drag.item,
        order: destination.items(),
      });
    }
    drag.source.dispatchSortableEvent("strata-sort-stop", {
      item: drag.item,
      from: drag.source,
      to: destination,
    });
    if (this.cleanupTimer) window.clearTimeout(this.cleanupTimer);
    this.cleanupTimer = window.setTimeout(
      () => {
        destination
          .items()
          .forEach((item) => item.removeAttribute("data-sortable-animate"));
        requestAnimationFrame(() =>
          destination
            .items()
            .forEach((item) =>
              item.toggleAttribute(
                "data-sortable-animate",
                destination.animation,
              ),
            ),
        );
      },
      Math.max(0, destination.duration),
    );
    destination.announcePosition(drag.item);
  };

  /**
   * `pointercancel` aborts the gesture (OS gesture, touch scroll takeover,
   * pen lift): no reorder is committed, no sort events fire, and the item
   * stays at its origin — the placeholder only ever marked a drop target,
   * the item itself never moved in the DOM.
   */
  private onPointerCancel = (event: PointerEvent) => {
    const drag = this.pointer;
    if (!drag || event.pointerId !== drag.pointerId) return;
    this.releasePointerListeners();
    this.items().forEach((item) => item.removeAttribute("data-sortable-over"));
    drag.item.removeAttribute("data-sortable-dragging");
    if (this.dragClass)
      drag.item.classList.remove(
        ...this.dragClass.split(/\s+/).filter(Boolean),
      );
    drag.item.style.display = drag.originalDisplay;
    this.removeAttribute("data-sortable-active");
    this.removeAttribute("data-sortable-pending");
    this.pointer = null;
    if (drag.source.handleVisibility === "press")
      drag.source.setHandleVisibility(drag.item, false);
    drag.placeholder?.remove();
    drag.ghost?.remove();
    drag.source.dispatchSortableEvent("strata-sort-stop", {
      item: drag.item,
      from: drag.source,
      to: drag.source,
    });
  };

  /** Polite live-region announcement of a committed position change. */
  private announcePosition(item: HTMLElement) {
    const items = this.items();
    const position = items.indexOf(item) + 1;
    if (position < 1) return;
    this.announcement = this.t("control.sortableMoved", {
      position,
      total: items.length,
    });
  }

  private static readonly INTERNAL_CONTROL_SELECTOR =
    'button, input, select, textarea, a[href], [contenteditable="true"]';

  private onKeyDown = (event: KeyboardEvent) => {
    if (this.disabled || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
    const item = this.itemFromEvent(event);
    if (!item) return;
    const eventTarget = event.target;
    if (
      eventTarget instanceof HTMLElement &&
      eventTarget !== item &&
      (eventTarget.closest(StrataSortable.INTERNAL_CONTROL_SELECTOR) ||
        (this.handle && eventTarget.closest(this.handle)))
    ) {
      // Internal controls (buttons, links, inputs, drag handles) keep their
      // own arrow-key behavior; only the item itself reorders.
      return;
    }
    const siblings = this.items();
    const index = siblings.indexOf(item);
    const neighbor = siblings[index + (event.key === "ArrowUp" ? -1 : 1)];
    if (!neighbor) return;
    event.preventDefault();
    item.parentElement?.insertBefore(
      event.key === "ArrowUp" ? item : neighbor,
      event.key === "ArrowUp" ? neighbor : item,
    );
    item.focus();
    item.removeAttribute("data-sortable-animate");
    requestAnimationFrame(() =>
      item.toggleAttribute("data-sortable-animate", this.animation),
    );
    this.emitOrder();
    this.dispatchSortableEvent("strata-sort-moved", {
      item,
      order: this.items(),
      input: "keyboard",
    });
    this.announcePosition(item);
  };

  private dispatchSortableEvent(name: string, detail: Record<string, unknown>) {
    this.dispatchEvent(
      new CustomEvent(name, {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private emitOrder() {
    this.dispatchSortableEvent("strata-sort", {
      items: this.items(),
      order: this.items().map((element, index) => ({
        element,
        index,
        id: element.id || null,
      })),
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.ownerDocument.removeEventListener("pointermove", this.onPointerMove);
    this.ownerDocument.removeEventListener("pointerup", this.onPointerUp);
    this.ownerDocument.removeEventListener(
      "pointercancel",
      this.onPointerCancel,
    );
    this.removeAttribute("data-sortable-active");
    this.removeAttribute("data-sortable-pending");
    if (this.pointer) {
      this.pointer.item.style.display = this.pointer.originalDisplay;
      this.pointer.item.removeAttribute("data-sortable-dragging");
      if (this.dragClass)
        this.pointer.item.classList.remove(
          ...this.dragClass.split(/\\s+/).filter(Boolean),
        );
      this.pointer.placeholder?.remove();
      this.pointer.ghost?.remove();
      this.pointer = null;
    }
    if (this.cleanupTimer) window.clearTimeout(this.cleanupTimer);
  }

  protected override updated() {
    this.renderRoot
      .querySelector<HTMLElement>(".list")
      ?.style.setProperty(
        "--_sortable-duration",
        `${Math.max(0, this.duration)}ms`,
      );
  }

  render() {
    return html`<div
        class="list"
        role="list"
        aria-label=${this.label || this.t("control.reorderItems")}
        @pointerdown=${this.onPointerDown}
        @pointerover=${this.onPointerOver}
        @pointerout=${this.onPointerOut}
        @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut}
        @keydown=${this.onKeyDown}
      >
        <slot @slotchange=${this.onSlotChange}></slot>
      </div>
      <!-- Polite live region announcing committed position changes. It lives as
       a sibling of the list (not inside it) so the list only ever exposes
       listitem children and passes aria-required-children. -->
      <div class="sr-only" role="status" aria-live="polite">
        ${this.announcement}
      </div>`;
  }
}
