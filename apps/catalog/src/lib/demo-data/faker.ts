import { Faker, base, en, es } from "@faker-js/faker";
import { DEMO_REFERENCE_DATE } from "./config";

export type DemoFaker = Faker;

/*
 * Isolated Faker instance for one generator or dataset. Never share a
 * single global instance: every consumer gets its own seeded random state
 * so generation stays reproducible and independent of call order.
 *
 * The locale chain mirrors the `fakerES` prebuilt instance
 * (`new Faker({ locale: [es, en, base] })`) so Spanish data keeps the
 * same fallback behaviour as before.
 */
export function createDemoFaker(seed: number): DemoFaker {
  const instance = new Faker({ locale: [es, en, base] });
  instance.seed(seed);
  instance.setDefaultRefDate(DEMO_REFERENCE_DATE);
  return instance;
}
