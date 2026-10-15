import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowDownIcon } from "@/components/brand/icons";
import { FaqSection } from "@/components/sections/submit/faq-section";
import { SubmitAside } from "@/components/sections/submit/submit-aside";
import { SubmitForm } from "@/components/sections/submit/submit-form";
import { Container } from "@/components/shared/container";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { getFaqItems } from "@/content";
import { Link, withHash } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/soumettre">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "SubmitPage" });
  return buildPageMetadata({
    locale,
    href: "/soumettre",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function SubmitPage({ params }: PageProps<"/[locale]/soumettre">) {
  const locale = (await params).locale as AppLocale;
  const [t, faq] = await Promise.all([getTranslations("SubmitPage"), getFaqItems(locale)]);

  return (
    <>
      {/* FAQPage : éligible aux résultats enrichis Google */}
      {faq.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answerText },
            })),
          }}
        />
      )}
      <PageBanner
        eyebrow={t("banner.eyebrow")}
        title={t("banner.title")}
        description={t("banner.description")}
      />

      <Container as="section" className="py-20">
        <Reveal className="mb-14 max-w-2xl">
          <SectionHeading eyebrow={t("intro.eyebrow")} title={t("intro.title")} />
          <p className="mt-5 mb-2 text-sm leading-relaxed text-mist">{t("intro.description")}</p>
          {faq.length > 0 && (
            <Link
              href={withHash("/soumettre", "faq")}
              className="mt-3 inline-flex items-center gap-1.5 font-display text-[10px] tracking-[0.2em] text-copper/70 uppercase transition-colors hover:text-copper"
            >
              {t("intro.faqLink")}
              <ArrowDownIcon />
            </Link>
          )}
        </Reveal>

        <div className="grid items-start gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
          <SubmitForm />
          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <SubmitAside />
          </Reveal>
        </div>
      </Container>

      {/* Section masquée tant qu'aucune question n'est publiée dans Strapi */}
      {faq.length > 0 && <FaqSection items={faq} />}
    </>
  );
}
