import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { SocialIcon } from "@/components/brand/icons";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { socialLabels } from "@/config/site";
import type { TeamMember } from "@/content";

function TeamMemberCard({ member, linksLabel }: { member: TeamMember; linksLabel: string }) {
  return (
    <article className="group flex h-full min-h-64 flex-col border border-teal/14 bg-[linear-gradient(145deg,var(--color-surface),rgb(13_19_20/0.96))] p-6 chamfer-8">
      <div className="flex items-start gap-4">
        <div
          aria-hidden={member.photo ? undefined : "true"}
          className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden border border-teal/24 bg-teal/10 transition-colors chamfer-6 group-hover:bg-teal/15"
        >
          {member.photo ? (
            <Image
              src={member.photo.src}
              alt={member.photo.alt}
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <span className="font-display text-[11px] tracking-widest text-teal">
              {member.initials}
            </span>
          )}
        </div>
        <div className="min-w-0 pt-1">
          <h3 className="font-display text-base text-parchment">{member.name}</h3>
          <p className="mt-1 text-[10px] tracking-wide text-copper">{member.role}</p>
        </div>
      </div>
      <p className="mt-6 flex-1 text-xs leading-relaxed text-mist">{member.quote}</p>

      {member.links.length > 0 && (
        <div className="mt-6 flex items-center gap-3 border-t border-copper/15 pt-4">
          <span className="font-display text-[8px] tracking-[0.2em] text-mist/50 uppercase">
            {linksLabel}
          </span>
          <ul className="flex flex-wrap items-center gap-1.5">
            {member.links.map((link) => (
              <li key={`${link.platform}-${link.url}`}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${socialLabels[link.platform]} — ${member.name}`}
                  className="flex size-7 items-center justify-center border border-mist/15 bg-parchment/4 text-parchment/65 transition-colors chamfer-8 hover:border-teal/40 hover:bg-teal/8 hover:text-teal"
                >
                  <SocialIcon platform={link.platform} size={14} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

export async function TeamSection({ members }: { members: TeamMember[] }) {
  const t = await getTranslations("StudioPage.team");

  return (
    <Container as="section" className="py-20 md:py-28">
      <Reveal className="mb-14">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      </Reveal>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member, i) => (
          <Reveal as="li" key={member.name} delay={i * 0.08} className="h-full">
            <TeamMemberCard member={member} linksLabel={t("links")} />
          </Reveal>
        ))}
      </ul>
    </Container>
  );
}
