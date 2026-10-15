import { getTranslations } from "next-intl/server";
import type { Partner } from "@/content";

const nameClass =
  "font-display text-sm tracking-[0.25em] whitespace-nowrap text-mist/25 uppercase transition-colors duration-300 group-hover:text-parchment/60";

/** Bandeau défilant des partenaires (CSS pur, mis en pause au survol), liens vers leur site. */
export async function PartnersMarquee({ partners }: { partners: Partner[] }) {
  const t = await getTranslations("HomePage");
  if (partners.length === 0) return null;
  // Liste dupliquée pour une boucle continue (-50 %) ; la copie est masquée aux lecteurs d'écran
  const loop = [...partners, ...partners];

  return (
    <section
      aria-label={t("partners")}
      className="overflow-hidden border-y border-copper/10 bg-surface py-16"
    >
      <p className="mb-8 text-center eyebrow text-mist/40">{t("partners")}</p>
      <ul className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {loop.map((partner, i) => {
          const duplicate = i >= partners.length;
          return (
            <li
              key={`${partner.name}-${i}`}
              aria-hidden={duplicate || undefined}
              className="group mx-10 flex items-center justify-center"
            >
              {partner.url ? (
                <a
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  // La copie de la boucle n'est pas atteignable au clavier
                  tabIndex={duplicate ? -1 : undefined}
                  className={nameClass}
                >
                  {partner.name}
                </a>
              ) : (
                <span className={nameClass}>{partner.name}</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
