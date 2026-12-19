/*
 * Single source of truth for catalog demo data.
 *
 * Every dataset derives its own stable seed from DEMO_SEED through
 * `seedFor(domain)`, so each generator owns an isolated random state:
 * changing one domain never shifts the values of another, and results do
 * not depend on import or call order.
 */
export const DEMO_SEED = 20261209;
export const DEMO_REFERENCE_DATE = new Date("2026-12-09T12:00:00.000Z");

function hashSeed(key: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Stable per-domain seed derived from DEMO_SEED. */
export function seedFor(domain: string): number {
  return (DEMO_SEED + hashSeed(domain)) >>> 0;
}
