import { getFormatter, getTranslations } from "next-intl/server";
import { LineDivider } from "@/components/brand/ornaments";
import { Container } from "@/components/shared/container";
import { MarkdownContent } from "@/components/shared/markdown";
import { Panel } from "@/components/shared/panel";
import { siteConfig } from "@/config/site";
import type { LegalDocument as LegalDocumentData } from "@/content";
import { LegalToc } from "./legal-toc";

/** Document légal (Strapi) : sommaire latéral + sections en Markdown. */
export async function LegalDocument({ document }: { document: LegalDocumentData }) {
  const [t, format] = await Promise.all([getTranslations("LegalPage"), getFormatter()]);

  return (
    <Container className="py-16 md:py-24">
      <div className="grid items-start gap-12 lg:grid-cols-[240px_1fr] lg:gap-16">
        <aside className="sticky top-28 hidden lg:block">
          <p className="mb-4 eyebrow tracking-[0.25em] text-copper">{t("toc")}</p>
          <LegalToc sections={document.sections} label={t("toc")} />
          <div className="mt-8 border-t border-copper/10 pt-6">
            <p className="mb-1 font-display text-[9px] tracking-[0.18em] text-mist/30 uppercase">
              {t("updated")}
            </p>
            <p className="text-xs text-mist/30">
              <time dateTime={document.lastUpdated}>
                {format.dateTime(new Date(document.lastUpdated), {
                  month: "long",
                  year: "numeric",
                })}
              </time>
            </p>
          </div>
        </aside>

        <div className="max-w-2xl">
          <div className="space-y-12">
            {document.sections.map((section, i) => (
              <div key={section.id}>
                <section id={section.id} aria-labelledby={`${section.id}-title`}>
                  <h2
                    id={`${section.id}-title`}
                    className="mb-5 font-display text-lg text-parchment"
                  >
                    {section.title}
                  </h2>
                  <MarkdownContent className="[&>*:last-child]:mb-0 [&>p]:mb-3">
                    {section.content}
                  </MarkdownContent>
                </section>
                {i < document.sections.length - 1 && <LineDivider className="mt-10" />}
              </div>
            ))}
          </div>

          <Panel chamfer={8} className="mt-14 p-5">
            <p className="mb-2 eyebrow tracking-[0.2em] text-copper">{t("contact")}</p>
            <p className="text-xs leading-relaxed text-mist">
              {t("contactText")}{" "}
              <a
                href={`mailto:${siteConfig.emails.general}`}
                className="text-teal transition-colors hover:text-teal-light"
              >
                {siteConfig.emails.general}
              </a>
            </p>
          </Panel>
        </div>
      </div>
    </Container>
  );
}
