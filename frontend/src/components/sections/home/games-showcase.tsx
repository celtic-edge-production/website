import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { ComingSoonCard, GameCard } from "@/components/shared/game-card";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Game, UpcomingGame } from "@/content";
import { cn } from "@/lib/utils";

/** Emplacements de la colonne latérale (sous le jeu mis en avant). */
const SIDE_SLOTS = 2;

/**
 * Vitrine des créations : le premier jeu annoncé en grand, puis les suivants
 * et les projets non annoncés (« Projet 0X — À venir ») dans la colonne latérale.
 */
export async function GamesShowcase({
  games,
  upcoming,
}: {
  games: Game[];
  upcoming: UpcomingGame[];
}) {
  const t = await getTranslations("HomePage.games");
  const [featured, ...others] = games;
  const secondary = others.slice(0, SIDE_SLOTS);
  const placeholders = upcoming.slice(0, SIDE_SLOTS - secondary.length);
  const hasSide = secondary.length + placeholders.length > 0;

  if (!featured && placeholders.length === 0) return null;

  return (
    <Container as="section" className="py-24 md:py-32">
      <Reveal className="mb-14 flex flex-wrap items-end justify-between gap-5">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
        <ArrowLink href="/jeux">{t("cta")}</ArrowLink>
      </Reveal>
      <div className="grid gap-5 md:grid-cols-3">
        {featured && (
          <Reveal delay={0.05} className={cn(hasSide ? "md:col-span-2" : "md:col-span-3")}>
            <GameCard game={featured} size="large" />
          </Reveal>
        )}
        {hasSide && (
          <Reveal delay={0.12} className="flex flex-col gap-5">
            {secondary.map((game) => (
              <GameCard key={game.slug} game={game} />
            ))}
            {placeholders.map((project) => (
              <ComingSoonCard key={project.number} index={project.number} />
            ))}
          </Reveal>
        )}
      </div>
    </Container>
  );
}
