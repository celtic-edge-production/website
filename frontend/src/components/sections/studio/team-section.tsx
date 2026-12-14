import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { SocialIcon } from "@/components/brand/icons";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { socialLabels } from "@/config/site";
import type { TeamMember } from "@/content";

/** Membre de l'équipe : même langage que les valeurs (filet cuivre, sans cadre). */
function TeamMemberCard({ member }: { member: TeamMember }) {
  return (
    <article className="flex h-full flex-col border-t-2 border-copper/55 pt-6">
      <div
        aria-hidden={member.photo ? undefined : "true"}
        className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden bg-surface chamfer-10"
      >
        {member.photo ? (
          <Image
            src={member.photo.src}
            alt={member.photo.alt}
            fill
            // Plus large que le cadre (96 px) : une photo en paysage, recadrée en carré, a besoin
            // de plus de pixels que la largeur affichée, sinon elle est agrandie
            sizes="256px"
            quality={90}
            className="object-cover"
          />
        ) : (
          <span className="font-display text-2xl tracking-widest text-teal">{member.initials}</span>
        )}
      </div>
      <h3 className="mt-5 font-display text-2xl leading-tight text-parchment">{member.name}</h3>
      <p className="mt-1 text-sm text-copper">{member.role}</p>
      <p className="mt-4 flex-1 text-base leading-relaxed text-mist">{member.quote}</p>

      {member.links.length > 0 && (
        <ul className="mt-5 -ml-2 flex flex-wrap items-center gap-1">
          {member.links.map((link) => (
            <li key={`${link.platform}-${link.url}`}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${socialLabels[link.platform]} — ${member.name}`}
                className="flex size-9 items-center justify-center text-mist transition-colors hover:text-teal"
              >
                <SocialIcon platform={link.platform} size={18} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export async function TeamSection({ members }: { members: TeamMember[] }) {
  const t = await getTranslations("StudioPage.team");

  return (
    <Container as="section" className="py-16 md:py-20">
      <Reveal className="mb-10">
        <SectionHeading title={t("title")} />
      </Reveal>
      <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member, i) => (
          <Reveal as="li" key={member.name} delay={i * 0.08} className="h-full">
            <TeamMemberCard member={member} />
          </Reveal>
        ))}
      </ul>
    </Container>
  );
}
