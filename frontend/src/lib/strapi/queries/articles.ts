import "server-only";
import type { AppLocale } from "@/i18n/routing";
import { strapiFetch, strapiFetchAll } from "../client";
import type { StrapiArticle } from "../content-types";

const TAGS = ["strapi:article"];
const SORT = ["date:desc", "createdAt:desc"];
const media = { fields: ["url", "alternativeText", "width", "height", "mime"] };

const LIST_FIELDS = ["title", "slug", "excerpt", "category", "date", "updatedAt"];
const LIST_POPULATE = {
  cover: media,
  game: { fields: ["slug", "title", "announced"] },
};

interface ArticleFilters {
  gameSlug?: string;
  excludeSlug?: string;
  limit?: number;
}

function buildFilters({ gameSlug, excludeSlug }: ArticleFilters) {
  return {
    ...(gameSlug ? { game: { slug: { $eq: gameSlug } } } : {}),
    ...(excludeSlug ? { slug: { $ne: excludeSlug } } : {}),
  };
}

/** Liste d'articles (sans le contenu Markdown) — cartes, sitemap. */
export async function fetchArticles(locale: AppLocale, filters: ArticleFilters = {}) {
  const query = {
    locale,
    fields: LIST_FIELDS,
    filters: buildFilters(filters),
    sort: SORT,
    populate: LIST_POPULATE,
  };

  if (filters.limit) {
    const response = await strapiFetch<StrapiArticle[]>("/articles", {
      query: { ...query, pagination: { pageSize: filters.limit } },
      tags: TAGS,
    });
    return response?.data ?? [];
  }
  return strapiFetchAll<StrapiArticle>("/articles", { query, tags: TAGS });
}

export async function fetchArticleBySlug(locale: AppLocale, slug: string) {
  const response = await strapiFetch<StrapiArticle[]>("/articles", {
    query: {
      locale,
      filters: { slug: { $eq: slug } },
      populate: {
        cover: media,
        // Encart « devlog lié » : visuel et campagne du jeu
        game: {
          fields: ["slug", "title", "announced", "gamefoundUrl"],
          populate: { cover: media },
        },
        seo: { populate: { shareImage: media } },
      },
      pagination: { pageSize: 1 },
    },
    tags: TAGS,
  });
  return response?.data[0] ?? null;
}
