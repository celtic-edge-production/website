import { getTranslations } from "next-intl/server";
import { QuestionIcon } from "@/components/brand/icons";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { Eyebrow } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { Link, withHash } from "@/i18n/navigation";

/** Appel à soumettre un projet + accès rapide à la FAQ. */
export async function SubmitBanner() {
  const t = await getTranslations("HomePage.submit");

  return (
    <section className="relative overflow-hidden bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_50%,rgb(184_112_63/0.06)_0%,transparent_100%)]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px rule-copper" />

      <Container size="narrow" className="relative pt-20 pb-14 md:pt-24">
        <Reveal className="text-center">
          <Eyebrow center className="mb-4">
            {t("eyebrow")}
          </Eyebrow>
          <h2 className="mb-4 font-display text-3xl text-parchment md:text-4xl">{t("title")}</h2>
          <p className="mx-auto mb-8 max-w-xl text-sm leading-relaxed text-mist">
            {t("description")}
          </p>
          <Button asChild>
            <Link href="/soumettre">{t("cta")}</Link>
          </Button>
        </Reveal>
      </Container>

      <div className="relative border-t border-copper/10 bg-ink/50">
        <Container size="narrow" className="py-6">
          <Reveal className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-start gap-4">
              <QuestionIcon className="mt-0.5 shrink-0 text-copper/60" />
              <div>
                <p className="mb-0.5 font-display text-[10px] tracking-[0.18em] text-mist/55 uppercase">
                  {t("faqTitle")}
                </p>
                <p className="max-w-sm text-xs leading-relaxed text-mist/38">
                  {t("faqDescription")}
                </p>
              </div>
            </div>
            <ArrowLink
              href={withHash("/soumettre", "faq")}
              className="text-copper/60 hover:text-copper"
            >
              {t("faqCta")}
            </ArrowLink>
          </Reveal>
        </Container>
      </div>

      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px rule-copper" />
    </section>
  );
}
