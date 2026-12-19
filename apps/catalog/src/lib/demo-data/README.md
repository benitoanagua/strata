# Demo data

Deterministic synthetic data for the catalog. Everything here is generated
once at module load — never during render — so demos, tests and screenshots
always show the same content.

## Layout

- `config.ts` — `DEMO_SEED`, `DEMO_REFERENCE_DATE`, `seedFor(domain)`.
- `faker.ts` — `createDemoFaker(seed)`: isolated `Faker` instance
  (`es → en → base` locales, seeded, ref date pinned).
- `dates.ts` — `daysAgo`, `betweenDays`, `formatEs`, `DEMO_TODAY`. All demo
  dates derive from `DEMO_REFERENCE_DATE` in UTC; never use `Date.now()`.
- `generators/` — pure functions `createX(faker, deps)` that return one
  collection. They receive Faker as a parameter and never share state.
- `datasets/` — composed scenarios (`knowledgeBase`, `editorialWorkflow`,
  `workspace`) that wire generators together and enforce referential
  integrity (article → author, asset → source, review → article, …).

## Adding a generator

```ts
export function createThings(
  faker: Faker,
  { authors }: { authors: DemoAuthor[] },
): DemoThing[] { ... }
```

Take `Faker` as the first argument, accept already-built collections as
dependencies, return plain data. Do not import datasets or other generators
— datasets own composition.

## Adding a dataset

Build each collection with its own `createDemoFaker(seedFor("<domain>.<part>"))`.
Entity generators may reuse another domain's seed when datasets must describe
the same world (see `editorial-workflow.ts`); scenario-specific collections
always get their own seed.

Export a `createX()` factory plus a memoized `const x = createX()`.

## Using data in a demo

Import the dataset, destructure what you need:

```ts
import { knowledgeBase } from "./demo-data";
const { articles, authors } = knowledgeBase;
```

Do not call generators inside components or per render.

## Tests

`test/demo-data.test.ts` covers determinism, seed isolation, referential
integrity and the date window. Run `pnpm --filter @strata/catalog test`.
