import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

/** Caractéristiques d'un jeu (fiche jeu), même présentation que les valeurs du studio. */
export function FeatureGrid({
  title,
  features,
}: {
  title: string;
  features: { title: string; description: string }[];
}) {
  return (
    <section className="py-16 md:py-20">
      <Reveal className="mb-10">
        <SectionHeading title={title} />
      </Reveal>
      <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, i) => (
          <Reveal
            as="li"
            key={feature.title}
            delay={i * 0.06}
            className="border-t-2 border-copper/55 pt-4"
          >
            <h3 className="mb-2 font-display text-xl leading-tight text-parchment">
              {feature.title}
            </h3>
            <p className="text-base leading-relaxed text-mist">{feature.description}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
