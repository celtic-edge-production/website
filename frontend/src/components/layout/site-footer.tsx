import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import * as rootParams from "next/root-params";
import { Blade } from "@/components/brand/blade";
import { SocialIcon } from "@/components/brand/icons";
import { LineDivider } from "@/components/brand/ornaments";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Container } from "@/components/shared/container";
import { siteConfig, socialLabels } from "@/config/site";
import { getGames } from "@/content";
import { Link, type Href, withHash } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { LocaleSwitcher } from "./locale-switcher";

/** Année du copyright, figée au build (lire l'heure courante rendrait la page dynamique). */
async function getCopyrightYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 eyebrow text-copper">{children}</h2>;
}

function FooterLink({ href, children }: { href: Href; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="block text-xs tracking-wide text-mist/48 transition-colors hover:text-mist"
      >
        {children}
      </Link>
    </li>
  );
}

export async function SiteFooter() {
  const locale = (await rootParams.locale()) as AppLocale;
  const [t, tNav, games, year] = await Promise.all([
    getTranslations("Footer"),
    getTranslations("Navigation"),
    getGames(locale),
    getCopyrightYear(),
  ]);

  return (
    <footer className="border-t border-copper/12 bg-ink">
      <Container className="pt-14 pb-8">
        <div className="mb-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Marque */}
          <div>
            <Link href="/" className="group mb-3 inline-flex items-center gap-2.5">
              <Blade size={18} />
              <span className="font-display text-[11px] tracking-[0.32em] text-parchment uppercase transition-colors group-hover:text-teal">
                {siteConfig.name}
              </span>
            </Link>
            <p className="mb-5 max-w-50 text-xs leading-relaxed text-mist/42">
              {t("tagline")}
            </p>
            <ul className="flex flex-wrap gap-2">
              {siteConfig.socials.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.url}
                    aria-label={socialLabels[social.platform]}
                    rel="noopener noreferrer"
                    target={social.url.startsWith("http") ? "_blank" : undefined}
                    className="flex size-8 items-center justify-center border border-copper/18 text-mist/45 transition-all duration-200 chamfer-5 hover:text-teal"
                  >
                    <SocialIcon platform={social.platform} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Nos créations */}
          <nav aria-label={tNav("creations")}>
            <FooterHeading>{tNav("creations")}</FooterHeading>
            <ul className="space-y-2.5">
              <FooterLink href="/jeux">{tNav("allCreations")}</FooterLink>
              {games.map((game) => (
                <FooterLink
                  key={game.slug}
                  href={{ pathname: "/jeux/[slug]", params: { slug: game.slug } }}
                >
                  {game.title}
                </FooterLink>
              ))}
            </ul>
          </nav>

          {/* Studio + Blog */}
          <nav aria-label={tNav("studio")}>
            <FooterHeading>{tNav("studio")}</FooterHeading>
            <ul className="mb-7 space-y-2.5">
              <FooterLink href="/studio">{tNav("about")}</FooterLink>
              <FooterLink href="/contact">{tNav("contact")}</FooterLink>
              <FooterLink href="/soumettre">{tNav("submitProject")}</FooterLink>
              <FooterLink href={withHash("/soumettre", "faq")}>{tNav("faq")}</FooterLink>
            </ul>
            <FooterHeading>{tNav("blog")}</FooterHeading>
            <ul>
              <FooterLink href="/blog">{tNav("allPosts")}</FooterLink>
            </ul>
          </nav>

          {/* Newsletter */}
          <div>
            <FooterHeading>{t("newsletterTitle")}</FooterHeading>
            <NewsletterForm variant="compact" />
          </div>
        </div>

        <LineDivider />

        <div className="mt-7 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-[9px] tracking-wide text-mist/28">{t("copyright", { year })}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/mentions-legales"
              className="text-[9px] tracking-wide text-mist/28 transition-colors hover:text-mist/60"
            >
              {tNav("legalNotice")}
            </Link>
            <Link
              href="/confidentialite"
              className="text-[9px] tracking-wide text-mist/28 transition-colors hover:text-mist/60"
            >
              {tNav("privacy")}
            </Link>
            <LocaleSwitcher />
          </div>
        </div>
      </Container>
    </footer>
  );
}
