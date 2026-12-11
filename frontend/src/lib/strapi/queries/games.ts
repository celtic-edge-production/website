import "server-only";
import type { AppLocale } from "@/i18n/routing";
import { strapiFetch, strapiFetchAll } from "../client";
import type { StrapiGame, StrapiUnannouncedGame } from "../content-types";

const TAGS = ["strapi:game"];
const SORT = ["sortOrder:asc", "releaseDate:desc", "title:asc"];

const media = { fields: ["url", "alternativeText", "width", "height", "mime"] };

/** Population complète d'un jeu annoncé (fiche jeu). */
const GAME_POPULATE = {
  tags: true,
  cover: media,
  storeLinks: true,
  features: true,
  gallery: media,
  videoLinks: true,
  techInfo: true,
  pressKit: { fields: ["url", "name", "mime", "size"] },
  seo: { populate: { shareImage: media } },
};

/** Jeux annoncés et publiés, triés par `sortOrder`. */
export function fetchAnnouncedGames(locale: AppLocale) {
  return strapiFetchAll<StrapiGame>("/games", {
    query: { locale, filters: { announced: { $eq: true } }, sort: SORT, populate: GAME_POPULATE },
    tags: TAGS,
  });
}

export async function fetchGameBySlug(locale: AppLocale, slug: string) {
  const response = await strapiFetch<StrapiGame[]>("/games", {
    query: {
      locale,
      filters: { slug: { $eq: slug }, announced: { $eq: true } },
      populate: GAME_POPULATE,
      pagination: { pageSize: 1 },
    },
    tags: TAGS,
  });
  return response?.data[0] ?? null;
}

/** Ordre de tous les jeux (annoncés ou non) : sert à numéroter les « Projet 0X ». */
export function fetchGameSlots(locale: AppLocale) {
  return strapiFetchAll<StrapiGame | StrapiUnannouncedGame>("/games", {
    query: { locale, fields: ["announced", "sortOrder", "slug"], sort: SORT },
    tags: TAGS,
  });
}
