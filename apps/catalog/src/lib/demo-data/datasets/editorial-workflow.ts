import { createDemoFaker } from "../faker";
import { seedFor } from "../config";
import { createAuthors } from "../generators/authors";
import { createOrganizations } from "../generators/organizations";
import { createSources } from "../generators/sources";
import { createArticles } from "../generators/articles";
import { createAssets } from "../generators/assets";
import {
  createArticleTimeline,
  createProvenanceItems,
  createRecentActivity,
  createReviewChecks,
  createReviewQueue,
  type EditorialItem,
} from "../generators/editorial";
import { createConversations } from "../generators/conversations";

export interface EditorialWorkflow {
  /** Articles enriched with their resolved author and source references. */
  editorialItems: EditorialItem[];
  featured: EditorialItem;
  reviewQueue: ReturnType<typeof createReviewQueue>;
  conversations: ReturnType<typeof createConversations>;
  timeline: ReturnType<typeof createArticleTimeline>;
  provenanceItems: ReturnType<typeof createProvenanceItems>;
  reviewChecks: ReturnType<typeof createReviewChecks>;
  recentActivity: ReturnType<typeof createRecentActivity>;
}

/**
 * Editorial pipeline: articles awaiting review, their history, provenance
 * chain and review checklist — all anchored to the same entities.
 */
export function createEditorialWorkflow(): EditorialWorkflow {
  const domain = "editorial-workflow";
  // Entity generators reuse the knowledge-base seeds so both datasets
  // describe the same world; workflow-only generators get their own.
  const organizations = createOrganizations(
    createDemoFaker(seedFor("knowledge-base.organizations")),
  );
  const authors = createAuthors(
    createDemoFaker(seedFor("knowledge-base.authors")),
    { organizations },
  );
  const sources = createSources(
    createDemoFaker(seedFor("knowledge-base.sources")),
  );
  const articles = createArticles(
    createDemoFaker(seedFor("knowledge-base.articles")),
    { authors },
  );
  const assets = createAssets(
    createDemoFaker(seedFor("knowledge-base.assets")),
    { sources },
  );
  const faker = createDemoFaker(seedFor(`${domain}.editorial`));
  const conversationsFaker = createDemoFaker(
    seedFor(`${domain}.conversations`),
  );

  const byId = new Map(authors.map((a) => [a.id, a]));
  const editorialItems: EditorialItem[] = articles.map((article, index) => ({
    ...article,
    author: byId.get(article.authorId)!,
    source: sources[index % sources.length],
  }));

  const featured = editorialItems[0];
  const reviewer = authors.find((a) => a.id !== featured.authorId)!;
  const reviewQueue = createReviewQueue(faker, { articles, authors });
  const conversations = createConversations(conversationsFaker, { authors });
  const timeline = createArticleTimeline(featured, reviewer);
  const provenanceItems = createProvenanceItems(faker, {
    featured,
    sources,
    assets,
  });
  const reviewChecks = createReviewChecks();
  const recentActivity = createRecentActivity({
    articles,
    authors,
    sources,
    reviewQueue,
  });

  return {
    editorialItems,
    featured,
    reviewQueue,
    conversations,
    timeline,
    provenanceItems,
    reviewChecks,
    recentActivity,
  };
}

export const editorialWorkflow = createEditorialWorkflow();
