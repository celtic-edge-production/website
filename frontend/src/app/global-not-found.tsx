import type { Metadata } from "next";
import { Blade } from "@/components/brand/blade";
import { cinzel, inter } from "@/fonts";
import { routing } from "@/i18n/routing";
import "./globals.css";

/**
 * 404 des URLs hors du segment [locale] (rare : le proxy préfixe la langue).
 * Pas d'accès aux traductions ici : contenu bilingue minimal, liens `<a>` natifs.
 */
export const metadata: Metadata = {
  title: "404 — Celtic Edge",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang={routing.defaultLocale} className={`${cinzel.variable} ${inter.variable}`}>
      <body className="flex min-h-svh flex-col items-center justify-center gap-6 px-5 text-center">
        <Blade size={32} />
        <p className="font-display text-7xl leading-none text-teal/20">404</p>
        <h1 className="font-display text-2xl text-parchment">
          Page introuvable <span className="text-mist/40">·</span> Page not found
        </h1>
        <nav className="flex gap-4">
          {routing.locales.map((locale) => (
            <a
              key={locale}
              href={`/${locale}`}
              hrefLang={locale}
              className="bg-teal px-6 py-3 font-display text-[11px] tracking-[0.2em] text-ink-deep uppercase chamfer-8 hover:bg-teal-light"
            >
              {locale === "fr" ? "Accueil" : "Home"}
            </a>
          ))}
        </nav>
      </body>
    </html>
  );
}
