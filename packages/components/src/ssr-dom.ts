/**
 * Minimal DOM surface for non-browser evaluation (Node SSR, tooling).
 *
 * Element modules `extends` Lit's ReactiveElement — which itself extends
 * `HTMLElement` — at class-definition time, so importing any entrypoint in
 * Node throws `HTMLElement is not defined` before a single element could be
 * instantiated. When no DOM globals exist we install inert shims: classes can
 * be defined, but nothing is registered (`customElements.define` is a no-op)
 * and nothing renders. Real browsers and DOM-emulating environments
 * (jsdom/happy-dom, Lit SSR shims) are untouched because every shim is
 * guarded by an `undefined` check.
 */

const g = globalThis as Record<string, any>;

if (typeof g.HTMLElement === "undefined") {
  g.HTMLElement = class StrataSsrHTMLElement {};
}

if (typeof g.customElements === "undefined") {
  g.customElements = {
    define: () => {},
    get: () => undefined,
    getName: () => undefined,
    whenDefined: () => Promise.resolve(undefined),
    upgrade: () => {},
  };
}

if (typeof g.Element === "undefined") {
  g.Element = class StrataSsrElement {};
}

if (typeof g.Node === "undefined") {
  g.Node = class StrataSsrNode {};
}

if (typeof g.Event === "undefined") {
  g.Event = class StrataSsrEvent {
    type: string;
    constructor(type: string) {
      this.type = type;
    }
  };
}

if (typeof g.CustomEvent === "undefined") {
  const BaseEvent = g.Event as new (type: string) => object;
  g.CustomEvent = class StrataSsrCustomEvent extends BaseEvent {
    detail: unknown;
    constructor(type: string, init?: { detail?: unknown }) {
      super(type);
      this.detail = init?.detail;
    }
  };
}

if (typeof g.document === "undefined") {
  g.document = {
    documentElement: { lang: "" },
    createElement: () => {
      throw new Error("strata: DOM is not available in this environment");
    },
    createElementNS: () => {
      throw new Error("strata: DOM is not available in this environment");
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    createTreeWalker: () => ({
      nextNode: () => null,
      currentNode: null,
    }),
    addEventListener: () => {},
    removeEventListener: () => {},
  };
}

if (typeof g.window === "undefined") {
  g.window = g;
}
