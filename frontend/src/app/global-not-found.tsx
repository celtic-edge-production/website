import type { Metadata } from "next";
import { caesar, lato } from "@/fonts";
import { routing } from "@/i18n/routing";
import "./globals.css";

/**
 * 404 des URLs hors du segment [locale] (rare : le proxy préfixe la langue, et les adresses
 * inconnues sous une langue passent par `[locale]/[...rest]`). Pas de traductions ici :
 * même apparence que la page 404 du site, en français, avec un lien `<a>` natif.
 */
export const metadata: Metadata = {
  title: "404 — Celtic Edge",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang={routing.defaultLocale} className={`${caesar.variable} ${lato.variable}`}>
      <body className="flex min-h-svh flex-col items-center justify-center px-5 text-center">
        <p
          aria-hidden="true"
          className="font-display text-8xl leading-none text-copper md:text-9xl"
        >
          404
        </p>
        <h1 className="mt-6 font-display text-3xl text-parchment md:text-4xl">Page introuvable</h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-mist">
          Elle n&apos;existe pas ou a été déplacée.
        </p>
        <a
          href={`/${routing.defaultLocale}`}
          className="mt-9 bg-teal px-6 py-3 font-display text-[13px] tracking-[0.12em] text-ink-deep uppercase chamfer-8 hover:bg-teal-light"
        >
          Retour à l&apos;accueil
        </a>
      </body>
    </html>
  );
}
