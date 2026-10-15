import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LineDivider } from "@/components/brand/ornaments";
import { AboutSection } from "@/components/sections/home/about-section";
import { GamesShowcase } from "@/components/sections/home/games-showcase";
import { HomeHero } from "@/components/sections/home/hero";
import { LatestArticles } from "@/components/sections/home/latest-articles";
import { NewsletterSection } from "@/components/sections/home/newsletter-section";
import { PartnersMarquee } from "@/components/sections/home/partners-marquee";
import { SubmitBanner } from "@/components/sections/home/submit-banner";
import { Container } from "@/components/shared/container";
import { JsonLd } from "@/components/shared/json-ld";
import { siteConfig } from "@/config/site";
import { getArticles, getGames, getPartners, getUpcomingGames } from "@/content";
import type { AppLocale } from "@/i18n/routing";
import { absoluteUrl, buildPageMetadata, localizedPath } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "HomePage" });
  return buildPageMetadata({
    locale,
    href: "/",
    title: t("metaTitle"),
    description: t("metaDescription"),
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = (await params).locale as AppLocale;
  const [games, upcoming, articles, partners] = await Promise.all([
    getGames(locale),
    getUpcomingGames(locale),
    getArticles(locale, { limit: 3 }),
    getPartners(),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: siteConfig.name,
          url: absoluteUrl(localizedPath(locale, "/")),
          email: siteConfig.emails.general,
        }}
      />
      <HomeHero />
      <AboutSection />
      <SubmitBanner />
      <GamesShowcase games={games} upcoming={upcoming} />
      <Container>
        <LineDivider />
      </Container>
      <PartnersMarquee partners={partners} />
      <LatestArticles articles={articles} />
      <div id="newsletter">
        <NewsletterSection />
      </div>
    </>
  );
}
