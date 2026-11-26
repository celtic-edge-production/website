import { getTranslations } from "next-intl/server";
import { CoverImage } from "@/components/shared/cover-image";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import type { LinkedGame } from "@/content";
import { Link } from "@/i18n/navigation";

/** Encart en fin de devlog : invite à découvrir le jeu lié (et à soutenir sa campagne). */
export async function LinkedGameCallout({ game }: { game: LinkedGame }) {
  const t = await getTranslations("ArticlePage.linkedGame");

  return (
    <Reveal className="mt-12">
      <aside
        aria-label={t("label", { title: game.title })}
        className="relative overflow-hidden border-2 border-copper/30 bg-surface px-6 py-8 chamfer-10 sm:px-9 sm:py-9"
      >
        <div aria-hidden="true" className="absolute inset-0 opacity-15">
          <CoverImage image={game.cover} sizes="768px" className="brightness-55 saturate-55" />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-surface via-surface/95 to-ink/65"
        />
        <div className="relative max-w-2xl">
          <SectionHeading
            eyebrow={t("eyebrow", { title: game.title })}
            title={t("title")}
            size="compact"
          />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-mist">
            {t("description", { title: game.title })}
            {game.gamefoundUrl && ` ${t("gamefoundDescription")}`}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href={{ pathname: "/jeux/[slug]", params: { slug: game.slug } }}>
                {t("cta", { title: game.title })}
              </Link>
            </Button>
            {game.gamefoundUrl && (
              <Button asChild className="w-full sm:w-auto">
                <a href={game.gamefoundUrl} target="_blank" rel="noopener noreferrer">
                  {t("gamefound")}
                </a>
              </Button>
            )}
          </div>
        </div>
      </aside>
    </Reveal>
  );
}
