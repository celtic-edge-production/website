import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { GameFeature } from "@/components/sections/games/game-feature";
import { ArrowLink } from "@/components/shared/arrow-link";
import { PageBanner } from "@/components/shared/page-banner";
import { Reveal } from "@/components/shared/reveal";
import { getGames, getUpcomingGames } from "@/content";
import { withHash } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/jeux">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "GamesPage" });
  return buildPageMetadata({
    locale,
    href: "/jeux",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function GamesPage({ params }: PageProps<"/[locale]/jeux">) {
  const locale = (await params).locale as AppLocale;
  const [t, games, upcoming] = await Promise.all([
    getTranslations("GamesPage"),
    getGames(locale),
    getUpcomingGames(locale),
  ]);

  return (
    <>
      <PageBanner title={t("title")} description={t("description")} />

      <Container as="section" className="py-20 md:py-28">
        {/* Un jeu par bande pleine largeur, côtés alternés */}
        <ul className="space-y-10">
          {games.map((game, i) => (
            <Reveal as="li" key={game.slug} delay={i * 0.08}>
              <GameFeature game={game} reverse={i % 2 === 1} />
            </Reveal>
          ))}
        </ul>

        {upcoming.length > 0 && (
          <Reveal
            delay={0.2}
            className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-copper/15 pt-8 sm:flex-row sm:items-center"
          >
            <p className="text-base text-mist">{t("upcoming", { count: upcoming.length })}</p>
            <ArrowLink href={withHash("/", "newsletter")}>{t("upcomingCta")}</ArrowLink>
          </Reveal>
        )}
      </Container>
    </>
  );
}
