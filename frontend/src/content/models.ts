import "server-only";
import type { StaticImageData } from "next/image";
import { markdownToText, slugify } from "@/lib/markdown";
import {
  getStrapiMediaUrl,
  getStrapiPublicMediaUrl,
  type SharedSeo,
  type StrapiArticle,
  type StrapiFaqItem,
  type StrapiLegalDocument,
  type StrapiPartner,
  type StrapiGame,
  type StrapiMedia,
  type StrapiStorePlatform,
  type StrapiTeamMember,
} from "@/lib/strapi";

/**
 * Modèles d'affichage du site et conversion depuis les réponses Strapi.
 * Les composants ne dépendent que de ces types, jamais du format brut de l'API.
 */

export interface ImageAsset {
  /** URL absolue (média Strapi, adresse interne) ou image importée localement — pour `next/image` */
  src: string | StaticImageData;
  /** URL publique de l'image (liens, partage) ; absente pour une image importée localement */
  href?: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface Seo {
  title: string | null;
  description: string | null;
  image: ImageAsset | null;
}

// ─── Jeux ──────────────────────────────────────────────────────────────────

export type GameStatus = StrapiGame["releaseStatus"];
export type StorePlatform = StrapiStorePlatform;
export type GamePlatform = "pc" | "console" | "mobile";

export interface StoreLink {
  platform: StorePlatform;
  /** `null` = plateforme annoncée, page boutique pas encore en ligne */
  url: string | null;
}

export interface Trailer {
  /** URL d'origine (YouTube, Vimeo…) */
  url: string;
  /** URL intégrable en iframe, ou `null` si la plateforme n'est pas reconnue */
  embedUrl: string | null;
}

/** Élément de la galerie d'un jeu : capture, vidéo envoyée dans Strapi ou vidéo YouTube / Vimeo. */
export type GalleryItem =
  | ({ type: "image" } & ImageAsset)
  | { type: "video"; src: string; alt: string }
  | { type: "embed"; embedUrl: string; url: string; thumbnail: string | null; alt: string };

export interface Game {
  slug: string;
  title: string;
  status: GameStatus;
  /** Date ISO, ou `null` si non communiquée */
  releaseDate: string | null;
  pitch: string;
  tagline: string;
  /** Présentation en Markdown */
  description: string;
  tags: string[];
  cover: ImageAsset | null;
  /** Déduites des boutiques renseignées */
  platforms: GamePlatform[];
  trailer: Trailer | null;
  gamefoundUrl: string | null;
  pressKitUrl: string | null;
  storeLinks: StoreLink[];
  features: { title: string; description: string }[];
  gallery: GalleryItem[];
  techInfo: { platforms: string; languages: string; developer: string; publisher: string };
  seo: Seo | null;
}

/** Jeu en préparation : affiché uniquement comme « Projet 0X — À venir ». */
export interface UpcomingGame {
  /** Numéro de projet (rang parmi tous les jeux, triés par `sortOrder`) */
  number: number;
}

// ─── Blog ──────────────────────────────────────────────────────────────────

export type ArticleCategory = StrapiArticle["category"];

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  /** Date de publication affichée (ISO) */
  publishedAt: string;
  updatedAt: string | null;
  cover: ImageAsset | null;
  /** Jeu lié (seulement s'il est annoncé) */
  game: LinkedGame | null;
  seo: Seo | null;
}

export interface LinkedGame {
  slug: string;
  title: string;
  /** Renseignés sur la page article uniquement */
  cover: ImageAsset | null;
  gamefoundUrl: string | null;
}

export interface ArticleWithContent extends Article {
  /** Corps de l'article en Markdown */
  content: string;
  readingTime: number;
}

// ─── Équipe ────────────────────────────────────────────────────────────────

export type SocialPlatform = StrapiTeamMember["links"][number]["platform"];

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
}

