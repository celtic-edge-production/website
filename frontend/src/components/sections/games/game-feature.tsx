import { getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "@/components/brand/icons";
import { GameStatusTag } from "@/components/shared/content-tags";
import { CoverImage } from "@/components/shared/cover-image";
import { Keyword } from "@/components/ui/tag";
import type { Game } from "@/content";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Jeu présenté en pleine largeur dans le catalogue : visuel d'un côté, présentation de l'autre. */
export async function GameFeature({ game, reverse = false }: { game: Game; reverse?: boolean }) {
  const t = await getTranslations("Common");

  return (
    <Link
      href={{ pathname: "/jeux/[slug]", params: { slug: game.slug } }}
      className="group grid overflow-hidden border-2 border-copper/18 bg-surface chamfer-12 md:grid-cols-2"
    >
      <div
        className={cn(
          "relative min-h-64 overflow-hidden bg-ink md:min-h-96",
          reverse && "md:order-2",
        )}
      >
        <CoverImage
          image={game.cover}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="brightness-75 saturate-75 transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col justify-center p-7 md:p-12">
        <div className="mb-5">
          <GameStatusTag status={game.status} />
        </div>
        <h2 className="font-display text-4xl leading-tight text-parchment transition-colors group-hover:text-teal md:text-5xl">
          {game.title}
        </h2>
        <p className="mt-2 text-base text-copper">{game.tagline}</p>
        <p className="mt-6 text-base leading-relaxed text-parchment/85">{game.pitch}</p>
        {game.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-1.5">
            {game.tags.map((tag) => (
              <Keyword key={tag}>{tag}</Keyword>
            ))}
          </div>
        )}
        <span className="mt-8 flex items-center gap-2 font-display text-xs tracking-[0.18em] text-teal uppercase">
          {t("discover")}
          <ArrowRightIcon />
        </span>
      </div>
    </Link>
  );
}
