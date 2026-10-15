import { getTranslations } from "next-intl/server";
import { ConsoleIcon, MobileIcon, PcIcon } from "@/components/brand/icons";
import { GameStatusTag } from "@/components/shared/content-tags";
import { Container } from "@/components/shared/container";
import { CoverImage } from "@/components/shared/cover-image";
import { Button } from "@/components/ui/button";
import { Keyword } from "@/components/ui/tag";
import type { Game } from "@/content";
import { Link, withHash } from "@/i18n/navigation";

const platformIcons = { pc: PcIcon, console: ConsoleIcon, mobile: MobileIcon } as const;

export async function GameHero({ game }: { game: Game }) {
  const [t, tPlatform] = await Promise.all([
    getTranslations("GamePage.hero"),
    getTranslations("GamePlatform"),
  ]);
  const steam = game.storeLinks.find((s) => s.platform === "steam" && s.url);

  return (
    <header className="relative h-[75vh] min-h-[500px] overflow-hidden bg-ink">
      <CoverImage image={game.cover} priority sizes="100vw" className="brightness-45 saturate-50" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-transparent to-ink" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/60 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(127deg,transparent_30%,rgb(79_168_154/0.06)_50%,transparent_65%)]"
      />
      <Container className="absolute inset-x-0 bottom-0 pb-10 md:pb-14">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <GameStatusTag status={game.status} />
          {game.tags.map((tag) => (
            <Keyword key={tag}>{tag}</Keyword>
          ))}
        </div>
        <h1 className="mb-2 font-display text-5xl text-parchment md:text-6xl">{game.title}</h1>
        <p className="mb-7 max-w-md text-sm text-mist md:text-base">{game.tagline}</p>
        <div className="flex flex-wrap items-center gap-3">
          {steam?.url && (
            <Button asChild>
              <a href={steam.url} target="_blank" rel="noopener noreferrer">
                {t("wishlist")}
              </a>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href={withHash("/", "newsletter")}>{t("follow")}</Link>
          </Button>
          {game.platforms.length > 0 && (
            <ul className="ml-2 flex flex-wrap items-center gap-4 text-mist/55">
              {game.platforms.map((platform) => {
                const Icon = platformIcons[platform];
                return (
                  <li key={platform} className="flex items-center gap-2">
                    <Icon />
                    <span className="font-display text-[9px] tracking-widest uppercase">
                      {tPlatform(platform)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Container>
    </header>
  );
}
