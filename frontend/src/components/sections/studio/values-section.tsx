import { getTranslations } from "next-intl/server";
import { CraftIcon, CuriosityIcon, IndependenceIcon } from "@/components/brand/icons";
import { Container } from "@/components/shared/container";
import { Panel } from "@/components/shared/panel";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

const values = [
  { key: "craft", Icon: CraftIcon },
  { key: "independence", Icon: IndependenceIcon },
  { key: "curiosity", Icon: CuriosityIcon },
] as const;

export async function ValuesSection() {
  const t = await getTranslations("StudioPage.values");

  return (
    <Container as="section" className="py-20 md:py-28">
      <Reveal className="mb-14 max-w-xl">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      </Reveal>
      <ul className="grid gap-5 md:grid-cols-3">
        {values.map(({ key, Icon }, i) => (
          <Reveal as="li" key={key} delay={i * 0.1}>
            <Panel className="flex h-full flex-col border-copper/14 p-7">
              <Icon className="mb-4" />
              <h3 className="mb-3 font-display text-sm text-parchment">
                {t(`items.${key}.title`)}
              </h3>
              <p className="flex-1 text-xs leading-relaxed text-mist">
                {t(`items.${key}.description`)}
              </p>
            </Panel>
          </Reveal>
        ))}
      </ul>
    </Container>
  );
}
