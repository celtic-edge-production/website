import { getTranslations } from "next-intl/server";
import { Emblem } from "@/components/brand/ornaments";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

export async function AboutSection() {
  const t = await getTranslations("HomePage.about");

  return (
    <Container as="section" className="py-24 md:py-32">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
          <p className="mt-6 mb-4 text-base leading-relaxed text-mist">{t("paragraph1")}</p>
          <p className="mb-8 text-base leading-relaxed text-mist">{t("paragraph2")}</p>
          <ArrowLink href="/studio">{t("cta")}</ArrowLink>
        </Reveal>
        <Reveal delay={0.12} className="flex justify-center lg:justify-end">
          <Emblem />
        </Reveal>
      </div>
    </Container>
  );
}
