import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import qs from "qs";
import { env } from "@/lib/env";
import type { StrapiErrorBody, StrapiResponse } from "./types";

export class StrapiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly path: string,
  ) {
    super(message);
    this.name = "StrapiError";
  }
}

export interface StrapiQueryOptions {
  /** Paramètres REST Strapi (locale, populate, filters, sort, pagination…) sérialisés avec qs */
  query?: Record<string, unknown>;
  /** Tags de cache supplémentaires (ex. `strapi:article`) pour une revalidation ciblée */
  tags?: string[];
}

/** Tag commun à toutes les données Strapi : permet de tout invalider d'un coup. */
export const STRAPI_CACHE_TAG = "strapi";

/**
 * Récupère une ressource de l'API REST Strapi.
 *
 * - Mise en cache (`use cache` + profil `max`) : le résultat est figé au build (SSG)
 *   et ne change que par un nouveau build ou une revalidation à la demande (webhook).
 * - Retourne `null` sur 404 (ex. single type pas encore créé) ; lève une `StrapiError`
 *   sur toute autre erreur pour faire échouer le build plutôt que publier une page vide.
 */
export async function strapiFetch<T>(
  path: string,
  { query, tags = [] }: StrapiQueryOptions = {},
): Promise<StrapiResponse<T> | null> {
  "use cache";
  cacheLife("max");
  cacheTag(STRAPI_CACHE_TAG, ...tags);

  const search = query ? `?${qs.stringify(query, { encodeValuesOnly: true })}` : "";
  const url = `${env.strapiUrl}/api${path}${search}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/json",
        ...(env.strapiApiToken ? { Authorization: `Bearer ${env.strapiApiToken}` } : {}),
      },
    });
  } catch (cause) {
    throw new StrapiError(
      `Strapi injoignable sur ${env.strapiUrl} (${(cause as Error).message})`,
      0,
      path,
    );
  }

  if (response.status === 404) return null;

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as StrapiErrorBody | null;
    throw new StrapiError(
      `Strapi ${response.status} sur ${path} : ${body?.error?.message ?? response.statusText}${authHint(response.status)}`,
      response.status,
      path,
    );
  }

  return (await response.json()) as StrapiResponse<T>;
}

/** Message d'aide pour les erreurs d'authentification les plus fréquentes. */
function authHint(status: number): string {
  if (status === 401) {
    return " — STRAPI_API_TOKEN invalide (token supprimé, ou API_TOKEN_SALT du backend modifié depuis sa création).";
  }
  if (status === 403) {
    return env.strapiApiToken
      ? " — le token n'a pas la permission de lire cette ressource (utiliser un token « Read-only »)."
      : " — STRAPI_API_TOKEN est vide : créer un token « Read-only » dans Strapi et le renseigner dans frontend/.env.local, puis relancer Next.";
  }
  return "";
}

/**
 * Récupère toutes les pages d'une collection (pagination Strapi limitée à 100 éléments par page).
 */
export async function strapiFetchAll<T>(
  path: string,
  { query = {}, tags }: StrapiQueryOptions = {},
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const response = await strapiFetch<T[]>(path, {
      query: { ...query, pagination: { page, pageSize: 100 } },
      tags,
    });
    items.push(...(response?.data ?? []));
    const pageCount = response?.meta.pagination?.pageCount ?? 1;
    if (page >= pageCount) return items;
  }
}

/**
 * Convertit une URL de média Strapi (souvent relative, ex. `/uploads/x.webp`) en URL absolue,
 * sur l'adresse **interne** de Strapi (`STRAPI_URL`) : pour `next/image`, dont le serveur
 * télécharge lui-même l'image.
 */
export function getStrapiMediaUrl(url: string | null | undefined): string | null {
  return absoluteMediaUrl(url, env.strapiUrl);
}

/**
 * Même chose sur l'adresse **publique** de Strapi (`STRAPI_ADMIN_URL`) : pour tout ce que le
 * navigateur ou un service externe ouvre directement (liens vers l'image, kit presse, images de
 * partage Open Graph / JSON-LD). Différente de `STRAPI_URL` quand Strapi n'est joignable par le
 * site que sur un réseau interne (Docker : `http://strapi:1337`).
 */
export function getStrapiPublicMediaUrl(url: string | null | undefined): string | null {
  return absoluteMediaUrl(url, env.strapiAdminUrl);
}

function absoluteMediaUrl(url: string | null | undefined, base: string): string | null {
  if (!url) return null;
  if (/^https?:\/\//.test(url) || url.startsWith("//")) return url;
  return `${base}${url}`;
}
