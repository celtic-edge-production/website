import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowLeftIcon } from "@/components/brand/icons";
import { LineDivider } from "@/components/brand/ornaments";
import { LinkedGameCallout } from "@/components/sections/blog/linked-game-callout";
import { ShareLinks } from "@/components/sections/blog/share-links";
import { BlogCard } from "@/components/shared/blog-card";
import { ArticleCategoryTag } from "@/components/shared/content-tags";
import { Container } from "@/components/shared/container";
import { CoverImage } from "@/components/shared/cover-image";
import { MarkdownContent } from "@/components/shared/markdown";
import { JsonLd } from "@/components/shared/json-ld";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { siteConfig } from "@/config/site";
import { getArticle, getArticleSlugs, getArticles } from "@/content";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { absoluteUrl, buildPageMetadata, localizedPath, shareImage } from "@/lib/seo";
import { slugParams } from "@/lib/static-params";

/**
 * Validation « Instant Navigation » (dev) désactivée pour cette page : elle lit `params` (le slug)
 * hors `<Suspense>`, ce que l'App Shell partagé du Partial Prefetching ne peut pas contenir.
 * L'envelopper dans `<Suspense>` ferait du contenu un flux remplacé par script dans le HTML
 * pré-rendu : illisible sans JavaScript, exigence du projet. La page reste 100 % statique
 * (`ensureStatic = "navigation"`) ; la navigation attend simplement son contenu pré-rendu.
 */
export const instant = false;

type Props = PageProps<"/[locale]/blog/[slug]">;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return slugParams(await getArticleSlugs(params.locale as AppLocale));
}

async function loadArticle(params: Props["params"]) {
  const { locale, slug } = await params;
  const article = await getArticle(locale as AppLocale, slug);
  if (!article) notFound();
  return { locale: locale as AppLocale, article };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, article } = await loadArticle(params);
  return {
    ...buildPageMetadata({
      locale,
      href: { pathname: "/blog/[slug]", params: { slug: article.slug } },
      title: article.seo?.title ?? article.title,
      description: article.seo?.description ?? article.excerpt,
      image: shareImage(article.seo?.image ?? article.cover),
      type: "article",
    }),
    other: { "article:published_time": article.publishedAt },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { locale, article } = await loadArticle(params);
  const [t, tCommon, format, related] = await Promise.all([
    getTranslations("ArticlePage"),
    getTranslations("Common"),
    getFormatter(),
    // Articles du même jeu en priorité, sinon les plus récents
    getArticles(locale, {
      gameSlug: article.game?.slug,
      excludeSlug: article.slug,
      limit: 3,
    }),
  ]);
  const url = absoluteUrl(
    localizedPath(locale, { pathname: "/blog/[slug]", params: { slug: article.slug } }),
  );
  const date = format.dateTime(new Date(article.publishedAt), { dateStyle: "long" });

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishedAt,
          image: article.cover ? shareImage(article.cover)?.url : undefined,
          dateModified: article.updatedAt ?? undefined,
          url,
          inLanguage: locale,
          publisher: { "@type": "Organization", name: siteConfig.name },
        }}
      />

      <header className="relative h-[55vh] min-h-[380px] overflow-hidden">
        <CoverImage
          image={article.cover}
          priority
          sizes="100vw"
          className="brightness-30 saturate-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-transparent to-ink" />
        <Container size="prose" className="absolute inset-x-0 bottom-0 pb-10">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs">
            <ArticleCategoryTag category={article.category} />
            <time dateTime={article.publishedAt} className="text-mist/45">
              {date}
            </time>
            <span aria-hidden="true" className="text-mist/30">
              ·
            </span>
            <span className="text-mist/45">
              {tCommon("readingTime", { minutes: article.readingTime })}
            </span>
          </div>
          <h1 className="font-display text-4xl leading-tight text-parchment md:text-5xl">
            {article.title}
          </h1>
        </Container>
      </header>

      <Container size="prose" className="pt-10 pb-24">
        <MarkdownContent size="article">{article.content}</MarkdownContent>

        {/* Devlog lié à un jeu : invitation à découvrir sa fiche */}
        {article.category === "devlog" && article.game && <LinkedGameCallout game={article.game} />}

        <LineDivider className="my-10" />

        <footer className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-2">
            <ArticleCategoryTag category={article.category} />
            <span className="text-xs text-mist/35">{date}</span>
          </div>
          <ShareLinks
            url={url}
            title={article.title}
            labels={{
              shareOn: t("share.shareOn"),
              copy: t("share.copy"),
              copied: t("share.copied"),
            }}
          />
        </footer>

        <div className="mt-10">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-display text-[10px] tracking-[0.2em] text-mist/45 uppercase transition-colors hover:text-teal"
          >
            <ArrowLeftIcon />
            {t("back")}
          </Link>
        </div>
      </Container>

      {related.length > 0 && (
        <aside className="border-t border-copper/10">
          <Container className="py-20">
            <Reveal className="mb-10">
              <SectionHeading eyebrow={t("related.eyebrow")} title={t("related.title")} />
            </Reveal>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item, i) => (
                <Reveal as="li" key={item.slug} delay={i * 0.07} className="h-full">
                  <BlogCard article={item} />
                </Reveal>
              ))}
            </ul>
          </Container>
        </aside>
      )}
    </article>
  );
}
