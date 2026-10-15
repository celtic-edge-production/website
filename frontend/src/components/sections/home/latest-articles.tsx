import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { BlogCard } from "@/components/shared/blog-card";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Article } from "@/content";

export async function LatestArticles({ articles }: { articles: Article[] }) {
  const t = await getTranslations("HomePage.blog");

  return (
    <Container as="section" className="py-24 md:py-32">
      <Reveal className="mb-14 flex flex-wrap items-end justify-between gap-5">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
        <ArrowLink href="/blog">{t("cta")}</ArrowLink>
      </Reveal>
      <ul className="grid gap-5 md:grid-cols-3">
        {articles.map((article, i) => (
          <Reveal as="li" key={article.slug} delay={i * 0.08} className="h-full">
            <BlogCard article={article} />
          </Reveal>
        ))}
      </ul>
    </Container>
  );
}
