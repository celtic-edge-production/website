import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { MarkdownContent } from "@/components/shared/markdown";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import type { FaqCategory, FaqItem } from "@/content";
import { Link } from "@/i18n/navigation";
import { FaqList } from "./faq-list";

const CATEGORIES: FaqCategory[] = ["before", "process", "rights"];

export async function FaqSection({ items }: { items: FaqItem[] }) {
  const t = await getTranslations("Faq");

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-surface py-24 md:py-32">
      <div aria-hidden="true" className="h-px rule-copper" />
      <Container className="pt-16">
        <Reveal className="mb-12 max-w-2xl">
          <SectionHeading eyebrow={t("eyebrow")} title={<span id="faq-title">{t("title")}</span>} />
          <p className="mt-4 text-base leading-relaxed text-mist">
            {t.rich("description", {
              link: (chunks) => (
                <Link
                  href="/contact"
                  className="text-teal underline underline-offset-2 transition-colors hover:text-teal-light"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </Reveal>

        <FaqList
          items={items.map((item) => ({
            id: item.id,
            category: item.category,
            question: item.question,
            searchText: `${item.question} ${item.answerText}`.toLowerCase(),
            // Markdown rendu côté serveur : le composant client ne reçoit que le résultat
            answer: (
              <MarkdownContent className="[&>*:last-child]:mb-0 [&>p]:mb-3">
                {item.answer}
              </MarkdownContent>
            ),
          }))}
          categories={CATEGORIES.filter((c) => items.some((item) => item.category === c)).map(
            (value) => ({ value, label: t(`categories.${value}`) }),
          )}
          labels={{
            all: t("all"),
            search: t("search"),
            empty: t("empty"),
            reset: t("reset"),
            filter: t("filter"),
          }}
        />

        <Reveal delay={0.15} className="mt-16 max-w-3xl">
          <div className="flex flex-col items-center justify-between gap-6 border-2 border-copper/20 bg-[linear-gradient(135deg,rgb(20_28_29/0.8)_0%,rgb(13_19_20/0.8)_100%)] p-7 chamfer-10 sm:flex-row">
            <div>
              <p className="mb-1.5 font-display text-base text-parchment">{t("ctaTitle")}</p>
              <p className="text-xs leading-relaxed text-mist/60">{t("ctaDescription")}</p>
            </div>
            <Button asChild variant="outline" className="shrink-0">
              <Link href="/contact">{t("cta")}</Link>
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
