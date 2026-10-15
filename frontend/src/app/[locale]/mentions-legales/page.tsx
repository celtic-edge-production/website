import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalDocument } from "@/components/sections/legal/legal-document";
import { PageBanner } from "@/components/shared/page-banner";
import { getLegalDocument } from "@/content";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata, shareImage } from "@/lib/seo";

type Props = PageProps<"/[locale]/mentions-legales">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const document = await getLegalDocument(locale, "legal-notice");
  return buildPageMetadata({
    locale,
    href: "/mentions-legales",
    title: document.seo?.title ?? document.title,
    description: document.seo?.description ?? document.description,
    image: shareImage(document.seo?.image),
  });
}

export default async function LegalNoticePage({ params }: Props) {
  const locale = (await params).locale as AppLocale;
  const [t, document] = await Promise.all([
    getTranslations("LegalPage.legalNotice"),
    getLegalDocument(locale, "legal-notice"),
  ]);

  return (
    <>
      <PageBanner
        eyebrow={t("eyebrow")}
        title={document.title}
        description={document.description}
      />
      <LegalDocument document={document} />
    </>
  );
}
