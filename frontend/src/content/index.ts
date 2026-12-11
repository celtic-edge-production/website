import "server-only";
import { getGlobal, getStrapiPublicMediaUrl } from "@/lib/strapi";
import type { AppLocale } from "@/i18n/routing";
import { fetchArticleBySlug, fetchArticles } from "@/lib/strapi/queries/articles";
import { fetchFaqItems } from "@/lib/strapi/queries/faq";
import { fetchAnnouncedGames, fetchGameBySlug, fetchGameSlots } from "@/lib/strapi/queries/games";
import { fetchLegalDocument, type LegalDocumentKind } from "@/lib/strapi/queries/legal";
import { fetchPartners } from "@/lib/strapi/queries/partners";
import { fetchTeamMembers } from "@/lib/strapi/queries/team";
import {
  toArticle,
  toArticleWithContent,
  toFaqItem,
  toGame,
  toLegalDocument,
  toPartner,
  toTeamMember,
  type Article,
  type ArticleWithContent,
  type FaqItem,
  type Game,
  type LegalDocument,
  type Partner,
  type TeamMember,
  type UpcomingGame,
} from "./models";

/**
 * Accès au contenu du site. Les pages n'importent que ce module.
 *
 * Tout le contenu éditorial vient de Strapi (lu au build, mis en cache, revalidé par webhook).
 * Les textes d'interface sont dans `messages/*.json`.
 */

export type * from "./models";
export type { LegalDocumentKind };

// ─── Accueil ───────────────────────────────────────────────────────────────

/** URL publique de la vidéo du hero, ou `null` si aucune n'est renseignée dans Strapi. */
export async function getHeroVideo(locale: AppLocale): Promise<string | null> {
  const global = await getGlobal(locale);
  return getStrapiPublicMediaUrl(global?.heroVideo?.url);
}

// ─── Jeux ──────────────────────────────────────────────────────────────────

/** Jeux annoncés (fiches publiques), dans l'ordre éditorial. */
export async function getGames(locale: AppLocale): Promise<Game[]> {
  return (await fetchAnnouncedGames(locale)).map(toGame);
}

export async function getGame(locale: AppLocale, slug: string): Promise<Game | null> {
  const game = await fetchGameBySlug(locale, slug);
  return game ? toGame(game) : null;
}

/**
 * Jeux non annoncés, réduits à leur numéro de projet (« Projet 02 »).
 * Le numéro est le rang du jeu parmi tous les jeux triés par `sortOrder`.
 */
export async function getUpcomingGames(locale: AppLocale): Promise<UpcomingGame[]> {
  const slots = await fetchGameSlots(locale);
  return slots.flatMap((game, index) => (game.announced ? [] : [{ number: index + 1 }]));
}

export async function getGameSlugs(locale: AppLocale): Promise<string[]> {
  const slots = await fetchGameSlots(locale);
  return slots.flatMap((game) => (game.announced ? [game.slug] : []));
}

// ─── Blog ──────────────────────────────────────────────────────────────────

interface ArticleQuery {
  /** Articles liés à un jeu */
  gameSlug?: string;
  /** Exclut un article (ex. l'article courant dans « Articles similaires ») */
  excludeSlug?: string;
  limit?: number;
}

export async function getArticles(locale: AppLocale, query: ArticleQuery = {}): Promise<Article[]> {
  return (await fetchArticles(locale, query)).map(toArticle);
}

export async function getArticle(
  locale: AppLocale,
  slug: string,
): Promise<ArticleWithContent | null> {
  const article = await fetchArticleBySlug(locale, slug);
  return article ? toArticleWithContent(article) : null;
}

export async function getArticleSlugs(locale: AppLocale): Promise<string[]> {
  return (await fetchArticles(locale)).map((a) => a.slug);
}

// ─── Studio ────────────────────────────────────────────────────────────────

export async function getTeamMembers(locale: AppLocale): Promise<TeamMember[]> {
  return (await fetchTeamMembers(locale)).map(toTeamMember);
}

export async function getPartners(): Promise<Partner[]> {
  return (await fetchPartners()).map(toPartner);
}

// ─── FAQ ───────────────────────────────────────────────────────────────────

export async function getFaqItems(locale: AppLocale): Promise<FaqItem[]> {
  return (await fetchFaqItems(locale)).map(toFaqItem);
}

// ─── Pages légales ─────────────────────────────────────────────────────────

/**
 * Page légale (single type Strapi). Obligatoire : son absence fait échouer le build
 * plutôt que de publier une page vide.
 */
export async function getLegalDocument(
  locale: AppLocale,
  kind: LegalDocumentKind,
): Promise<LegalDocument> {
  const doc = await fetchLegalDocument(locale, kind);
  if (!doc) {
    throw new Error(
      `Page légale « ${kind} » introuvable dans Strapi pour la langue « ${locale} » : ` +
        "la créer et la publier (Content Manager), ou lancer `pnpm --filter backend seed`.",
    );
  }
  return toLegalDocument(doc);
}