export interface TeamMember {
  name: string;
  initials: string;
  photo: ImageAsset | null;
  role: string;
  quote: string | null;
  links: SocialLink[];
}

// ─── FAQ ───────────────────────────────────────────────────────────────────

export type FaqCategory = StrapiFaqItem["category"];

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  /** Réponse en Markdown */
  answer: string;
  /** Réponse en texte brut (recherche, JSON-LD) */
  answerText: string;
}

// ─── Pages légales ─────────────────────────────────────────────────────────

export interface LegalSection {
  /** Ancre (`#hebergement`) dérivée du titre */
  id: string;
  title: string;
  /** Markdown */
  content: string;
}

export interface LegalDocument {
  title: string;
  description: string;
  /** Date ISO */
  lastUpdated: string;
  sections: LegalSection[];
  seo: Seo | null;
}

// ─── Partenaires ───────────────────────────────────────────────────────────

export interface Partner {
  name: string;
  /** Logo ; à défaut, le nom est affiché */
  logo: ImageAsset | null;
  /** Site du partenaire (optionnel) */
  url: string | null;
}

// ─── Conversions ───────────────────────────────────────────────────────────

export function toImage(
  media: StrapiMedia | null | undefined,
  fallbackAlt: string,
): ImageAsset | null {
  const src = getStrapiMediaUrl(media?.url);
  if (!media || !src) return null;
  return {
    src,
    href: getStrapiPublicMediaUrl(media.url) ?? undefined,
    alt: media.alternativeText || fallbackAlt,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
  };
}

function toSeo(seo: SharedSeo | null | undefined, fallbackAlt: string): Seo | null {
  if (!seo) return null;
  return {
    title: seo.metaTitle || null,
    description: seo.metaDescription || null,
    image: toImage(seo.shareImage, fallbackAlt),
  };
}

const PLATFORM_BY_STORE: Record<StorePlatform, GamePlatform> = {
  steam: "pc",
  "epic-games": "pc",
  xbox: "console",
  playstation: "console",
  "nintendo-eshop": "console",
  "google-play": "mobile",
  "app-store": "mobile",
};

/** Convertit une URL YouTube / Vimeo en URL intégrable (mode respectueux de la vie privée). */
export function toTrailer(url: string | null | undefined): Trailer | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = parsed.pathname.slice(1);
    else if (host.endsWith("youtube.com")) {
      id =
        parsed.searchParams.get("v") ??
        parsed.pathname.match(/\/(?:embed|shorts)\/([^/]+)/)?.[1] ??
        null;
    }
    if (id) return { url, embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };

    const vimeo = host === "vimeo.com" ? parsed.pathname.match(/^\/(\d+)/)?.[1] : null;
    if (vimeo) return { url, embedUrl: `https://player.vimeo.com/video/${vimeo}?dnt=1` };
  } catch {
    // URL invalide : traitée comme non intégrable
  }
  return { url, embedUrl: null };
}

