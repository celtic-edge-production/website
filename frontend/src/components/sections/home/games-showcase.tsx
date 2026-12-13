import { getTranslations } from "next-intl/server";
import { GameFeature } from "@/components/sections/games/game-feature";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Game, UpcomingGame } from "@/content";
import { withHash } from "@/i18n/navigation";

/**
 * Vitrine des créations : le premier jeu annoncé en bande pleine largeur (comme le catalogue),
 * puis une ligne pour les projets non annoncés.
 */
export async function GamesShowcase({
  games,
  upcoming,
}: {
  games: Game[];
  upcoming: UpcomingGame[];
}) {
  const [t, tGames] = await Promise.all([
    getTranslations("HomePage.games"),
    getTranslations("GamesPage"),
  ]);
  const featured = games[0];

  if (!featured && upcoming.length === 0) return null;

  return (
    <Container as="section" className="py-24 md:py-32">
      <Reveal className="mb-14 flex flex-wrap items-end justify-between gap-5">
        <SectionHeading title={t("title")} />
        <ArrowLink href="/jeux">{t("cta")}</ArrowLink>
      </Reveal>
      {featured && (
        <Reveal delay={0.05}>
          <GameFeature game={featured} />
        </Reveal>
      )}
      {upcoming.length > 0 && (
        <Reveal
          delay={0.12}
          className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-copper/15 pt-8 sm:flex-row sm:items-center"
        >
          <p className="text-base text-mist">{tGames("upcoming", { count: upcoming.length })}</p>
          <ArrowLink href={withHash("/", "newsletter")}>{tGames("upcomingCta")}</ArrowLink>
        </Reveal>
      )}
    </Container>
  );
}
