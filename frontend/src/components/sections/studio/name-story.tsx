import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { unsplash } from "@/content/images";

const emphasis = (chunks: React.ReactNode) => (
  <em className="text-parchment/70 not-italic">{chunks}</em>
);

/** Naissance du studio, de son premier nom (OMGG) à Celtic Edge. */
export async function NameStory() {
  const t = await getTranslations("StudioPage.story");

  return (
    <Container as="section" className="py-16 md:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionHeading title={t("title")} />
          <div className="mt-6 space-y-4 text-base leading-relaxed text-mist">
            <p>{t("origin")}</p>
            <p>{t.rich("formerName", { em: emphasis })}</p>
            <p>{t.rich("name", { em: emphasis })}</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="relative">
          <div className="relative aspect-[4/3] overflow-hidden chamfer-12">
            <Image
              src={unsplash("photo-1558618666-fcd25c85cd64", 1200, 900)}
              alt={t("imageAlt")}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover brightness-45 hue-rotate-165 saturate-45"
            />
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgb(79_168_154/0.07)_0%,transparent_60%)]" />
          </div>
        </Reveal>
      </div>
    </Container>
  );
}
