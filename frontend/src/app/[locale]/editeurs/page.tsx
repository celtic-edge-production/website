import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LineDivider } from "@/components/brand/ornaments";
import { OffersSection } from "@/components/sections/publishers/offers-section";
import { ProcessSection } from "@/components/sections/publishers/process-section";
import { PublishersCta } from "@/components/sections/publishers/publishers-cta";
import { Container } from "@/components/shared/container";
import { PageBanner } from "@/components/shared/page-banner";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/editeurs">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "PublishersPage" });
  return buildPageMetadata({
    locale,
    href: "/editeurs",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function PublishersPage() {
  const t = await getTranslations("PublishersPage.banner");

  return (
    <>
      <PageBanner title={t("title")} description={t("description")} />
      <OffersSection />
      <Container>
        <LineDivider />
      </Container>
      <ProcessSection />
      <Container>
        <LineDivider />
      </Container>
      <PublishersCta />
    </>
  );
}
