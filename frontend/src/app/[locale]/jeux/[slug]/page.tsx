import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FeatureGrid } from "@/components/sections/game/feature-grid";
import { GameDetails } from "@/components/sections/game/game-details";
import { GameHero } from "@/components/sections/game/game-hero";
import { GameOverview } from "@/components/sections/game/game-overview";
import { GamefoundCallout } from "@/components/sections/game/gamefound-callout";
import { Gallery } from "@/components/sections/game/gallery";
import { StoreLinks } from "@/components/sections/game/store-links";
import { ArrowLink } from "@/components/shared/arrow-link";
import { BlogCard } from "@/components/shared/blog-card";
import { Container } from "@/components/shared/container";
import { JsonLd } from "@/components/shared/json-ld";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { getArticles, getGame, getGameSlugs } from "@/content";
import type { AppLocale } from "@/i18n/routing";
import { absoluteUrl, buildPageMetadata, localizedPath, shareImage } from "@/lib/seo";
import { slugParams } from "@/lib/static-params";

type Props = PageProps<"/[locale]/jeux/[slug]">;

// Toute la page dépend du jeu de l'URL : la navigation attend la fiche (pré-rendue au build)
// plutôt que d'afficher un squelette.
export const instant = false;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return slugParams(await getGameSlugs(params.locale as AppLocale));
}

async function loadGame(params: Props["params"]) {
  const { locale, slug } = await params;
  const game = await getGame(locale as AppLocale, slug);
  if (!game) notFound();
  return { locale: locale as AppLocale, game };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, game } = await loadGame(params);
  return buildPageMetadata({
    locale,
    href: { pathname: "/jeux/[slug]", params: { slug: game.slug } },
    title: game.seo?.title ?? game.title,
    description: game.seo?.description ?? game.pitch,
    image: shareImage(game.seo?.image ?? game.cover),
  });
}

export default async function GamePage({ params }: Props) {
  const { locale, game } = await loadGame(params);
  const [t, news] = await Promise.all([
    getTranslations("GamePage"),
    getArticles(locale, { gameSlug: game.slug, limit: 2 }),
  ]);
  const url = absoluteUrl(
    localizedPath(locale, { pathname: "/jeux/[slug]", params: { slug: game.slug } }),
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoGame",
          name: game.title,
          description: game.pitch,
          url,
          genre: game.tags,
          gamePlatform: game.techInfo.platforms,
          author: { "@type": "Organization", name: game.techInfo.developer },
          publisher: { "@type": "Organization", name: game.techInfo.publisher },
        }}
      />
      <GameHero game={game} />

      <Container>
        <GameOverview game={game} />
      </Container>

      {game.gallery.length > 0 && (
        <div className="bg-surface">
          <Container as="section" className="py-16 md:py-20">
            <Reveal className="mb-12">
              <SectionHeading title={t("gallery.title")} />
            </Reveal>
            <Gallery
              items={game.gallery}
              labels={{
                open: t("gallery.open"),
                close: t("gallery.close"),
                viewer: t("gallery.viewer"),
                video: t("gallery.video"),
              }}
            />
          </Container>
        </div>
      )}

      <Container>
        <FeatureGrid title={t("features.title")} features={game.features} />
      </Container>

      {game.storeLinks.length > 0 && (
        <div className="bg-surface">
          <Container>
            <StoreLinks links={game.storeLinks} />
          </Container>
        </div>
      )}

      <Container>
        {game.gamefoundUrl && (
          <div className="pt-16 md:pt-20">
            <GamefoundCallout url={game.gamefoundUrl} />
          </div>
        )}

        {news.length > 0 && (
          <>
            <section className="py-16 md:py-20">
              <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-5">
                <SectionHeading title={t("news.title")} />
                <ArrowLink href="/blog">{t("news.cta")}</ArrowLink>
              </Reveal>
              <ul className="grid gap-5 md:grid-cols-2">
                {news.map((article, i) => (
                  <Reveal as="li" key={article.slug} delay={i * 0.08} className="h-full">
                    <BlogCard article={article} />
                  </Reveal>
                ))}
              </ul>
            </section>
          </>
        )}

        <GameDetails game={game} />
      </Container>
    </>
  );
}