/** Galerie dans l'ordre de Steam : les vidéos (liens puis fichiers), ensuite les captures. */
function toGallery(game: StrapiGame): GalleryItem[] {
  const label = (i: number) => `${game.title} — ${i + 1}`;

  const embeds = (game.videoLinks ?? []).flatMap(({ url }, i): GalleryItem[] => {
    const video = toTrailer(url);
    if (!video?.embedUrl) return [];
    const youtubeId = video.embedUrl.match(/youtube-nocookie\.com\/embed\/([\w-]+)/)?.[1];
    return [
      {
        type: "embed",
        embedUrl: video.embedUrl,
        url,
        thumbnail: youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg` : null,
        alt: label(i),
      },
    ];
  });

  const files = (game.gallery ?? []).flatMap((media, i): GalleryItem[] => {
    if (media.mime?.startsWith("video/")) {
      const src = getStrapiPublicMediaUrl(media.url);
      return src ? [{ type: "video", src, alt: media.alternativeText || label(i) }] : [];
    }
    const image = toImage(media, label(i));
    return image ? [{ type: "image", ...image }] : [];
  });

  return [
    ...embeds,
    ...files.filter((item) => item.type === "video"),
    ...files.filter((item) => item.type === "image"),
  ];
}

export function toGame(game: StrapiGame): Game {
  const storeLinks = (game.storeLinks ?? []).map(({ platform, url }) => ({
    platform,
    url: url || null,
  }));
  const platforms = [...new Set(storeLinks.map((s) => PLATFORM_BY_STORE[s.platform]))];

  return {
    slug: game.slug,
    title: game.title,
    status: game.releaseStatus,
    releaseDate: game.releaseDate,
    pitch: game.pitch ?? "",
    tagline: game.tagline ?? "",
    description: game.description ?? "",
    tags: (game.tags ?? []).map((t) => t.label),
    cover: toImage(game.cover, game.title),
    platforms: (["pc", "console", "mobile"] as const).filter((p) => platforms.includes(p)),
    trailer: toTrailer(game.trailerUrl),
    gamefoundUrl: game.gamefoundUrl || null,
    pressKitUrl: getStrapiPublicMediaUrl(game.pressKit?.url),
    storeLinks,
    features: (game.features ?? []).map(({ title, description }) => ({ title, description })),
    gallery: toGallery(game),
    techInfo: {
      platforms: game.techInfo?.platforms ?? "",
      languages: game.techInfo?.languages ?? "",
      developer: game.techInfo?.developer ?? "",
      publisher: game.techInfo?.publisher ?? "",
    },
    seo: toSeo(game.seo, game.title),
  };
}

export function toArticle(article: StrapiArticle): Article {
  return {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    category: article.category,
    publishedAt: article.date,
    updatedAt: article.updatedAt ?? null,
    cover: toImage(article.cover, article.title),
    game: article.game?.announced
      ? {
          slug: article.game.slug,
          title: article.game.title,
          cover: toImage(article.game.cover, article.game.title),
          gamefoundUrl: article.game.gamefoundUrl || null,
        }
      : null,
    seo: toSeo(article.seo, article.title),
  };
}

/** Temps de lecture estimé (≈ 200 mots/minute), Markdown compris. */
export function readingTime(markdown: string): number {
  const words = markdown
    .replace(/[#>*_`[\]()!-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function toArticleWithContent(article: StrapiArticle): ArticleWithContent {
  return {
    ...toArticle(article),
    content: article.content,
    readingTime: readingTime(article.content),
  };
}

export function toTeamMember(member: StrapiTeamMember): TeamMember {
  const name = `${member.firstName} ${member.lastName}`.trim();
  return {
    name,
    initials: `${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`.toUpperCase(),
    photo: toImage(member.photo, name),
    role: member.role,
    quote: member.quote,
    links: (member.links ?? []).map(({ platform, url }) => ({ platform, url })),
  };
}

export function toFaqItem(item: StrapiFaqItem): FaqItem {
  return {
    id: item.documentId,
    category: item.category,
    question: item.question,
    answer: item.answer,
    answerText: markdownToText(item.answer),
  };
}

export function toLegalDocument(doc: StrapiLegalDocument): LegalDocument {
  const used = new Set<string>();
  const sections = (doc.sections ?? []).map((section, i) => {
    // Ancre unique, même si deux sections portent le même titre
    let id = slugify(section.title) || `section-${i + 1}`;
    if (used.has(id)) id = `${id}-${i + 1}`;
    used.add(id);
    return { id, title: section.title, content: section.content };
  });

  return {
    title: doc.title,
    description: doc.description,
    lastUpdated: doc.lastUpdated,
    sections,
    seo: toSeo(doc.seo, doc.title),
  };
}

export function toPartner(partner: StrapiPartner): Partner {
  return {
    name: partner.name,
    logo: toImage(partner.logo, partner.name),
    url: partner.url || null,
  };
}
