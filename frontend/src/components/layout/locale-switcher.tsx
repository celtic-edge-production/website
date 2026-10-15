"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Link, type Href } from "@/i18n/navigation";
import { matchPathname } from "@/i18n/match-pathname";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * Sélecteur de langue en simples liens `<a>` : fonctionne sans JavaScript
 * et pointe vers l'URL traduite de la page courante (ex. /fr/jeux/x ↔ /en/games/x).
 */
export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations("LocaleSwitcher");
  const locale = useLocale();
  // URL réelle (avec préfixe de langue), disponible aussi au prérendu
  const route = matchPathname(usePathname());
  const href = (route ? { pathname: route.pathname, params: route.params } : "/") as Href;

  return (
    <ul aria-label={t("label")} className={cn("flex items-center gap-1", className)}>
      {routing.locales.map((cur) => (
        <li key={cur}>
          <Link
            href={href}
            locale={cur}
            hrefLang={cur}
            lang={cur}
            aria-current={cur === locale ? "true" : undefined}
            title={t("switchTo", { locale: cur })}
            className={cn(
              "px-2 py-1 font-display text-[10px] tracking-[0.18em] uppercase transition-colors chamfer-4",
              cur === locale ? "bg-teal/12 text-teal" : "text-mist/55 hover:text-parchment",
            )}
          >
            {cur}
          </Link>
        </li>
      ))}
    </ul>
  );
}
