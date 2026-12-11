import type { StrapiDocument, StrapiMedia } from "./types";

/**
 * Miroir TypeScript des content-types déclarés dans `backend/src`
 * (réponses REST pour une locale donnée). À tenir synchronisé avec les schémas Strapi.
 */

/** Composant `shared.seo` */
export interface SharedSeo {
  id: number;
  metaTitle: string;
  metaDescription: string;
  shareImage: StrapiMedia | null;
}

/** Composant `shared.social-link` */
export interface SharedSocialLink {
  id: number;
  platform:
    "portfolio" | "linkedin" | "instagram" | "facebook" | "x" | "bluesky" | "tiktok" | "reddit";
  url: string;
}

/** Single type `global` */
export interface Global extends StrapiDocument {
  siteName: string;
  siteDescription: string;
  defaultSeo: SharedSeo | null;
  /** Vidéo de fond du hero de l'accueil ; sans elle, le puits de lumière */
  heroVideo?: StrapiMedia | null;
}

// ─── Jeux ──────────────────────────────────────────────────────────────────

export type StrapiStorePlatform =
  "steam" | "epic-games" | "xbox" | "playstation" | "nintendo-eshop" | "google-play" | "app-store";

export interface StrapiGame extends StrapiDocument {
  title: string;
  slug: string;
  announced: true;
  sortOrder: number | null;
  releaseStatus: "dev" | "soon" | "released";
  releaseDate: string | null;
  pitch: string | null;
  tagline: string | null;
  description: string | null;
  tags: { id: number; label: string }[];
  cover: StrapiMedia | null;
  trailerUrl: string | null;
  gamefoundUrl: string | null;
  storeLinks: { id: number; platform: StrapiStorePlatform; url: string | null }[];
  features: { id: number; title: string; description: string }[];
  /** Vidéos YouTube / Vimeo de la galerie */
  videoLinks?: { id: number; url: string }[] | null;
  /** Images et vidéos envoyées dans Strapi */
  gallery: StrapiMedia[] | null;
  techInfo: {
    platforms: string | null;
    languages: string | null;
    developer: string | null;
    publisher: string | null;
  } | null;
  pressKit: StrapiMedia | null;
  seo: SharedSeo | null;
}

/** Jeu non annoncé : l'API masque tout sauf ces champs (voir backend/src/api/game/controllers). */
export interface StrapiUnannouncedGame {
  id: number;
  documentId: string;
  announced: false;
  sortOrder: number | null;
}

// ─── Blog ──────────────────────────────────────────────────────────────────

export interface StrapiArticle extends StrapiDocument {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: "devlog" | "studio" | "announcement" | "event";
  date: string;
  cover: StrapiMedia | null;
  /** `cover` et `gamefoundUrl` : seulement sur la page article (encart « devlog lié ») */
  game:
    | (Pick<StrapiGame, "slug" | "title" | "announced"> &
        Partial<Pick<StrapiGame, "cover" | "gamefoundUrl">>)
    | null;
  seo: SharedSeo | null;
}

// ─── Équipe ────────────────────────────────────────────────────────────────

export interface StrapiTeamMember extends StrapiDocument {
  firstName: string;
  lastName: string;
  photo: StrapiMedia | null;
  role: string;
  quote: string | null;
  links: SharedSocialLink[];
  sortOrder: number | null;
}

// ─── FAQ et pages légales ──────────────────────────────────────────────────

export interface StrapiFaqItem extends StrapiDocument {
  question: string;
  /** Markdown */
  answer: string;
  category: "before" | "process" | "rights";
  sortOrder: number | null;
}

/** Single types `legal-notice` et `privacy-policy` (même schéma) */
export interface StrapiLegalDocument extends StrapiDocument {
  title: string;
  description: string;
  /** Date ISO affichée « Mis à jour » */
  lastUpdated: string;
  /** Composant répétable `legal.section` (contenu en Markdown) */
  sections: { id: number; title: string; content: string }[];
  seo: SharedSeo | null;
}

// ─── Partenaires ───────────────────────────────────────────────────────────

/** Collection `partner` (non traduite) */
export interface StrapiPartner extends StrapiDocument {
  name: string;
  logo: StrapiMedia | null;
  url: string | null;
  sortOrder: number | null;
}
