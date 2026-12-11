/**
 * Images de démonstration de la maquette (Unsplash). Elles seront remplacées par les médias
 * Strapi ; le domaine est autorisé dans `next.config.ts` (images.remotePatterns).
 */
export function unsplash(id: string, width: number, height: number): string {
  return `https://images.unsplash.com/${id}?w=${width}&h=${height}&fit=crop&auto=format&q=80`;
}
