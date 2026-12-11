import "server-only";
import qs from "qs";
import { routing, type AppLocale } from "@/i18n/routing";
import { env } from "@/lib/env";
import { ensureSegment, findCampaignDraft, MailError, sendCampaign } from "@/lib/mail/mailjet";
import { articleAnnouncementMail } from "@/lib/mail/templates";
import { absoluteUrl, localizedPath } from "@/lib/seo";
import type { StrapiArticle, StrapiMedia } from "@/lib/strapi";
import { LANGUAGE_PROPERTY } from "./subscribe";

/**
 * Annonce d'un article aux abonnés « Actualités », déclenchée par le webhook Strapi
 * `entry.publish` (route `/api/newsletter/article-published`).
 *
 * Une campagne Mailjet par langue publiée : liste « Actualités » filtrée sur la propriété
 * `langue` du contact, envoi immédiat. Garde-fous, dans l'ordre :
 *  1. l'article est relu dans Strapi (version publiée, on ne se fie pas au contenu du webhook) ;
 *  2. case « announceToSubscribers » décochée → pas d'annonce ;
 *  3. date de l'article de plus de `MAX_AGE_DAYS` jours → pas d'annonce (republier un ancien
 *     article pour corriger une coquille ne doit pas le renvoyer à toute la liste) ;
 *  4. une seule annonce par article et par langue : la campagne porte un marqueur dans son titre
 *     Mailjet, cherché avant tout envoi.
 */

/** Ancienneté maximale (date de l'article) pour être annoncé */
export const MAX_AGE_DAYS = 7;

const MAILJET_LOCALES: Record<AppLocale, string> = { fr: "fr_FR", en: "en_US" };

export type AnnounceResult =
  | { status: "sent"; draftId: number }
  | { status: "draft"; draftId: number; reason: "sandbox" }
  | { status: "logged" }
  | {
      status: "skipped";
      reason: "not-published" | "opted-out" | "too-old" | "already-announced";
      detail?: string;
    };

type AnnouncedArticle = Pick<
  StrapiArticle,
  "documentId" | "locale" | "title" | "slug" | "excerpt" | "category" | "date"
> & {
  announceToSubscribers: boolean | null;
  cover: Pick<StrapiMedia, "url" | "formats" | "alternativeText"> | null;
  game: { title: string } | null;
};

/** Marqueur de dédoublonnage placé dans le titre Mailjet de la campagne */
const marker = (documentId: string, locale: AppLocale) => `[article:${documentId}:${locale}]`;

/** Une annonce à la fois par article/langue (deux webhooks simultanés ne doivent pas doubler). */
const inFlight = new Map<string, Promise<AnnounceResult>>();

export function isAnnounceLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && (routing.locales as readonly string[]).includes(value);
}

export function announceArticle(documentId: string, locale: AppLocale): Promise<AnnounceResult> {
  const key = marker(documentId, locale);
  const running = inFlight.get(key);
  if (running) return running;
  const task = runAnnouncement(documentId, locale).finally(() => inFlight.delete(key));
  inFlight.set(key, task);
  return task;
}

async function runAnnouncement(documentId: string, locale: AppLocale): Promise<AnnounceResult> {
  // Sans clés Mailjet (développement) : e-mail affiché dans la console, liste non requise
  const configured = Boolean(env.mail.apiKey && env.mail.secretKey);
  const listId = env.mail.listNewsId ?? 0;
  if (configured && !listId) {
    throw new MailError("MAILJET_LIST_NEWS_ID manquant : annonce impossible.");
  }

  const article = await fetchPublishedArticle(documentId, locale);
  if (!article) return { status: "skipped", reason: "not-published" };
  if (article.announceToSubscribers === false) return { status: "skipped", reason: "opted-out" };
  if (isTooOld(article.date)) {
    return { status: "skipped", reason: "too-old", detail: `date de l'article : ${article.date}` };
  }

  const tag = marker(documentId, locale);
  if (configured) {
    const existing = await findCampaignDraft(listId, tag);
    if (existing) {
      return {
        status: "skipped",
        reason: "already-announced",
        detail: `campagne Mailjet #${existing.ID}`,
      };
    }
  }

  const mail = await articleAnnouncementMail({
    locale,
    title: article.title,
    excerpt: article.excerpt,
    category: article.category,
    gameTitle: article.game?.title,
    url: absoluteUrl(
      localizedPath(locale, { pathname: "/blog/[slug]", params: { slug: article.slug } }),
    ),
    cover: coverOf(article),
    unsubscribeUrl: `[[UNSUB_LINK_${locale.toUpperCase()}]]`,
  });

  const segmentId = configured
    ? await ensureSegment(`Celtic Edge — langue ${locale}`, `(${LANGUAGE_PROPERTY}="${locale}")`)
    : undefined;
  const title = `Article « ${article.title} » (${locale}) ${tag}`;
  const result = await sendCampaign({
    listId,
    segmentId,
    locale: MAILJET_LOCALES[locale],
    title,
    failedTitle: `[échec] Article « ${article.title} » (${locale})`,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });

  if (!result) return { status: "logged" };
  return result.sent
    ? { status: "sent", draftId: result.draftId }
    : { status: "draft", draftId: result.draftId, reason: "sandbox" };
}

/** Lecture directe (sans cache Next) de la version publiée de l'article. */
async function fetchPublishedArticle(
  documentId: string,
  locale: AppLocale,
): Promise<AnnouncedArticle | null> {
  const query = qs.stringify(
    {
      locale,
      filters: { documentId: { $eq: documentId } },
      fields: ["title", "slug", "excerpt", "category", "date", "announceToSubscribers"],
      populate: {
        cover: { fields: ["url", "formats", "alternativeText"] },
        game: { fields: ["title"] },
      },
      pagination: { pageSize: 1 },
    },
    { encodeValuesOnly: true },
  );
  const response = await fetch(`${env.strapiUrl}/api/articles?${query}`, {
    headers: {
      Accept: "application/json",
      ...(env.strapiApiToken ? { Authorization: `Bearer ${env.strapiApiToken}` } : {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Strapi ${response.status} en relisant l'article ${documentId} (${locale})`);
  }
  const { data } = (await response.json()) as { data: AnnouncedArticle[] };
  return data[0] ?? null;
}

function isTooOld(date: string): boolean {
  const published = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(published)) return true;
  return Date.now() - published > MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
}

/**
 * Couverture pour l'e-mail : format « large » ou « medium » (≈ 1000 / 750 px) plutôt que
 * l'original, en URL publique (les clients mail téléchargent l'image eux-mêmes).
 */
function coverOf(article: AnnouncedArticle) {
  const cover = article.cover;
  if (!cover) return null;
  const path = cover.formats?.large?.url ?? cover.formats?.medium?.url ?? cover.url;
  const url = /^https?:\/\//.test(path) ? path : `${env.strapiAdminUrl}${path}`;
  return { url, alt: cover.alternativeText ?? article.title };
}
