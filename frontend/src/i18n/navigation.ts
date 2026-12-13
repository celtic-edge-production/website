import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Wrappers localisés de next/link et next/navigation : à utiliser partout à la place des originaux.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);

/** Destination d'un lien interne typé (chemin statique ou `{ pathname, params }`). */
export type Href = Parameters<typeof getPathname>[0]["href"];

/**
 * Lien vers une ancre d'une page (ex. `/soumettre#faq`).
 * next-intl transmet `hash` à next/link mais ne le type pas avec des `pathnames` stricts.
 */
export function withHash(pathname: Extract<Href, string>, hash: string): Href {
  return { pathname, hash } as unknown as Href;
}
