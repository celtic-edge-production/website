import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

const offers = ["companion", "adaptation", "prototype"] as const;
const points = ["p1", "p2", "p3"] as const;

export async function OffersSection() {
  const t = await getTranslations("PublishersPage");

  return (
    <Container as="section" className="py-20 md:py-28">
      <Reveal className="mb-10">
        <SectionHeading title={t("intro.title")} description={t("intro.description")} />
      </Reveal>
      <ul className="grid gap-6 md:grid-cols-3">
        {offers.map((key, i) => (
          <Reveal as="li" key={key} delay={i * 0.1} className="border-t-2 border-copper/55 pt-4">
            <h3 className="mb-3 font-display text-2xl leading-tight text-parchment">
              {t(`offers.${key}.title`)}
            </h3>
            <p className="text-base leading-relaxed text-parchment/85">
              {t(`offers.${key}.description`)}
            </p>
            <ul className="mt-5">
              {points.map((point) => (
                <li
                  key={point}
                  className="border-t border-copper/12 py-3 text-sm leading-relaxed text-mist"
                >
                  {t(`offers.${key}.points.${point}`)}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ul>
    </Container>
  );
}
