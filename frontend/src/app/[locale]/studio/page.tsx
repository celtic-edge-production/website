import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LineDivider } from "@/components/brand/ornaments";
import { JoinSection } from "@/components/sections/studio/join-section";
import { NameStory } from "@/components/sections/studio/name-story";
import { TeamSection } from "@/components/sections/studio/team-section";
import { ValuesSection } from "@/components/sections/studio/values-section";
import { Container } from "@/components/shared/container";
import { PageBanner } from "@/components/shared/page-banner";
import { getTeamMembers } from "@/content";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/studio">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "StudioPage" });
  return buildPageMetadata({
    locale,
    href: "/studio",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function StudioPage({ params }: PageProps<"/[locale]/studio">) {
  const locale = (await params).locale as AppLocale;
  const [t, team] = await Promise.all([
    getTranslations("StudioPage.banner"),
    getTeamMembers(locale),
  ]);

  return (
    <>
      <PageBanner eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <NameStory />
      <Container>
        <LineDivider />
      </Container>
      <ValuesSection />
      <Container>
        <LineDivider />
      </Container>
      <TeamSection members={team} />
      <Container>
        <LineDivider />
      </Container>
      <JoinSection />
    </>
  );
}
