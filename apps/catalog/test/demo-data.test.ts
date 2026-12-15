import { describe, expect, it } from "vitest";
import {
  DEMO_REFERENCE_DATE,
  DEMO_SEED,
  createArticles,
  createAssets,
  createAuthors,
  createConversations,
  createDemoFaker,
  createEditorialWorkflow,
  createKnowledgeBase,
  createOrganizations,
  createReviewQueue,
  createSources,
  daysAgo,
  formatEs,
  seedFor,
} from "../src/lib/demo-data";

const DAY_MS = 24 * 60 * 60 * 1000;

const MONTHS: Record<string, number> = {
  ene: 0,
  feb: 1,
  mar: 2,
  abr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  ago: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dic: 11,
};

/** Parses formatEs output ("09 dic 2026") as a UTC date. */
function parseEsDate(value: string): Date {
  const [day, month, year] = value.trim().split(/\s+/);
  const key = month.replace(/\.$/, "");
  return new Date(Date.UTC(Number(year), MONTHS[key], Number(day)));
}

describe("demo-data determinism", () => {
  it("produces identical datasets across calls", () => {
    expect(createKnowledgeBase()).toEqual(createKnowledgeBase());
    expect(createEditorialWorkflow()).toEqual(createEditorialWorkflow());
  });

  it("keeps datasets stable when generated in a different order", () => {
    const first = createKnowledgeBase();
    // Touch unrelated generators first: isolated seeds must not leak state.
    createConversations(createDemoFaker(seedFor("probe")), {
      authors: first.authors,
    });
    const second = createKnowledgeBase();
    expect(second).toEqual(first);
  });

  it("gives different domains different values", () => {
    const a = createAuthors(createDemoFaker(seedFor("domain-a")), {
      organizations: createOrganizations(createDemoFaker(seedFor("orgs"))),
    });
    const b = createAuthors(createDemoFaker(seedFor("domain-b")), {
      organizations: createOrganizations(createDemoFaker(seedFor("orgs"))),
    });
    expect(a.map((x) => x.name)).not.toEqual(b.map((x) => x.name));
  });

  it("derives stable seeds from DEMO_SEED", () => {
    expect(seedFor("authors")).toBe(seedFor("authors"));
    expect(seedFor("authors")).not.toBe(seedFor("articles"));
    expect(DEMO_SEED).toBe(20261209);
  });
});

describe("demo-data isolation", () => {
  it("does not share random state between generator instances", () => {
    const authorsFaker = createDemoFaker(seedFor("iso.authors"));
    const sourcesFaker = createDemoFaker(seedFor("iso.sources"));
    const authors = createAuthors(authorsFaker, {
      organizations: createOrganizations(createDemoFaker(seedFor("iso.orgs"))),
    });
    // Consuming the authors faker must not shift the sources faker.
    createAuthors(createDemoFaker(seedFor("iso.authors")), {
      organizations: createOrganizations(createDemoFaker(seedFor("iso.orgs"))),
    });
    const sources = createSources(sourcesFaker);
    const reference = createSources(createDemoFaker(seedFor("iso.sources")));
    expect(sources).toEqual(reference);
    expect(authors.length).toBeGreaterThan(0);
  });
});

