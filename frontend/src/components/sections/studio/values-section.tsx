import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

const values = ["craft", "respect", "creativity"] as const;

export async function ValuesSection() {
  const t = await getTranslations("StudioPage.values");

  return (
    <section className="bg-surface py-16 md:py-20">
      <Container>
        <Reveal className="mb-10">
          <SectionHeading title={t("title")} />
        </Reveal>
        <ul className="grid gap-6 md:grid-cols-3">
          {values.map((key, i) => (
            <Reveal as="li" key={key} delay={i * 0.1} className="border-t-2 border-copper/55 pt-4">
              <h3 className="mb-3 font-display text-2xl leading-tight text-parchment">
                {t(`items.${key}.title`)}
              </h3>
              <p className="text-base leading-relaxed text-mist">{t(`items.${key}.description`)}</p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
