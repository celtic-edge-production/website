import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

const steps = ["s1", "s2", "s3", "s4"] as const;

export async function ProcessSection() {
  const t = await getTranslations("PublishersPage");

  return (
    <section className="bg-surface py-16 md:py-20">
      <Container>
        <Reveal className="mb-10">
          <SectionHeading title={t("process.title")} />
        </Reveal>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((key, i) => (
            <Reveal as="li" key={key} delay={i * 0.08} className="border-t-2 border-copper/55 pt-4">
              <span aria-hidden="true" className="mb-2 block font-display text-4xl text-copper">
                {i + 1}
              </span>
              <p className="text-base leading-relaxed text-mist">{t(`process.steps.${key}`)}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal>
          <p className="mt-10 max-w-2xl text-sm leading-relaxed text-mist/70">{t("note")}</p>
        </Reveal>
      </Container>
    </section>
  );
}
