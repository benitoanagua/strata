import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Sticky.css?inline";

@customElement("strata-sticky")
export class StrataSticky extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  /** Edge of the nearest scroll container (or viewport) to attach to. */
  @property({ type: String }) position: "top" | "bottom" = "top";
  /** Distance from the selected scrollport edge, in CSS pixels. */
  @property({ type: Number }) offset = 0;
  /** Scroll distance in pixels before the sticky element is revealed/pinned. */
  @property({ type: Number }) start = 0;
  /** Only enable sticky behavior at or above this viewport width. */
  @property({ type: Number, attribute: "min-width" }) minWidth = 0;
  /** Reveal the element only while the user scrolls upward. */
  @property({ type: Boolean, attribute: "show-on-up" }) showOnUp = false;
  /** Class added while the element is in its sticky state. */
  @property({ type: String, attribute: "active-class" }) activeClass =
    "is-sticky";
  /** Animate entry into the sticky state. */
  @property({ type: Boolean }) animated = true;
  @state() private active = false;
  @state() private visible = true;
  private previousY = 0;
  private frame = 0;
  private mediaQuery?: MediaQueryList;
  private scrollTarget: Window | HTMLElement = window;
  private bound = false;

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("resize", this.onScroll, { passive: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unbindScrollTarget();
    window.removeEventListener("resize", this.onScroll);
    if (this.frame) cancelAnimationFrame(this.frame);
    this.mediaQuery?.removeEventListener("change", this.onScroll);
    this.bound = false;
  }

  protected firstUpdated() {
    this.bindScrollTarget();
    this.evaluate(true);
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has("minWidth")) {
      this.mediaQuery?.removeEventListener("change", this.onScroll);
      this.mediaQuery =
        this.minWidth > 0 && typeof window.matchMedia === "function"
          ? window.matchMedia(`(min-width: ${this.minWidth}px)`)
          : undefined;
      this.mediaQuery?.addEventListener("change", this.onScroll);
    }
    if (
      ["position", "offset", "start", "minWidth", "showOnUp"].some((key) =>
        changed.has(key),
      )
    ) {
      this.evaluate(true);
    }
  }

  private unbindScrollTarget() {
    if (!this.bound) return;
    this.scrollTarget.removeEventListener(
      "scroll",
      this.onScroll as EventListener,
    );
    this.bound = false;
  }

  private bindScrollTarget() {
    this.unbindScrollTarget();
    // A scroll container may be introduced by a parent after this element
    // connects (catalog previews do this). Check computed overflow on all
    // ancestors and bind before reading the initial scroll position.
    let parent = this.parentElement;
    let nextTarget: Window | HTMLElement = window;
    while (
      parent &&
      parent !== document.body &&
      parent !== document.documentElement
    ) {
      const style = getComputedStyle(parent);
      const overflowY = style.overflowY || style.overflow;
      if (/(auto|scroll|overlay)/.test(overflowY)) {
        nextTarget = parent;
        break;
      }
      parent = parent.parentElement;
    }
    // Rebinding the same target must not reset the direction baseline, or
    // show-on-up could never observe an upward scroll.
    const sameTarget = nextTarget === this.scrollTarget;
    this.scrollTarget = nextTarget;
    this.scrollTarget.addEventListener(
      "scroll",
      this.onScroll as EventListener,
      { passive: true },
    );
    this.bound = true;
    if (!sameTarget) {
      this.previousY =
        this.scrollTarget === window
          ? window.scrollY
          : (this.scrollTarget as HTMLElement).scrollTop;
    }
  }

  private getScrollPosition() {
    return this.scrollTarget === window
      ? window.scrollY
      : (this.scrollTarget as HTMLElement).scrollTop;
  }

  private onScroll = () => {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      // Rebind if the preview/page was moved into a different scrolling region.
      this.bindScrollTarget();
      this.evaluate();
    });
  };

  private evaluate(resetDirection = false) {
    const y = this.getScrollPosition();
    const scrollingUp = !resetDirection && y < this.previousY;
    const enabled =
      this.minWidth <= 0 ||
      (typeof window.matchMedia === "function" &&
        window.matchMedia(`(min-width: ${this.minWidth}px)`).matches);
    const nextActive = enabled && y >= Math.max(0, this.start);
    const nextVisible = !this.showOnUp || scrollingUp || y <= this.start;
    this.previousY = y;

    this.toggleAttribute("data-sticky-active", nextActive);
    this.setAttribute("data-sticky-position", this.position);
    this.style.setProperty("--sticky-offset", `${Math.max(0, this.offset)}px`);

    if (nextActive !== this.active) {
      this.active = nextActive;
      this.dispatchEvent(
        new CustomEvent("strata-sticky-change", {
          detail: { active: nextActive, position: this.position },
          bubbles: true,
          composed: true,
        }),
      );
    }
    if (nextVisible !== this.visible) this.visible = nextVisible;
  }

  render() {
    const classes = [
      "sticky",
      this.position === "bottom" ? "sticky--bottom" : "sticky--top",
      this.active ? "sticky--active" : "",
      ...(this.active ? this.activeClass.split(/\s+/).filter(Boolean) : []),
      this.visible ? "sticky--visible" : "sticky--hidden",
      this.animated ? "sticky--animated" : "",
    ]
      .filter(Boolean)
      .join(" ");
    return html`
      <div class=${classes} data-active=${String(this.active)} part="container">
        <slot></slot>
      </div>
    `;
  }
}
