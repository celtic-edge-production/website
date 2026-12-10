import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

/** Valeurs du studio, rappelées en version courte (titres seuls) à côté de la présentation. */
const values = ["craft", "independence", "curiosity"] as const;

export async function AboutSection() {
  const [t, tValues] = await Promise.all([
    getTranslations("HomePage.about"),
    getTranslations("StudioPage.values"),
  ]);

  return (
    <Container as="section" className="py-24 md:py-32">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionHeading title={t("title")} />
          <p className="mt-6 mb-4 text-base leading-relaxed text-mist">{t("paragraph1")}</p>
          <p className="mb-8 text-base leading-relaxed text-mist">{t("paragraph2")}</p>
          <ArrowLink href="/studio">{t("cta")}</ArrowLink>
        </Reveal>
        <Reveal delay={0.1}>
          <ul className="space-y-6">
            {values.map((key) => (
              <li
                key={key}
                className="border-t-2 border-copper/55 pt-4 first:border-t-0 first:pt-0"
              >
                <p className="font-display text-2xl leading-tight text-parchment">
                  {tValues(`items.${key}.title`)}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Container>
  );
}
