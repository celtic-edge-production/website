import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { storeVisuals } from "@/config/stores";
import type { StoreLink } from "@/content";

/** Grille « Disponible sur » : une carte aux couleurs de chaque boutique. */
export async function StoreLinks({ links }: { links: StoreLink[] }) {
  const t = await getTranslations("GamePage.stores");

  return (
    <section aria-labelledby="stores-title" className="py-20 md:py-24">
      <Reveal className="mb-10">
        <SectionHeading
          title={<span id="stores-title">{t("title")}</span>}
          description={t("description")}
        />
      </Reveal>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((store, index) => {
          const visual = storeVisuals[store.platform];
          const content = (
            <>
              <Image src={visual.logo} alt="" className="size-14 shrink-0 object-contain" />
              <span className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left">
                {/* Seules les boutiques sans lien portent une mention (« Bientôt ») */}
                {!store.url && (
                  <span className="font-display text-xs tracking-[0.26em] text-mist/55 uppercase">
                    {t("soon")}
                  </span>
                )}
                <span className="font-display text-base tracking-[0.08em] text-parchment">
                  {visual.name}
                </span>
              </span>
            </>
          );
          const inner = "relative flex min-h-28 w-full items-center gap-5 px-6 py-5";

          return (
            <Reveal as="li" key={store.platform} delay={index * 0.08}>
              <div
                className="group relative overflow-hidden border-2 transition-[filter] duration-200 chamfer-10 hover:brightness-125"
                style={{ borderColor: visual.border, background: visual.background }}
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-16 -right-8 size-40 rounded-full blur-3xl"
                  style={{ background: visual.glow }}
                />
                {store.url ? (
                  <a href={store.url} target="_blank" rel="noopener noreferrer" className={inner}>
                    {content}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-parchment/35 transition-transform duration-300 group-hover:scale-x-100"
                    />
                  </a>
                ) : (
                  <div className={`${inner} opacity-60`} aria-disabled="true">
                    {content}
                  </div>
                )}
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
