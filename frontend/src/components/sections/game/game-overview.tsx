import { getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "@/components/brand/icons";
import { MarkdownContent } from "@/components/shared/markdown";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Game } from "@/content";
import { cn } from "@/lib/utils";

const frameClass = "aspect-video w-full chamfer-10";
const placeholderClass = cn(
  frameClass,
  "flex items-center justify-center gap-2 border-2 border-copper/18 bg-surface font-display text-xs tracking-[0.2em] uppercase",
);

/** Présentation du jeu (Markdown) + lecteur de la bande-annonce (YouTube / Vimeo intégré). */
export async function GameOverview({ game }: { game: Game }) {
  const t = await getTranslations("GamePage.overview");
  const trailer = game.trailer;

  return (
    <section className="py-20 md:py-24">
      <Reveal className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading eyebrow={t("eyebrow")} title={game.title} />
          {game.description && (
            <MarkdownContent className="mt-6">{game.description}</MarkdownContent>
          )}
        </div>
        <div className="flex items-center justify-center">
          {trailer?.embedUrl ? (
            <div className={cn(frameClass, "overflow-hidden border-2 border-copper/24 bg-ink")}>
              <iframe
                src={trailer.embedUrl}
                title={t("trailerTitle", { title: game.title })}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                // Sans référent, YouTube refuse la lecture intégrée (erreur 153)
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="size-full"
              />
            </div>
          ) : trailer ? (
            // Vidéo hébergée ailleurs (non intégrable) : lien vers la source
            <a
              href={trailer.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(placeholderClass, "text-teal transition-colors hover:text-teal-light")}
            >
              {t("trailerWatch")}
              <ArrowRightIcon />
            </a>
          ) : (
            <div className={cn(placeholderClass, "text-mist/45")}>{t("trailerSoon")}</div>
          )}
        </div>
      </Reveal>
    </section>
  );
}
