import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LineDivider } from "@/components/brand/ornaments";
import { ContactAside } from "@/components/sections/contact/contact-aside";
import { ContactForm } from "@/components/sections/contact/contact-form";
import { Container } from "@/components/shared/container";
import { PageBanner } from "@/components/shared/page-banner";
import { Reveal } from "@/components/shared/reveal";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "ContactPage" });
  return buildPageMetadata({
    locale,
    href: "/contact",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function ContactPage() {
  const t = await getTranslations("ContactPage.banner");

  return (
    <>
      <PageBanner eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <Container as="section" className="py-20">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
          <ContactForm />
          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <ContactAside />
          </Reveal>
        </div>
      </Container>
      <Container>
        <LineDivider />
      </Container>
    </>
  );
}
