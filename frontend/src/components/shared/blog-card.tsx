import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "@/components/brand/icons";
import type { Article } from "@/content";
import { Link } from "@/i18n/navigation";
import { ArticleCategoryTag } from "./content-tags";
import { CoverImage } from "./cover-image";

/** Carte d'un article (accueil, blog, fiche jeu, articles similaires). */
export async function BlogCard({ article }: { article: Article }) {
  const [t, format] = await Promise.all([getTranslations("Common"), getFormatter()]);

  return (
    <Link
      href={{ pathname: "/blog/[slug]", params: { slug: article.slug } }}
      className="group relative flex h-full flex-col overflow-hidden border border-copper/14 bg-surface chamfer-10"
    >
      <div className="absolute inset-x-0 top-0 z-10 h-px bg-teal/0 transition-colors duration-300 group-hover:bg-teal/45" />
      <div className="relative h-44 shrink-0 overflow-hidden bg-ink">
        <CoverImage
          image={article.cover}
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="brightness-55 saturate-50 transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
        <div className="absolute top-3 left-3">
          <ArticleCategoryTag category={article.category} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <time
          dateTime={article.publishedAt}
          className="mb-2.5 font-display text-[9px] tracking-[0.22em] text-mist/40 uppercase"
        >
          {format.dateTime(new Date(article.publishedAt), { dateStyle: "medium" })}
        </time>
        <h3 className="mb-3 font-display text-lg leading-snug text-parchment transition-colors group-hover:text-teal">
          {article.title}
        </h3>
        <p className="flex-1 text-xs leading-relaxed text-mist">{article.excerpt}</p>
        <span className="mt-5 flex items-center gap-2 font-display text-[10px] tracking-[0.15em] text-teal uppercase">
          {t("readArticle")}
          <ArrowRightIcon />
        </span>
      </div>
    </Link>
  );
}
