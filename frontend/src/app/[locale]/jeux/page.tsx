import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InfoIcon } from "@/components/brand/icons";
import { Container } from "@/components/shared/container";
import { ComingSoonCard, GameCard } from "@/components/shared/game-card";
import { PageBanner } from "@/components/shared/page-banner";
import { Panel } from "@/components/shared/panel";
import { Reveal } from "@/components/shared/reveal";
import { getGames, getUpcomingGames } from "@/content";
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
      <PageBanner eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />

      <Container as="section" className="py-20 md:py-28">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game, i) => (
            <Reveal as="li" key={game.slug} delay={i * 0.08} className="h-full">
              <GameCard game={game} />
            </Reveal>
          ))}
          {upcoming.map((project, i) => (
            <Reveal
              as="li"
              key={`upcoming-${project.number}`}
              delay={(games.length + i) * 0.08}
              className="h-full"
            >
              <ComingSoonCard index={project.number} variant="full" />
            </Reveal>
          ))}
        </ul>

        <Reveal delay={0.3} className="mt-16">
          <Panel className="flex items-center gap-4 border-copper/14 px-7 py-5">
            <InfoIcon className="shrink-0 text-copper" />
            <p className="text-xs leading-relaxed text-mist/55">{t("note")}</p>
          </Panel>
        </Reveal>
      </Container>
    </>
  );
}
