import { fakerES as faker } from "@faker-js/faker";

// Fixed seed and reference date keep visual tests and screenshots reproducible.
export const DEMO_SEED = 20261209;
export const DEMO_REFERENCE_DATE = new Date("2026-12-09T12:00:00.000Z");
faker.seed(DEMO_SEED);
faker.setDefaultRefDate(DEMO_REFERENCE_DATE);
export { faker };
