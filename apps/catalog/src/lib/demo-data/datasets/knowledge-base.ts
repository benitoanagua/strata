import { createDemoFaker } from "../faker";
import { seedFor } from "../config";
import { createAuthors } from "../generators/authors";
import { createOrganizations } from "../generators/organizations";
import { createSources } from "../generators/sources";
import { createArticles } from "../generators/articles";
import { createAssets } from "../generators/assets";

export interface KnowledgeBase {
  authors: ReturnType<typeof createAuthors>;
  organizations: ReturnType<typeof createOrganizations>;
  sources: ReturnType<typeof createSources>;
  articles: ReturnType<typeof createArticles>;
  assets: ReturnType<typeof createAssets>;
}

/**
 * Documental knowledge base: every article resolves to an existing author,
 * every asset derives from an existing source, every author belongs to an
 * existing organization.
 */
export function createKnowledgeBase(): KnowledgeBase {
  const domain = "knowledge-base";
  const organizations = createOrganizations(
    createDemoFaker(seedFor(`${domain}.organizations`)),
  );
  const authors = createAuthors(createDemoFaker(seedFor(`${domain}.authors`)), {
    organizations,
  });
  const sources = createSources(createDemoFaker(seedFor(`${domain}.sources`)));
  const articles = createArticles(
    createDemoFaker(seedFor(`${domain}.articles`)),
    { authors },
  );
  const assets = createAssets(createDemoFaker(seedFor(`${domain}.assets`)), {
    sources,
  });
  return { authors, organizations, sources, articles, assets };
}

export const knowledgeBase = createKnowledgeBase();
