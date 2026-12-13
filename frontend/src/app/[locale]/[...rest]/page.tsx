import { notFound } from "next/navigation";

/**
 * Adresses inconnues sous une langue (`/fr/nimporte-quoi`) : affiche la 404 du site
 * (`../not-found.tsx`), traduite et avec le menu, plutôt que la 404 globale.
 */
export const instant = false;

// Au moins un paramètre est exigé au build (cacheComponents)
export function generateStaticParams() {
  return [{ rest: ["404"] }];
}

export default function UnknownPage() {
  notFound();
}
