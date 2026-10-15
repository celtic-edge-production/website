import { getTranslations } from "next-intl/server";
import { ArrowRightIcon, LockIcon } from "@/components/brand/icons";
import { Keyword, Tag } from "@/components/ui/tag";
import type { Game } from "@/content";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { GameStatusTag } from "./content-tags";
import { CoverImage } from "./cover-image";

/** Carte d'un jeu (accueil, catalogue). */
export async function GameCard({
  game,
  size = "default",
}: {
  game: Game;
  size?: "default" | "large";
}) {
  const t = await getTranslations("Common");
  const large = size === "large";

  return (
    <Link
      href={{ pathname: "/jeux/[slug]", params: { slug: game.slug } }}
      className="group relative flex h-full flex-col overflow-hidden border border-copper/18 bg-surface chamfer-12"
    >
      <div className={cn("relative overflow-hidden bg-ink", large ? "h-72 md:h-80" : "h-52")}>
        <CoverImage
          image={game.cover}
          sizes={
            large
              ? "(min-width: 768px) 66vw, 100vw"
              : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          }
          className="brightness-60 saturate-50 transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
        <div className="absolute top-3 left-3">
          <GameStatusTag status={game.status} />
        </div>
        <div className="absolute inset-x-0 top-0 h-px bg-teal/0 transition-colors duration-300 group-hover:bg-teal/50" />
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="mb-2 font-display text-xl text-parchment transition-colors group-hover:text-teal">
          {game.title}
        </h3>
        <p className="mb-4 flex-1 text-sm leading-relaxed text-mist">{game.pitch}</p>
        <div className="mb-4 flex flex-wrap gap-1.5">
          {game.tags.map((tag) => (
            <Keyword key={tag}>{tag}</Keyword>
          ))}
        </div>
        <span className="flex items-center gap-2 font-display text-[10px] tracking-[0.18em] text-teal uppercase">
          {t("discover")}
          <ArrowRightIcon />
        </span>
      </div>
    </Link>
  );
}

/** Emplacement d'un projet pas encore annoncé. */
export async function ComingSoonCard({
  index,
  variant = "compact",
}: {
  /** Numéro affiché (« Projet 02 ») */
  index: number;
  variant?: "compact" | "full";
}) {
  const t = await getTranslations("Common");
  const full = variant === "full";

  return (
    <div
      className={cn(
        "group flex h-full flex-col items-center justify-center border border-dashed border-teal/27 text-center",
        full ? "min-h-[22rem] bg-teal/[0.012] p-10" : "min-h-[9rem] flex-1 bg-teal/[0.015] p-8",
      )}
    >
      {full && (
        <LockIcon className="mb-4 text-teal opacity-25 transition-opacity group-hover:opacity-45" />
      )}
      <Tag tone="muted">{t("comingSoon")}</Tag>
      <p className={cn("eyebrow tracking-[0.28em] text-mist/25", full ? "mt-4" : "mt-3")}>
        {t("projectNumber", { number: String(index).padStart(2, "0") })}
      </p>
      {full && (
        <p className="mt-3 max-w-[180px] text-[10px] leading-relaxed text-mist/22">
          {t("comingSoonDescription")}
        </p>
      )}
    </div>
  );
}
