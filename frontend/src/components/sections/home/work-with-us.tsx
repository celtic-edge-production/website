import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Link, withHash } from "@/i18n/navigation";

/** Les deux façons de travailler avec le studio : offres aux éditeurs et soumission de projet. */
export async function WorkWithUs() {
  const t = await getTranslations("HomePage");

  return (
    <section className="relative overflow-hidden bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_50%,rgb(184_112_63/0.06)_0%,transparent_100%)]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px rule-copper" />

      <Container className="relative grid gap-12 py-20 md:grid-cols-2 md:gap-16 md:py-24">
        <Reveal className="flex flex-col border-t-2 border-copper/55 pt-6">
          <h2 className="mb-4 font-display text-3xl text-parchment md:text-4xl">
            {t("publishers.title")}
          </h2>
          <p className="mb-8 flex-1 text-base leading-relaxed text-mist">
            {t("publishers.description")}
          </p>
          <div>
            <Button asChild>
              <Link href="/editeurs">{t("publishers.cta")}</Link>
            </Button>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col border-t-2 border-copper/55 pt-6">
          <h2 className="mb-4 font-display text-3xl text-parchment md:text-4xl">
            {t("submit.title")}
          </h2>
          <p className="mb-8 flex-1 text-base leading-relaxed text-mist">
            {t("submit.description")}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button asChild>
              <Link href="/soumettre">{t("submit.cta")}</Link>
            </Button>
            <ArrowLink
              href={withHash("/soumettre", "faq")}
              className="text-copper hover:text-copper/80"
            >
              {t("submit.faqCta")}
            </ArrowLink>
          </div>
        </Reveal>
      </Container>

      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px rule-copper" />
    </section>
  );
}
