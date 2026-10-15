import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArticleFilter } from "@/components/sections/blog/article-filter";
import { BlogCard } from "@/components/shared/blog-card";
import { Container } from "@/components/shared/container";
import { PageBanner } from "@/components/shared/page-banner";
import { getArticles, type ArticleCategory } from "@/content";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

const CATEGORIES: ArticleCategory[] = ["devlog", "studio", "announcement", "event"];

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "BlogPage" });
  return buildPageMetadata({
    locale,
    href: "/blog",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const locale = (await params).locale as AppLocale;
  const [t, tCategory, articles] = await Promise.all([
    getTranslations("BlogPage"),
    getTranslations("ArticleCategory"),
    getArticles(locale),
  ]);

  // Jeux ayant au moins un devlog (sous-filtre « Projet »), dans l'ordre d'apparition
  const devlogGames = new Map<string, string>();
  for (const article of articles) {
    if (article.category === "devlog" && article.game) {
      devlogGames.set(article.game.slug, article.game.title);
    }
  }

  return (
    <>
      <PageBanner eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <Container as="section" className="py-16 md:py-20">
        <ArticleFilter
          categories={CATEGORIES.map((value) => ({ value, label: tCategory(value) }))}
          games={[...devlogGames].map(([value, label]) => ({ value, label }))}
          items={articles.map((article) => ({
            key: article.slug,
            category: article.category,
            game: article.game?.slug ?? null,
            node: <BlogCard article={article} />,
          }))}
          labels={{
            all: t("all"),
            empty: t("empty"),
            filter: t("filter"),
            project: t("project"),
            filterProject: t("filterProject"),
          }}
        />
      </Container>
    </>
  );
}
