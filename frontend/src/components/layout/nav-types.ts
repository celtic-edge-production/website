import type { Href } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";

export interface NavLinkItem {
  label: string;
  href: Href;
}

/** Entrée du menu principal : lien simple ou groupe déroulant. */
export interface NavEntry {
  label: string;
  /** Destination du libellé lui-même (cliquable même sans JavaScript) */
  href: Href;
  /** Chemins internes qui rendent l'entrée « active » */
  match: AppPathname[];
  /** Sous-menu (séparateur avant l'élément si `separatorBefore`) */
  items?: (NavLinkItem & { separatorBefore?: boolean })[];
}

/** Indique si le chemin interne courant correspond à l'un des chemins donnés (ou à un sous-chemin). */
export function isActivePath(pathname: string, match: AppPathname[]): boolean {
  return match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}
