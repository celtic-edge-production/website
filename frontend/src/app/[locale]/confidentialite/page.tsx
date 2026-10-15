import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalDocument } from "@/components/sections/legal/legal-document";
import { PageBanner } from "@/components/shared/page-banner";
import { getLegalDocument } from "@/content";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata, shareImage } from "@/lib/seo";

type Props = PageProps<"/[locale]/confidentialite">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const document = await getLegalDocument(locale, "privacy-policy");
  return buildPageMetadata({
    locale,
    href: "/confidentialite",
    title: document.seo?.title ?? document.title,
    description: document.seo?.description ?? document.description,
    image: shareImage(document.seo?.image),
  });
}

export default async function PrivacyPolicyPage({ params }: Props) {
  const locale = (await params).locale as AppLocale;
  const [t, document] = await Promise.all([
    getTranslations("LegalPage.privacyPolicy"),
    getLegalDocument(locale, "privacy-policy"),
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
