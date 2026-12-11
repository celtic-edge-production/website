/**
 * Paramètre fictif renvoyé quand une collection est vide : `ensureStatic` exige au moins
 * une valeur par segment dynamique. La page correspondante répond 404 (`notFound()`).
 */
export const PLACEHOLDER_SLUG = "__aucun-contenu__";

export function slugParams(slugs: string[]): { slug: string }[] {
  return (slugs.length > 0 ? slugs : [PLACEHOLDER_SLUG]).map((slug) => ({ slug }));
}
