import tokenSource from "./tokens.json" with { type: "json" };

/** Resolve Radix source references to public CSS color strings at build time. */
type ResolveTokenRefs<T> = T extends \`@\${string}\`
  ? string
  : T extends readonly unknown[]
    ? { [K in keyof T]: ResolveTokenRefs<T[K]> }
    : T extends object
      ? { [K in keyof T]: ResolveTokenRefs<T[K]> }
      : T;

/**
 * Public token values are resolved by build-css.mjs and emitted to dist/tokens.json.
 * This mapped type keeps source references out of the consumer-facing TypeScript API.
 */
export const tokens = tokenSource as unknown as ResolveTokenRefs<
  typeof tokenSource
>;
export type StrataSize = keyof typeof tokens.scale;
export type StrataStatus = "error" | "warning" | "success" | "info";
