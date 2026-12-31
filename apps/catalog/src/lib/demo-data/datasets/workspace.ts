import { createDemoFaker } from "../faker";
import { seedFor } from "../config";
import { createAuthors } from "../generators/authors";
import { createOrganizations } from "../generators/organizations";
import { createSources } from "../generators/sources";
import { createArticles } from "../generators/articles";
import { createAssets } from "../generators/assets";
import { createConversations } from "../generators/conversations";
import {
  createRecentActivity,
  createReviewQueue,
} from "../generators/editorial";
import { createProposals } from "../generators/proposals";
import { createAuditEvents } from "../generators/audit";

export interface Workspace {
  authors: ReturnType<typeof createAuthors>;
  organizations: ReturnType<typeof createOrganizations>;
  sources: ReturnType<typeof createSources>;
  articles: ReturnType<typeof createArticles>;
  assets: ReturnType<typeof createAssets>;
  conversations: ReturnType<typeof createConversations>;
  reviewQueue: ReturnType<typeof createReviewQueue>;
  recentActivity: ReturnType<typeof createRecentActivity>;
  proposals: ReturnType<typeof createProposals>;
  audit: ReturnType<typeof createAuditEvents>;
}

/**
 * Editorial workspace: users, teams, conversations, documents and the
 * review queue the scenarios render side by side.
 */
export function createWorkspace(): Workspace {
  const domain = "workspace";
  // Entities share the knowledge-base seeds so every scenario describes the
  // same world; workspace-only collections get their own isolated seeds.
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
  const conversations = createConversations(
    createDemoFaker(seedFor(`${domain}.conversations`)),
    { authors },
  );
  const reviewQueue = createReviewQueue(
    createDemoFaker(seedFor(`${domain}.review-queue`)),
    { articles, authors },
  );
  const proposals = createProposals(
    createDemoFaker(seedFor(`${domain}.proposals`)),
    { authors, articles },
  );
  const audit = createAuditEvents(createDemoFaker(seedFor(`${domain}.audit`)), {
    authors,
  });
  const recentActivity = createRecentActivity({
    articles,
    authors,
    sources,
    reviewQueue,
  });
  return {
    authors,
    organizations,
    sources,
    articles,
    assets,
    conversations,
    reviewQueue,
    proposals,
    audit,
    recentActivity,
  };
}

export const workspace = createWorkspace();