describe("demo-data integrity", () => {
  const kb = createKnowledgeBase();
  const wf = createEditorialWorkflow();

  it("links every article to an existing author", () => {
    const ids = new Set(kb.authors.map((a) => a.id));
    for (const article of kb.articles) {
      expect(ids.has(article.authorId)).toBe(true);
    }
  });

  it("resolves editorial item authors and sources", () => {
    const authorIds = new Set(kb.authors.map((a) => a.id));
    const sourceIds = new Set(kb.sources.map((s) => s.id));
    for (const item of wf.editorialItems) {
      expect(authorIds.has(item.authorId)).toBe(true);
      expect(authorIds.has(item.author.id)).toBe(true);
      expect(item.author.id).toBe(item.authorId);
      expect(sourceIds.has(item.source.id)).toBe(true);
    }
  });

  it("keeps review queue entries valid and non-self-reviewed", () => {
    const authorIds = new Set(kb.authors.map((a) => a.id));
    const articleIds = new Set(kb.articles.map((a) => a.id));
    expect(wf.reviewQueue.length).toBeGreaterThan(0);
    for (const item of wf.reviewQueue) {
      expect(articleIds.has(item.article.id)).toBe(true);
      expect(authorIds.has(item.submittedBy.id)).toBe(true);
      expect(item.submittedBy.id).not.toBe(item.article.authorId);
      expect(["Pendiente de revisión", "Cambios solicitados"]).toContain(
        item.state,
      );
    }
  });

  it("links assets to existing source references", () => {
    const references = new Set(kb.sources.map((s) => s.reference));
    for (const asset of kb.assets) {
      expect(references.has(asset.reference)).toBe(true);
    }
  });

  it("keeps conversation authors inside the author collection", () => {
    const authorIds = new Set(kb.authors.map((a) => a.id));
    const conversations = createConversations(
      createDemoFaker(seedFor("iso.conversations")),
      { authors: kb.authors },
    );
    for (const comment of [...wf.conversations, ...conversations]) {
      expect(authorIds.has(comment.author.id)).toBe(true);
    }
  });

  it("anchors provenance and timeline to real entities", () => {
    const titles = new Set(kb.sources.map((s) => s.title));
    titles.add(wf.featured.title);
    titles.add(kb.assets[0].name);
    for (const item of wf.provenanceItems) {
      expect(titles.has(item.title)).toBe(true);
    }
    expect(wf.timeline.length).toBeGreaterThan(0);
    expect(wf.reviewChecks.length).toBeGreaterThan(0);
  });

  it("uses unique ids within each collection", () => {
    for (const collection of [
      kb.authors,
      kb.organizations,
      kb.sources,
      kb.articles,
      kb.assets,
    ]) {
      const ids = collection.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("demo-data dates", () => {
  const kb = createKnowledgeBase();
  const ref = DEMO_REFERENCE_DATE.getTime();

  it("never emits dates after the reference date", () => {
    for (const article of kb.articles) {
      const updated = parseEsDate(article.updatedAt).getTime();
      expect(updated).toBeLessThanOrEqual(ref);
      expect(updated).toBeGreaterThanOrEqual(ref - 42 * DAY_MS - DAY_MS);
    }
    for (const asset of kb.assets) {
      const updated = parseEsDate(asset.updatedAt).getTime();
      expect(updated).toBeLessThanOrEqual(ref);
      expect(updated).toBeGreaterThanOrEqual(ref - 30 * DAY_MS - DAY_MS);
    }
  });

  it("keeps article updates inside the recent window", () => {
    for (const article of kb.articles) {
      const updated = parseEsDate(article.updatedAt).getTime();
      expect(updated).toBeGreaterThanOrEqual(daysAgo(42).getTime() - DAY_MS);
      expect(updated).toBeLessThanOrEqual(daysAgo(1).getTime() + DAY_MS);
    }
  });

  it("formats dates in es-BO over UTC regardless of host timezone", () => {
    const date = daysAgo(9);
    expect(formatEs(date)).toBe(
      date.toLocaleDateString("es-BO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
    );
  });
});

describe("demo-data review queue", () => {
  it("only queues articles that are not published", () => {
    const orgs = createOrganizations(createDemoFaker(seedFor("q.orgs")));
    const authors = createAuthors(createDemoFaker(seedFor("q.authors")), {
      organizations: orgs,
    });
    const articles = createArticles(createDemoFaker(seedFor("q.articles")), {
      authors,
    });
    const queue = createReviewQueue(createDemoFaker(seedFor("q.queue")), {
      articles,
      authors,
    });
    for (const item of queue) {
      expect(item.article.status).not.toBe("Publicado");
    }
    expect(queue.length).toBe(
      articles.filter((a) => a.status !== "Publicado").length,
    );
  });
});
