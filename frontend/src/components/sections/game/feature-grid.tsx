import { Panel } from "@/components/shared/panel";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

/** Grille de cartes « caractéristique » (fiche jeu). */
export function FeatureGrid({
  eyebrow,
  title,
  features,
}: {
  eyebrow: string;
  title: string;
  features: { title: string; description: string }[];
}) {
  return (
    <section className="py-20 md:py-24">
      <Reveal className="mb-12">
        <SectionHeading eyebrow={eyebrow} title={title} />
      </Reveal>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, i) => (
          <Reveal as="li" key={feature.title} delay={i * 0.06}>
            <Panel chamfer={8} className="h-full border-copper/14 p-5">
              <span aria-hidden="true" className="mb-3 block text-xl text-teal">
                ◈
              </span>
              <h3 className="mb-2 font-display text-sm text-parchment">{feature.title}</h3>
              <p className="text-xs leading-relaxed text-mist">{feature.description}</p>
            </Panel>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
