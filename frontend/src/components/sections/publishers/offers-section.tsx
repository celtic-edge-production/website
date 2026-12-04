import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

const offers = ["companion", "adaptation", "prototype"] as const;
const points = ["p1", "p2", "p3"] as const;

/** Une offre par bande pleine largeur : présentation et action à gauche, détails à droite. */
export async function OffersSection() {
  const t = await getTranslations("PublishersPage");

  return (
    <Container as="section" className="py-20 md:py-28">
      <Reveal className="mb-6">
        <SectionHeading title={t("intro.title")} description={t("intro.description")} />
      </Reveal>
      <ul>
        {offers.map((key) => (
          <li
            key={key}
            // Fond légèrement éclairci au survol, débordant un peu sur les côtés pour garder le texte aligné
            className="-mx-4 border-t border-copper/15 px-4 transition-colors duration-200 first:border-t-0 hover:bg-surface md:-mx-8 md:px-8"
          >
            <Reveal className="grid items-start gap-8 py-14 md:grid-cols-2 md:gap-16">
              <div>
                <h3 className="font-display text-3xl leading-tight text-parchment md:text-4xl">
                  {t(`offers.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm text-copper">{t(`offers.${key}.audience`)}</p>
                <p className="mt-5 text-base leading-relaxed text-parchment/85">
                  {t(`offers.${key}.description`)}
                </p>
                <ArrowLink href="/contact" className="mt-6">
                  {t(`offers.${key}.cta`)}
                </ArrowLink>
              </div>
              <ul className="space-y-4 md:pt-2">
                {points.map((point) => (
                  <li key={point} className="flex gap-3 text-base leading-relaxed text-mist">
                    <span aria-hidden="true" className="shrink-0 text-copper">
                      –
                    </span>
                    {t(`offers.${key}.points.${point}`)}
                  </li>
                ))}
              </ul>
            </Reveal>
          </li>
        ))}
      </ul>
    </Container>
  );
}
