import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Partner } from "@/content";

/** Logo du partenaire, passé en blanc pour s'accorder au fond sombre ; à défaut, son nom. */
function PartnerMark({ partner }: { partner: Partner }) {
  if (!partner.logo) {
    return (
      <span className="font-display text-xl tracking-[0.15em] whitespace-nowrap uppercase">
        {partner.name}
      </span>
    );
  }

  return (
    <Image
      src={partner.logo.src}
      alt={partner.name}
      width={partner.logo.width ?? 160}
      height={partner.logo.height ?? 48}
      // Les SVG ne passent pas par l'optimiseur d'images
      unoptimized={String(partner.logo.src).endsWith(".svg")}
      className="h-12 w-auto max-w-44 object-contain brightness-0 invert"
    />
  );
}

/** Partenaires du studio (gérés dans Strapi), liens vers leur site. */
export async function PartnersSection({ partners }: { partners: Partner[] }) {
  const t = await getTranslations("HomePage");
  if (partners.length === 0) return null;

  return (
    <section aria-label={t("partners")} className="bg-surface py-20">
      <Container>
        <Reveal>
          <SectionHeading center title={t("partners")} />
          <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-16 gap-y-8">
            {partners.map((partner) => (
              <li key={partner.name} className="flex h-12 items-center text-parchment">
                {partner.url ? (
                  <a
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="opacity-60 transition-opacity hover:opacity-100"
                  >
                    <PartnerMark partner={partner} />
                  </a>
                ) : (
                  <span className="opacity-60">
                    <PartnerMark partner={partner} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
