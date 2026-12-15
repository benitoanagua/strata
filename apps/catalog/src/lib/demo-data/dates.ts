import type { Faker } from "@faker-js/faker";
import { DEMO_REFERENCE_DATE } from "./config";

const DAY_MS = 24 * 60 * 60 * 1000;

/** The single "today" for all demo data — never the wall clock. */
export const DEMO_TODAY = DEMO_REFERENCE_DATE;

/** A `Date` `days` before the reference date (UTC arithmetic). */
export function daysAgo(days: number): Date {
  return new Date(DEMO_REFERENCE_DATE.getTime() - days * DAY_MS);
}

/**
 * Random date between `minDaysAgo` and `maxDaysAgo` days before the
 * reference date. `minDaysAgo` must be <= `maxDaysAgo`.
 */
export function betweenDays(
  faker: Faker,
  minDaysAgo: number,
  maxDaysAgo: number,
): Date {
  return faker.date.between({
    from: daysAgo(maxDaysAgo),
    to: daysAgo(minDaysAgo),
  });
}

/** Localized short date in es-BO over UTC, e.g. "09 dic 2026". */
export function formatEs(date: Date): string {
  return date.toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
