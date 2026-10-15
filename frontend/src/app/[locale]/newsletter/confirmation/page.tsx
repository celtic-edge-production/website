import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NewsletterResult } from "@/components/sections/newsletter/newsletter-result";
import type { AppLocale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/newsletter/confirmation">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "NewsletterPage.confirmed" });
  // Page de passage après le lien de confirmation : ni indexée, ni dans le sitemap
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

export default function NewsletterConfirmedPage() {
  return <NewsletterResult kind="confirmed" />;
}
