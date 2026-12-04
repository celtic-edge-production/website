import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import * as rootParams from "next/root-params";
import { FilmGrain } from "@/components/brand/ornaments";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { caesar, lato } from "@/fonts";
import { getClientMessages } from "@/i18n/client-messages";
import { routing, type AppLocale } from "@/i18n/routing";
import { env } from "@/lib/env";
import { getGlobal } from "@/lib/strapi";
import "../globals.css";

/**
 * Tout le site doit être produit au build (SSG). Le build échoue si une page
 * devient dynamique (cookies(), headers(), fetch non mis en cache…).
 */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#0d1314",
  colorScheme: "dark",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootParams.locale()) as AppLocale;
  const [t, global] = await Promise.all([getTranslations("Metadata"), getGlobal(locale)]);

  const siteName = global?.siteName ?? t("title");
  const description = global?.siteDescription ?? t("description");

  return {
    metadataBase: new URL(env.siteUrl),
    title: { default: siteName, template: `%s | ${siteName}` },
    description,
    applicationName: siteName,
    openGraph: {
      type: "website",
      siteName,
      locale,
      alternateLocale: routing.locales.filter((l) => l !== locale),
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootParams.locale();
  const [t, clientMessages] = await Promise.all([getTranslations("Common"), getClientMessages()]);

  return (
    // data-scroll-behavior : Next désactive le défilement fluide (CSS) pendant un changement de
    // page, sinon le retour en haut de page est animé et peut s'arrêter sous la bannière
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${caesar.variable} ${lato.variable}`}
    >
      {/* Les extensions de navigateur ajoutent des attributs à <body> avant l’hydratation */}
      <body className="flex min-h-svh flex-col" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:bg-teal focus:px-4 focus:py-2 focus:font-display focus:text-xs focus:text-ink-deep focus:uppercase"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider messages={clientMessages}>
          <FilmGrain />
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
